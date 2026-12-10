(() => {
  'use strict';

  const all = Symbol('all categories');
  const compact = matchMedia('(max-width: 740px)');
  const shortLandscape = matchMedia('(orientation: landscape) and (max-height: 500px)');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const batchSize = () => 4;
  const posterCorridor = matchMedia("(max-width: 640px) and (orientation: portrait)");

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function picture(asset, sizes, lazy = true) {
    const img = element('img');
    img.alt = asset.alt || '';
    if (asset.width && asset.height) {
      img.width = asset.width;
      img.height = asset.height;
    }
    img.decoding = 'async';
    img.loading = lazy ? 'lazy' : 'eager';
    if (asset.srcset) {
      img.sizes = sizes;
      img.srcset = asset.srcset;
    }
    img.src = asset.src;
    return img;
  }

  function button(className, label) {
    const node = element('button', className, label);
    node.type = 'button';
    return node;
  }

  window.createCatalog = function createCatalog({ section, dialog, works, onSelect, onClose, animate = () => true }) {
    const byId = new Map(works.map(work => [work.id, work]));
    const filterKeys = [all, ...new Set(works.map(work => work.category).filter(Boolean))];
    const cards = new Map();
    const motionOn = () => !reduceMotion.matches && animate();
    let category = all;
    let limit = batchSize();
    let expanded = false;
    let matching = works;
    let mounted = false;
    let shelfOffset = 0;
    let activeId = null;
    let source = null;
    let media = [];
    let currentIndex = 0;
    let closing = null;
    let transition = 0;
    let motion = [];
    let shuttle = null;

    section.innerHTML = `
      <div class="catalog-machine">
        <header class="catalog-head">
          <div class="catalog-name"><h2>片库</h2><span lang="en">SELECTED WORKS</span></div>
          <div class="catalog-filters" role="group" aria-label="按类型筛选作品"></div>
          <div class="catalog-count" aria-hidden="true"><div class="catalog-digits"></div><span>件作品</span></div>
        </header>
        <div class="catalog-scroll"><div class="catalog-grid" role="group" aria-label="作品列表"></div></div>
        <div class="catalog-bank"><span class="catalog-reel" aria-hidden="true"></span>
          <div class="catalog-film" aria-hidden="true"></div>
          <button class="catalog-more catalog-key" type="button" aria-label="展开更多作品">展开更多 <span aria-hidden="true">＋</span></button>
          <span class="catalog-end" hidden>已显示全部作品</span>
          <span class="catalog-reel" aria-hidden="true"></span>
        </div>
        <span class="catalog-sr" aria-live="polite" aria-atomic="true"></span>
      </div>`;

    dialog.setAttribute('aria-labelledby', 'inspection-title');
    dialog.innerHTML = `
      <article class="inspection-case">
        <div class="inspection-shell">
          <header class="inspection-bar"><span class="inspection-label">作品场刊</span>
            <button class="inspection-close" type="button" aria-label="关闭作品场刊">关闭 <span aria-hidden="true">×</span></button>
          </header>
          <div class="inspection-scroll-area">
            <div class="inspection-scroll" tabindex="0" role="region" aria-label="作品场刊内容">
              <div class="inspection-layout">
                <header class="program-cover">
                  <button class="program-art" type="button" aria-label="查看大图"></button>
                  <div class="program-title">
                    <h2 id="inspection-title"></h2><p class="inspection-logline" hidden></p>
                    <p class="inspection-meta"></p><div class="inspection-tags"></div>
                    <a class="inspection-award award-plaque" target="_blank" rel="noopener noreferrer" hidden>
                      <span class="inspection-award-art"></span>
                      <span class="award-plaque-copy">
                        <span class="award-plaque-event"></span>
                        <strong class="award-plaque-title"></strong>
                        <span class="award-plaque-link">查看获奖公示 <span aria-hidden="true">↗</span></span>
                      </span>
                    </a>
                    <a class="program-screening" href="#screening" aria-label="去放映厅看完整宣传片">看完整预告 <span aria-hidden="true">▶</span></a>
                  </div>
                </header>
                <p class="inspection-description"></p>
                <div class="program-chapters"></div>
                <footer class="inspection-links"></footer>
              </div>
            </div>
          </div>
        </div>
        <div class="program-gallery" hidden role="group" aria-label="大图预览">
          <button class="gallery-close inspection-close" type="button">返回场刊 ×</button>
          <div class="gallery-frame">
            <button class="inspection-step" type="button" aria-label="上一张">←</button>
            <div class="inspection-screen"></div>
            <button class="inspection-step" type="button" aria-label="下一张">→</button>
          </div>
          <p class="gallery-caption" aria-live="polite"></p>
        </div>
      </article>`;

    const get = (root, selector) => root.querySelector(selector);
    const grid = get(section, '.catalog-grid');
    const scroller = get(section, '.catalog-scroll');
    const filters = get(section, '.catalog-filters');
    const more = get(section, '.catalog-more');
    const count = get(section, '.catalog-digits');
    const end = get(section, '.catalog-end');
    const status = get(section, '.catalog-sr');
    const terminal = get(dialog, '.inspection-case');
    const scrollArea = get(dialog, '.inspection-scroll-area');
    const detailScroller = get(scrollArea, '.inspection-scroll');
    const detailLayout = get(detailScroller, '.inspection-layout');
    const detailLogline = get(dialog, '.inspection-logline');
    const screen = get(dialog, '.inspection-screen');
    const gallery = get(dialog, '.program-gallery');
    const galleryClose = get(gallery, '.gallery-close');
    const shell = get(dialog, '.inspection-shell');
    const coverButton = get(dialog, '.program-art');
    let coverIndex = 0;
    let galleryTrigger = null;
    let swipeStart = null;
    const closeButton = get(dialog, '.inspection-close');
    const steps = dialog.querySelectorAll('.inspection-step');

    function updateScrollHint() {
      const overflow = detailScroller.scrollHeight - detailScroller.clientHeight;
      scrollArea.toggleAttribute('data-more', dialog.open && overflow - detailScroller.scrollTop > 2);
    }

    detailScroller.addEventListener('scroll', updateScrollHint, { passive: true });
    const detailObserver = new ResizeObserver(() => {
      detailScroller.tabIndex = detailScroller.scrollHeight - detailScroller.clientHeight > 2 ? 0 : -1;
      updateScrollHint();
    });
    detailObserver.observe(detailScroller);
    detailObserver.observe(detailLayout);

    function addCard(work) {
      const node = button('catalog-card');
      node.dataset.id = work.id;
      node.dataset.orientation = work.orientation || 'landscape';
      node.setAttribute('aria-haspopup', 'dialog');
      const awardLabel = work.award ? '，获' + work.award.name : '';
      node.setAttribute('aria-label', '查看《' + work.title + '》详情' + awardLabel);
      const bay = element('span', 'catalog-aperture');
      const poster = work.poster || work.cover;
      if (poster?.src) {
        bay.append(picture(poster, '(orientation: portrait) and (max-width: 640px) 76vw, 22vw'));
      }
      if (work.award) {
        const badge = element('span', 'catalog-award');
        if (work.award.art) badge.append(picture(work.award.art, ''));
        badge.append(element('span', '', work.award.name));
        bay.append(badge);
      }
      const nameplate = element('span', 'catalog-plate');
      const name = element('strong', '', work.title);
      const meta = element('span', 'catalog-meta', [work.category, work.year].filter(Boolean).join(' · '));
      const arrow = element('span', 'catalog-arrow', '↗');
      arrow.setAttribute('aria-hidden', 'true');
      nameplate.append(name, meta, arrow);
      if (work.logline) {
        const logline = element('span', 'catalog-logline', work.logline);
        logline.id = 'catalog-logline-' + work.id;
        node.setAttribute('aria-describedby', logline.id);
        nameplate.insertBefore(logline, meta);
      }
      node.append(bay, nameplate);
      cards.set(work.id, node);
      grid.append(node);
    }

    function renderList(reset) {
      if (reset) {
        cards.clear();
        grid.replaceChildren();
      }
      matching = category === all ? works : works.filter(work => work.category === category);
      for (const work of matching.slice(cards.size, limit)) addCard(work);
      if (!matching.length) grid.replaceChildren(element('p', 'catalog-empty', '这个分类暂时没有作品。'));
      const digits = String(matching.length).padStart(2, '0');
      if (count.textContent !== digits) {
        count.replaceChildren(...Array.from(digits, digit => element('b', '', digit)));
        if (motionOn()) Array.from(count.children).forEach((flap, index) => {
          flap.animate?.(
            [{ transform: 'rotateX(-78deg)', opacity: .4 }, { transform: 'rotateX(0deg)', opacity: 1 }],
            { duration: 250, delay: 45 * index, easing: 'cubic-bezier(.24,.8,.3,1)' }
          );
        });
      }
      status.textContent = (category === all ? '全部作品' : category) + '，共 ' + matching.length + ' 件，当前显示 ' + cards.size + ' 件。';
      more.hidden = cards.size >= matching.length;
      end.hidden = !more.hidden || !matching.length;
      Array.from(filters.children).forEach((node, i) => {
        node.setAttribute('aria-pressed', String(filterKeys[i] === category));
      });
    }

    filters.hidden = filterKeys.length <= 2;
    if (!filters.hidden) filterKeys.forEach(key => {
      const node = button('catalog-key', key === all ? '全部' : key);
      node.addEventListener('click', () => {
        if (key === category) return;
        category = key;
        limit = batchSize();
        expanded = false;
        renderList(true);
        scroller.scrollTo(0, 0);
        lightPoster();
      });
      filters.append(node);
    });
    grid.addEventListener('click', event => {
      const node = event.target.closest('.catalog-card');
      if (node) onSelect(node.dataset.id, node);
    });
    more.addEventListener('click', () => {
      const next = matching[cards.size];
      limit += batchSize();
      expanded = true;
      renderList(false);
      if (next) bringCardIntoView(cards.get(next.id), true);
    });
    function lightPoster() {
      const center = scroller.scrollLeft + scroller.clientWidth / 2;
      let selected = null;
      let distance = Infinity;
      for (const card of cards.values()) {
        const gap = Math.abs(card.offsetLeft + card.offsetWidth / 2 - center);
        if (gap < distance) {
          selected = card;
          distance = gap;
        }
      }
      for (const card of cards.values()) card.toggleAttribute('data-lit', card === selected);
    }

    scroller.addEventListener('scroll', () => {
      if (posterCorridor.matches) lightPoster();
    }, { passive: true });
    posterCorridor.addEventListener('change', () => {
      shelfOffset = 0;
      scroller.scrollTo(0, 0);
      lightPoster();
    });
    grid.addEventListener('keydown', event => {
      if (!posterCorridor.matches || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      const current = event.target.closest('.catalog-card');
      if (!current) return;
      event.preventDefault();
      const next = event.key === 'ArrowRight' ? current.nextElementSibling : current.previousElementSibling;
      if (next) bringCardIntoView(next, true);
    });

    function bringCardIntoView(node, focus) {
      if (!node) return;
      const card = node.getBoundingClientRect();
      const view = scroller.getBoundingClientRect();
      if (posterCorridor.matches) {
        scroller.scrollLeft += card.left + card.width / 2 - view.left - view.width / 2;
        lightPoster();
      } else if (card.top < view.top || card.height >= view.height) scroller.scrollTop += card.top - view.top - 5;
      else if (card.bottom > view.bottom) scroller.scrollTop += card.bottom - view.bottom + 5;
      if (focus) node.focus({ preventScroll: true });
    }

    function activate() {
      section.hidden = false;
      if (mounted) return;
      mounted = true;
      if (!expanded) limit = batchSize();
      renderList(true);
      if (posterCorridor.matches) scroller.scrollLeft = shelfOffset;
      else scroller.scrollTop = shelfOffset;
      lightPoster();
    }

    function deactivate() {
      if (activeId) close({ notify: false, restoreFocus: false, immediate: true });
      if (mounted) shelfOffset = posterCorridor.matches ? scroller.scrollLeft : scroller.scrollTop;
      mounted = false;
      section.hidden = true;
      grid.replaceChildren();
      cards.clear();
    }

    function showImage(index) {
      if (!media.length) return;
      currentIndex = (index + media.length) % media.length;
      const item = media[currentIndex];
      screen.replaceChildren(picture(item, '90vw', false));
      get(gallery, '.gallery-caption').textContent =
        (currentIndex + 1) + ' / ' + media.length + ' · ' + (item.caption || item.alt || '');
    }
    function openGallery(index, trigger) {
      galleryTrigger = trigger;
      gallery.hidden = false;
      shell.inert = true;
      showImage(index);
      galleryClose.focus();
    }
    function closeGallery(restoreFocus = true) {
      gallery.hidden = true;
      shell.inert = false;
      screen.replaceChildren();
      if (restoreFocus) galleryTrigger?.focus({ preventScroll: true });
      galleryTrigger = null;
    }
    coverButton.addEventListener('click', () => openGallery(coverIndex, coverButton));
    galleryClose.addEventListener('click', () => closeGallery());
    steps[0].addEventListener('click', () => showImage(currentIndex - 1));
    steps[1].addEventListener('click', () => showImage(currentIndex + 1));
    screen.addEventListener('pointerdown', event => {
      if (event.pointerType === 'mouse' || !event.isPrimary) return;
      swipeStart = { x: event.clientX, y: event.clientY };
      screen.setPointerCapture(event.pointerId);
    });
    screen.addEventListener('pointerup', event => {
      if (!swipeStart) return;
      const dx = event.clientX - swipeStart.x;
      const dy = event.clientY - swipeStart.y;
      swipeStart = null;
      if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.25) showImage(currentIndex - Math.sign(dx));
    });
    screen.addEventListener('pointercancel', () => { swipeStart = null; });

    function fillTerminal(work) {
      closeGallery(false);
      detailLogline.textContent = work.logline || '';
      detailLogline.hidden = !work.logline;
      get(dialog, '#inspection-title').textContent = work.title;
      get(dialog, '.inspection-meta').textContent = [work.category, work.year].filter(Boolean).join(' · ');
      get(dialog, '.inspection-tags').replaceChildren(...(work.tags || []).map(tag => element('span', '', tag)));
      const award = get(dialog, '.inspection-award');
      award.hidden = !work.award;
      if (work.award) {
        const art = get(award, '.inspection-award-art');
        art.replaceChildren();
        art.hidden = !work.award.art;
        if (work.award.art) {
          const medallion = picture(work.award.art, '', false);
          medallion.className = 'award-medallion';
          art.append(medallion);
        }
        get(award, '.award-plaque-title').textContent = work.award.name;
        get(award, '.award-plaque-event').textContent = work.award.event;
        award.href = work.award.href;
      }
      const description = get(dialog, '.inspection-description');
      description.textContent = work.description || '';
      description.hidden = !work.description;
      const screening = get(dialog, '.program-screening');
      screening.hidden = !(work.trailer?.src || work.trailer?.full?.src);
      screening.dataset.film = work.id;
      media = (work.media || []).filter(item => item.src && item.type !== 'video');
      if (!media.length && work.cover?.src) media = [work.cover];

      const hero = work.poster || work.hero || (work.orientation === 'portrait' ? work.cover : media[0]) || work.cover;
      const art = get(dialog, '.program-art');
      art.replaceChildren();
      art.dataset.orientation = hero?.height > hero?.width ? 'portrait' : 'landscape';
      art.hidden = !hero?.src;
      art.setAttribute('aria-label', '查看大图：' + work.title);
      if (hero?.src) art.append(picture(hero, '(max-width: 640px) 100vw, 78vw', false));

      const bySource = new Map(media.map((item, index) => [item.src, index]));
      const chapters = (work.chapters || []).filter(chapter => bySource.has(chapter.media));
      const entries = chapters.length ? chapters : media.map(item => ({ media: item.src }));
      const body = get(dialog, '.program-chapters');
      body.replaceChildren(...entries.map((chapter, number) => {
        const index = bySource.get(chapter.media);
        const item = media[index];
        const spread = element('section', 'program-spread');
        const zoom = button('program-image');
        zoom.setAttribute('aria-label', '查看大图：' + (item.caption || item.alt || work.title));
        zoom.append(picture(item, '(max-width: 640px) 90vw, 46vw'));
        zoom.addEventListener('click', () => openGallery(index, zoom));
        const note = element('div', 'program-note');
        const title = chapter.title || item.caption;
        const text = chapter.text || item.alt;
        note.append(element('p', 'program-scene', '第 ' + (number + 1) + ' 场'));
        if (title) note.append(element('h3', '', title));
        if (text && text !== title) note.append(element('p', '', text));
        spread.append(zoom, note);
        return spread;
      }));
      coverIndex = bySource.get(hero?.src) ?? media.length;
      if (hero?.src && coverIndex === media.length) media.push(hero);
      for (const step of steps) step.hidden = media.length < 2;

      const links = get(dialog, '.inspection-links');
      links.replaceChildren();
      for (const link of work.links || []) {
        const anchor = element('a', '', link.label + ' ↗');
        anchor.href = link.href;
        anchor.target = '_blank';
        anchor.rel = 'noopener noreferrer';
        links.append(anchor);
      }
      if (!links.childElementCount) links.append(element('span', 'inspection-soon', '即将上线，敬请期待'));
      const contact = element('a', 'program-contact', '找我合作 →');
      contact.href = '#about';
      contact.setAttribute('aria-label', '找我合作，前往关于与联系区');
      links.append(contact);
      detailScroller.scrollTop = 0;
    }

    function cancelMotion() {
      for (const animation of motion) animation.cancel();
      motion = [];
      shuttle?.remove();
      shuttle = null;
    }

    // The same physical slide travels between the card's glass and the inspection gate in both directions.
    function moveSlide(opening) {
      cancelMotion();
      if (!motionOn() || !terminal.animate) return null;
      const work = byId.get(activeId);
      const origin = source?.querySelector('.catalog-aperture')?.getBoundingClientRect();
      const target = get(dialog, '.program-art').getBoundingClientRect();
      if (target.bottom < 0 || target.top > innerHeight) return null;
      if (!origin?.width || !target.width || !(work?.poster || work?.cover)?.src) return null;
      const direction = opening ? 'normal' : 'reverse';
      const options = { duration: 430, fill: 'both', direction, easing: 'ease-in-out' };
      shuttle = element('div', 'inspection-shuttle');
      shuttle.setAttribute('aria-hidden', 'true');
      shuttle.dataset.orientation = work.orientation || 'landscape';
      shuttle.style.left = origin.x + 'px';
      shuttle.style.top = origin.y + 'px';
      shuttle.style.width = origin.width + 'px';
      shuttle.style.height = origin.height + 'px';
      shuttle.append(picture({ src: (work.poster || work.cover).src, alt: '' }, '', false));
      dialog.append(shuttle);
      const dx = target.x + target.width / 2 - origin.x - origin.width / 2;
      const dy = target.y + target.height / 2 - origin.y - origin.height / 2;
      const scale = Math.min(target.width / origin.width, target.height / origin.height);
      motion.push(shuttle.animate([
        { transform: 'translate(0,0) scale(1)', opacity: 1 },
        { transform: 'translate(' + dx * 0.22 + 'px,' + dy * 0.1 + 'px) scale(.84) rotate(-2deg)', opacity: 1, offset: .29 },
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + scale + ')', opacity: .94, offset: .78 },
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + scale + ')', opacity: 0 }
      ], options));
      const keepTargetSize = compact.matches || shortLandscape.matches;
      motion.push(terminal.animate([
        { transform: keepTargetSize ? 'translateY(18px)' : 'translateY(18px) scale(.94,.8)', opacity: 0 },
        { transform: keepTargetSize ? 'translateY(8px)' : 'translateY(8px) scale(.98,.93)', opacity: .74, offset: .5 },
        { transform: 'translateY(0) scale(1)', opacity: 1 }
      ], options));
      return Promise.allSettled(motion.map(animation => animation.finished));
    }

    function open(id, trigger) {
      const work = byId.get(id);
      if (!work) return false;
      if (activeId === id && !closing) return true;
      const version = ++transition;
      cancelMotion();
      closing = null;
      activate();
      if (category !== all && category !== work.category) {
        category = all;
        limit = batchSize();
        expanded = false;
        renderList(true);
      }
      if (!cards.has(id)) {
        limit = Math.max(limit, matching.indexOf(work) + 1);
        expanded = true;
        renderList(false);
      }
      source = trigger === cards.get(id) ? trigger : cards.get(id);
      bringCardIntoView(source, false);
      activeId = id;
      fillTerminal(work);
      if (!dialog.open) dialog.showModal();
      closeButton.focus({ preventScroll: true });
      detailScroller.scrollTop = 0;
      updateScrollHint();
      const flight = moveSlide(true);
      flight?.then(() => { if (version === transition) cancelMotion(); });
      return true;
    }

    function close({ notify = true, restoreFocus = true, immediate = false } = {}) {
      if (!activeId) return Promise.resolve();
      if (closing && !immediate) return closing;
      const id = activeId;
      const trigger = source;
      const version = ++transition;
      closeGallery(false);
      cancelMotion();
      function finish() {
        if (version !== transition) return;
        cancelMotion();
        dialog.close();
        activeId = null;
        source = null;
        closing = null;
        media = [];
        screen.replaceChildren();
        if (mounted && !expanded && limit < batchSize()) {
          limit = batchSize();
          renderList(false);
        }
        if (restoreFocus && trigger?.isConnected && !section.hidden) bringCardIntoView(trigger, true);
        if (notify) onClose(id);
      }
      const flight = immediate ? null : moveSlide(false);
      if (flight) {
        closing = flight.then(finish);
        return closing;
      }
      finish();
      return Promise.resolve();
    }

    closeButton.addEventListener('click', () => close());
    dialog.addEventListener('cancel', event => {
      event.preventDefault();
      if (gallery.hidden) close();
      else closeGallery();
    });
    dialog.addEventListener('click', event => {
      if (event.target === dialog) close();
    });
    dialog.addEventListener('keydown', event => {
      if (event.key === 'Tab') {
        const controls = Array.from((gallery.hidden ? shell : gallery).querySelectorAll('button, a[href], video[controls], [tabindex="0"]')).filter(node => node.getClientRects().length);
        const edge = event.shiftKey ? controls[0] : controls[controls.length - 1];
        if (document.activeElement === edge) {
          event.preventDefault();
          (event.shiftKey ? controls[controls.length - 1] : controls[0]).focus();
        }
      }
      if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest('video') || media.length < 2) return;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        if (gallery.hidden) openGallery(event.key === 'ArrowLeft' ? media.length - 1 : 0, document.activeElement);
        else showImage(currentIndex + (event.key === 'ArrowLeft' ? -1 : 1));
      }
    });
    return { activate, deactivate, open, close, get activeId() { return activeId; } };
  };
})();
