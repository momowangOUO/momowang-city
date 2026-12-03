(() => {
  'use strict';

  const all = Symbol('all categories');
  const compact = matchMedia('(max-width: 740px)');
  const shortLandscape = matchMedia('(orientation: landscape) and (max-height: 500px)');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const batchSize = () => compact.matches ? 4 : 3;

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

  function stopVideo(container) {
    const video = container.querySelector('video');
    if (video) {
      video.pause();
      video.removeAttribute('src');
      video.load();
    }
  }

  window.createCatalog = function createCatalog({ section, dialog, works, onSelect, onClose, animate = () => true }) {
    const byId = new Map(works.map(work => [work.id, work]));
    const filterKeys = [all, ...new Set(works.map(work => work.category).filter(Boolean))];
    const cards = new Map();
    const offlineReels = new Map();
    const motionOn = () => !reduceMotion.matches && animate();
    let category = all;
    let limit = batchSize();
    let expanded = false;
    let matching = works;
    let mounted = false;
    let scrollTop = 0;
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
          <div class="catalog-name"><h2>片库</h2><span lang="en">FILM LIBRARY</span></div>
          <div class="catalog-filters" role="group" aria-label="筛选片库"></div>
          <div class="catalog-count" aria-hidden="true"><div class="catalog-digits"></div><span>件作品</span></div>
        </header>
        <div class="catalog-scroll"><div class="catalog-grid" role="group" aria-label="作品灯箱"></div></div>
        <div class="catalog-bank"><span class="catalog-reel" aria-hidden="true"></span>
          <div class="catalog-film" aria-hidden="true"></div>
          <button class="catalog-more catalog-key" type="button" aria-label="再上一卷，加载更多作品">再上一卷 <span aria-hidden="true">＋</span></button>
          <span class="catalog-end" hidden>片库见底了</span>
          <span class="catalog-reel" aria-hidden="true"></span>
        </div>
        <span class="catalog-sr" aria-live="polite" aria-atomic="true"></span>
      </div>`;

    dialog.setAttribute('aria-labelledby', 'inspection-title');
    dialog.innerHTML = `
      <article class="inspection-case">
        <div class="inspection-shell">
          <header class="inspection-bar"><span class="inspection-label">检片终端</span>
            <button class="inspection-close" type="button" aria-label="退片，关闭检片终端">退片 <span aria-hidden="true">×</span></button>
          </header>
          <div class="inspection-scroll-area">
            <div class="inspection-scroll" tabindex="-1" role="region" aria-label="检片内容">
              <div class="inspection-layout">
                <div class="inspection-view">
                  <div class="inspection-port">
                    <div class="inspection-screen"></div>
                    <span class="inspection-gate" aria-hidden="true"></span>
                  </div>
                  <div class="inspection-caption"><span></span><output></output></div>
                </div>
                <div class="inspection-controls">
                  <button class="inspection-step" type="button" aria-label="上一格，查看上一张图片或视频">← <span>上一格</span></button>
                  <div class="inspection-strip" role="group" aria-label="选择图片或视频"></div>
                  <button class="inspection-step" type="button" aria-label="下一格，查看下一张图片或视频"><span>下一格</span> →</button>
                </div>
                <div class="inspection-info">
                  <p class="inspection-logline" hidden></p><h2 id="inspection-title"></h2><p class="inspection-meta"></p>
                  <div class="inspection-tags"></div><p class="inspection-description"></p>
                  <div class="inspection-links"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="inspection-feed" aria-hidden="true"><span class="catalog-film"></span></div>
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
    const gate = get(dialog, '.inspection-gate');
    const strip = get(dialog, '.inspection-strip');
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
      node.setAttribute('aria-label', '查看《' + work.title + '》');
      const bay = element('span', 'catalog-aperture');
      if (work.cover?.src) {
        bay.append(picture(work.cover, '(max-width: 360px) and (orientation: portrait) 90vw, (orientation: landscape) and (max-height: 500px) 30vw, (max-width: 740px) 44vw, 24vw'));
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
      if (!matching.length) grid.replaceChildren(element('p', 'catalog-empty', '这栏还没上片'));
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
      status.textContent = (category === all ? '全部作品' : category) + '，共 ' + matching.length + ' 件，已展示 ' + cards.size + ' 件。';
      more.hidden = cards.size >= matching.length;
      end.hidden = !more.hidden || !matching.length;
      Array.from(filters.children).forEach((node, i) => {
        node.setAttribute('aria-pressed', String(filterKeys[i] === category));
      });
    }

    filterKeys.forEach(key => {
      const node = button('catalog-key', key === all ? '全部' : key);
      node.addEventListener('click', () => {
        if (key === category) return;
        category = key;
        limit = batchSize();
        expanded = false;
        renderList(true);
        scroller.scrollTop = 0;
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
    compact.addEventListener('change', () => {
      if (expanded || activeId) return;
      limit = batchSize();
      if (mounted) renderList(true);
    });

    function bringCardIntoView(node, focus) {
      if (!node) return;
      const card = node.getBoundingClientRect();
      const view = scroller.getBoundingClientRect();
      if (card.top < view.top || card.height >= view.height) scroller.scrollTop += card.top - view.top - 5;
      else if (card.bottom > view.bottom) scroller.scrollTop += card.bottom - view.bottom + 5;
      if (focus) node.focus({ preventScroll: true });
    }

    function activate() {
      section.hidden = false;
      if (mounted) return;
      mounted = true;
      if (!expanded) limit = batchSize();
      renderList(true);
      scroller.scrollTop = scrollTop;
    }

    function deactivate() {
      if (activeId) close({ notify: false, restoreFocus: false, immediate: true });
      if (mounted) scrollTop = scroller.scrollTop;
      mounted = false;
      section.hidden = true;
      grid.replaceChildren();
      cards.clear();
    }

    function reelSource(item, id) {
      if (location.protocol !== 'file:' || !item.offlineScript) return Promise.resolve(item.src);
      const cached = globalThis.MOMOWANG_REELS?.[id];
      if (cached) return Promise.resolve(cached);
      if (!offlineReels.has(id)) {
        offlineReels.set(id, new Promise(resolve => {
          const script = element('script');
          const finish = () => {
            script.remove();
            resolve(globalThis.MOMOWANG_REELS?.[id] || item.src);
          };
          script.onload = finish;
          script.onerror = finish;
          script.src = item.offlineScript;
          dialog.append(script);
        }));
      }
      return offlineReels.get(id);
    }

    function selectMedia(index) {
      if (!media.length || closing) return;
      const next = (index + media.length) % media.length;
      if (next === currentIndex && screen.childElementCount) return;
      stopVideo(screen);
      screen.replaceChildren();
      currentIndex = next;
      const item = media[currentIndex];
      screen.style.setProperty('--media-ratio', item.width && item.height ? item.width + ' / ' + item.height : '16 / 9');
      if (item.type === 'video') {
        const video = element('video');
        video.controls = true;
        video.playsInline = true;
        video.preload = 'metadata';
        if (item.width && item.height) {
          video.width = item.width;
          video.height = item.height;
        }
        video.setAttribute('aria-label', item.alt || '作品宣传片');
        if (item.poster) video.poster = item.poster;
        screen.append(video);
        reelSource(item, activeId).then(src => {
          if (video.parentNode === screen && !closing) video.src = src;
        });
      } else {
        screen.append(picture(item, '(orientation: landscape) and (max-height: 500px) 48vw, (max-width: 740px) 86vw, 55vw', false));
      }
      get(dialog, '.inspection-caption span').textContent = item.caption || item.alt || '';
      get(dialog, '.inspection-caption output').textContent =
        String(currentIndex + 1).padStart(2, '0') + ' / ' + String(media.length).padStart(2, '0');
      const thumb = strip.children[currentIndex];
      Array.from(strip.children).forEach((node, i) => node.setAttribute('aria-pressed', String(i === currentIndex)));
      if (thumb) {
        const bounds = thumb.getBoundingClientRect();
        const region = strip.getBoundingClientRect();
        if (bounds.left < region.left) strip.scrollLeft += bounds.left - region.left;
        else if (bounds.right > region.right) strip.scrollLeft += bounds.right - region.right;
      }
    }
    steps[0].addEventListener('click', () => selectMedia(currentIndex - 1));
    steps[1].addEventListener('click', () => selectMedia(currentIndex + 1));

    function fillTerminal(work) {
      stopVideo(screen);
      screen.replaceChildren();
      detailLogline.textContent = work.logline || '';
      detailLogline.hidden = !work.logline;
      get(dialog, '#inspection-title').textContent = work.title;
      get(dialog, '.inspection-meta').textContent = [work.category, work.year].filter(Boolean).join(' · ');
      get(dialog, '.inspection-tags').replaceChildren(...(work.tags || []).map(tag => element('span', '', tag)));
      get(dialog, '.inspection-description').textContent = work.description || '';
      const links = get(dialog, '.inspection-links');
      links.replaceChildren();
      for (const link of work.links || []) {
        const anchor = element('a', '', link.label);
        anchor.href = link.href;
        anchor.target = '_blank';
        anchor.rel = 'noopener noreferrer';
        const arrow = element('span', '', '↗');
        arrow.setAttribute('aria-hidden', 'true');
        anchor.append(arrow);
        links.append(anchor);
      }
      if (!links.childElementCount) links.append(element('span', 'inspection-soon', '还在冲洗，即将公开'));
      media = [...(work.media || [])];
      if (!media.length && work.cover?.src) media.push(work.cover);
      if (work.trailer?.src) media.push({ ...work.trailer, type: 'video', caption: '宣传片' });
      strip.replaceChildren();
      strip.scrollLeft = 0;
      media.forEach((item, index) => {
        const thumb = button('inspection-thumb');
        const isVideo = item.type === 'video';
        thumb.setAttribute('aria-label', (isVideo ? '视频' : '图片 ' + (index + 1)) + '，' + (item.caption || item.alt || work.title));
        const src = item.thumb || (isVideo ? item.poster : item.src);
        if (src) thumb.append(picture({ src, alt: '' }, '72px', false));
        if (isVideo) {
          const play = element('span', '', '▶');
          play.setAttribute('aria-hidden', 'true');
          thumb.append(play);
        }
        thumb.addEventListener('click', () => selectMedia(index));
        strip.append(thumb);
      });
      get(dialog, '.inspection-controls').hidden = media.length < 2;
      get(dialog, '.inspection-caption span').textContent = '';
      get(dialog, '.inspection-caption output').textContent = '';
      selectMedia(0);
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
      const target = screen.getBoundingClientRect();
      if (!origin?.width || !target.width || !work?.cover?.src) return null;
      const direction = opening ? 'normal' : 'reverse';
      const options = { duration: 430, fill: 'both', direction, easing: 'ease-in-out' };
      shuttle = element('div', 'inspection-shuttle');
      shuttle.setAttribute('aria-hidden', 'true');
      shuttle.dataset.orientation = work.orientation || 'landscape';
      shuttle.style.left = origin.x + 'px';
      shuttle.style.top = origin.y + 'px';
      shuttle.style.width = origin.width + 'px';
      shuttle.style.height = origin.height + 'px';
      shuttle.append(picture({ src: work.cover.src, alt: '' }, '', false));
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
      motion.push(gate.animate([
        { transform: 'scale(.27) rotate(-42deg)', opacity: .89 },
        { transform: 'scale(.85) rotate(-18deg)', opacity: .95, offset: .53 },
        { transform: 'scale(1.42) rotate(9deg)', opacity: 0 }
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
      updateScrollHint();
      closeButton.focus({ preventScroll: true });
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
      stopVideo(screen);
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
        strip.replaceChildren();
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
      close();
    });
    dialog.addEventListener('click', event => {
      if (event.target === dialog) close();
    });
    dialog.addEventListener('keydown', event => {
      if (event.key === 'Tab') {
        const controls = Array.from(dialog.querySelectorAll('button, a[href], video[controls], [tabindex="0"]')).filter(node => node.getClientRects().length);
        const edge = event.shiftKey ? controls[0] : controls[controls.length - 1];
        if (document.activeElement === edge) {
          event.preventDefault();
          (event.shiftKey ? controls[controls.length - 1] : controls[0]).focus();
        }
      }
      if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest('video') || media.length < 2) return;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        selectMedia(currentIndex + (event.key === 'ArrowLeft' ? -1 : 1));
      }
    });
    return { activate, deactivate, open, close, get activeId() { return activeId; } };
  };
})();
