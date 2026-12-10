(() => {
  "use strict";

  const R = globalThis.SITE_ROUTE;
  const $ = id => document.getElementById(id);
  const root = document.documentElement;
  const canvas = $("camera"), film = $("film"), dialog = $("work-detail");
  const stage = canvas.parentElement, stationExit = $("station-exit");
  const objects = $("station-objects"), breaker = $("cable-hanger"), navSwitch = $("nav-switch");
  const settings = $("settings"), settingsSwitch = $("settings-switch"), motionSwitch = $("motion-switch");
  const skipIntro = $("skip-intro"), gauge = $("shaft-gauge"), routeStatus = $("route-status");
  const stationNo = $("station-no"), stationCode = $("station-code"), floorNumber = $("floor-number");
  const qualityInputs = [...document.querySelectorAll('[name="quality"]')];
  const sections = R.stations.map(item => $(item.id));
  const navLinks = [...$("wayfinding").querySelectorAll("a")];
  const aboutTabs = [...$("about-tabs").querySelectorAll('[role="tab"]')];
  const filmAction = $("film-action"), filmGlyph = $("film-glyph"), filmStatus = $("film-status");
  const data = globalThis.MOMOWANG_WORKS;
  $("commission-link").href = globalThis.MOMOWANG_CONTACT_URL;
  const playlist = data.filter(work => work.trailer?.src || work.trailer?.full?.src);
  let filmIndex = Math.max(0, playlist.findIndex(work => work.featured));
  let playOnArrival = false;
  const currentFilm = () => playlist[filmIndex];
  const filmMedia = () => currentFilm()?.trailer.full || currentFilm()?.trailer;
  const seek = $("film-seek");
  const filmPoster = work => work.trailer.poster || work.cover?.src || "";
  const nativeScreen = () => flat || location.protocol === "file:";
  const portrait = matchMedia("(max-width: 640px) and (orientation: portrait)");
  const landscape = matchMedia("(max-height: 500px) and (orientation: landscape)");
  const compact = () => portrait.matches || landscape.matches;
  const noMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const siteKeys = R.stations.map(station => station.id);
  const clamp = SLICE_MOTION.clamp;

  let engine = null, ready = false, flat = false, fallbackReason = "", stageWidth = 1, stageHeight = 1;
  let desiredQuality = saved("quality") ?? "auto", tier = "high", automaticLimit = null;
  if (!qualityInputs.some(input => input.value === desiredQuality)) desiredQuality = "auto";
  let manualMotion = saved("motion") !== "off", motion = false;
  let stop = 0, dwell = 0, phase = 0, shown = null, shot = "屋顶", frame = 0;
  let journey = null, pending = false, intro = null, queued = null, snap = null;
  let firstRoofIntro = false;
  let landed = 0, pauseAt = null, previous = 0, slow = 0, pointerX = 0, pointerY = 0;
  let filmEpoch = 0, filmActive = false, posterTask = null;
  let lastFilmTime = "", lastFloor = "", touch = null;
  const cssValues = new Map();

  function saved(key) {
    try { return localStorage.getItem("momo-site-" + key); }
    catch { return null; }
  }
  function remember(key, value) {
    try { localStorage.setItem("momo-site-" + key, value); }
    catch { /* The live setting still applies. */ }
  }
  function intent() {
    const hash = location.hash.slice(1);
    const id = hash.startsWith("work/") ? hash.slice(5) : null;
    if (id && data.some(work => work.id === id)) return { stop:2, id };
    return { stop:Math.max(0,siteKeys.indexOf(hash)), id:null };
  }
  function replace(id) {
    const hash = "#" + id;
    if (location.hash !== hash) history.replaceState(null, "", hash);
  }
  function schedule() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(render);
  }
  function css(key, value) {
    if (cssValues.get(key) === value) return;
    cssValues.set(key,value);
    root.style.setProperty(key,value);
  }
  function extent() {
    return Math.max(0,root.scrollHeight-stageHeight);
  }
  function pin() {
    if (motion) window.scrollTo(0,Math.round(extent()*stop/3));
  }
  function refreshViewport() {
    stageWidth = stage.clientWidth;
    stageHeight = stage.clientHeight;
    engine?.resize(stageWidth,stageHeight,tier);
  }
  function applyQuality() {
    tier = motion ? (desiredQuality === "auto" ? automaticLimit || (compact() ? "medium" : "high") : desiredQuality) : "low";
    root.dataset.quality = tier;
    qualityInputs.forEach(input => {
      input.checked = input.value === desiredQuality;
      input.disabled = flat;
    });
    engine?.resize(stageWidth,stageHeight,tier);
  }
  function setMenu(open, focus = false) {
    if (open && compact()) setSettings(false);
    breaker.dataset.open = String(open);
    navSwitch.setAttribute("aria-expanded",String(open));
    if (focus) (open ? navLinks[stop] : navSwitch).focus({preventScroll:true});
  }
  function setSettings(open, focus = false) {
    if (open && compact()) setMenu(false);
    settings.hidden = !open;
    settingsSwitch.setAttribute("aria-expanded",String(open));
    if (focus) (open ? qualityInputs.find(input => input.checked && !input.disabled) || motionSwitch : settingsSwitch).focus({preventScroll:true});
  }
  function flipNumber(node) {
    node.classList.remove("hinge-tick");
    if (motion) requestAnimationFrame(() => node.classList.add("hinge-tick"));
  }
  function typeOn() {
    if (!motion) return;
    const title = sections[stop].querySelector(".title-ink");
    if (!title) return;
    title.classList.remove("type-run");
    requestAnimationFrame(() => title.classList.add("type-run"));
  }
  function wrapTitle(title) {
    title.setAttribute("aria-label",title.textContent);
    const reader = document.createTreeWalker(title,NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (reader.nextNode()) nodes.push(reader.currentNode);
    let i = 0;
    for (const node of nodes) {
      const letters = [...node.nodeValue].map(letter => {
        const span = document.createElement("span");
        span.dataset.glyph = letter;
        span.setAttribute("aria-hidden","true");
        span.className = "type-letter";
        span.style.setProperty("--letter",String(i++));
        span.textContent = letter;
        return span;
      });
      node.replaceWith(...letters);
    }
  }

  const catalog = globalThis.createCatalog({
    section:$("works"),dialog,works:data,animate:() => motion,
    onSelect(id, trigger) {
      if (stop !== 2 || journey || pending) return;
      history.pushState({siteWork:id},"","#work/"+id);
      catalog.open(id,trigger);
      schedule();
    },
    onClose(id) {
      if (location.hash === "#work/"+id) replace("works");
      schedule();
    }
  });

  async function ensurePoster() {
    const work = currentFilm();
    if (!work || !filmPoster(work) || flat || !engine) return;
    if (!posterTask) {
      posterTask = (async () => {
        if (location.protocol === "file:" && work.trailer.posterScript) await loadSiteScript(work.trailer.posterScript);
        if (work !== currentFilm()) return;
        await engine?.setPoster(globalThis.MOMOWANG_POSTERS?.[work.id] || filmPoster(work),
          () => work === currentFilm());
        schedule();
      })().catch(() => {});
    }
    return posterTask;
  }
  function chooseFilm(index) {
    if (!playlist.length) return;
    const next = (index + playlist.length) % playlist.length;
    if (next !== filmIndex) {
      filmIndex = next;
      releaseFilm();
      posterTask = null;
    }
    const work = currentFilm();
    const poster = filmPoster(work);
    if (inCinema()) film.poster = poster;
    css("--screen-still", "url(" + JSON.stringify(poster) + ")");
    $("now-showing").textContent = work.title;
    const position = (filmIndex + 1) + " / " + playlist.length;
    $("film-position").textContent = "正在放映 · " + position;
    filmStatus.textContent = "已切到第 " + position + " 部：《" + work.title + "》";
    showFilmState();
    if (inCinema()) ensurePoster();
  }
  async function prepare(names) {
    await engine?.prepare(names);
    if (names.includes("cinema")) await ensurePoster();
  }
  function inCinema() {
    return stop === 1 && !journey && !snap && shown === 1 && !document.hidden;
  }
  async function startFilm() {
    const media = filmMedia();
    if (!media || !inCinema()) return;
    const token = ++filmEpoch;
    if (!film.getAttribute("src")) film.src = media.src;
    film.controls = false;
    film.classList.toggle("film-native", nativeScreen());
    film.hidden = false;
    showFilmState();
    try {
      await film.play();
    } catch {
      if (token === filmEpoch && inCinema()) filmStatus.textContent = "未能自动播放，请按播放键开始。";
    }
  }
  function releaseFilm() {
    filmEpoch++;
    film.pause();
    if (filmActive) engine?.syncFilm(film,false);
    filmActive = false;
    if (film.hasAttribute("src")) {
      film.removeAttribute("src");
      film.load();
    }
    film.hidden = true;
    showFilmState();
  }
  function showFilmState() {
    const playing = !film.paused && !film.ended;
    $("film-toggle").setAttribute("aria-pressed",String(playing));
    filmAction.textContent = playing ? "暂停" : film.currentTime > 0 && !film.ended ? "继续" : "播放";
    filmGlyph.textContent = playing ? "Ⅱ" : "▶";
    const duration = Number.isFinite(film.duration) ? film.duration : filmMedia()?.duration || 0;
    const clock = seconds => [Math.floor(seconds / 60), Math.floor(seconds % 60)]
      .map(value => String(value).padStart(2, "0")).join(":");
    const stamp = clock(film.currentTime) + " / " + clock(duration);
    seek.max = duration;
    seek.value = film.currentTime;
    seek.disabled = !Number.isFinite(film.duration);
    seek.setAttribute("aria-valuetext", stamp);
    $("film-fullscreen").disabled = film.readyState < HTMLMediaElement.HAVE_METADATA;
    if (stamp !== lastFilmTime) {
      lastFilmTime = stamp;
      $("film-time").value = stamp;
    }
    schedule();
  }
  function playRoofLogo() {
    const key = "momo-site-logo-played";
    try { if (sessionStorage.getItem(key)) return; } catch {}
    const title = $("hero-name");
    const drawing = new Image(640,332);
    drawing.alt = "";
    drawing.className = "logo-handwriting";
    drawing.fetchPriority = "low";
    drawing.onload = () => {
      if (!motion || noMotion.matches || stop !== 0 || journey || pending || intro !== null || title.closest("[hidden]")) return;
      try { sessionStorage.setItem(key,"1"); } catch {}
      title.append(drawing);
      title.classList.add("is-writing");
      // The single-loop WebP runs for 5.6 seconds.
      setTimeout(() => {
        title.classList.remove("is-writing");
        drawing.remove();
      },5600);
    };
    drawing.src = "art/logo/logo-handwriting-once.webp";
  }
  function leaveIntro() {
    intro = null;
    skipIntro.hidden = true;
    const next = queued;
    queued = null;
    if (next) navigate(next.to,next.options);
    if (firstRoofIntro) {
      firstRoofIntro = false;
      if (!next && motion) requestAnimationFrame(playRoofLogo);
    }
    schedule();
  }
  function replayIntro() {
    if (!motion || flat || stop !== 0 || journey || pending) return;
    setSettings(false);
    intro = performance.now();
    skipIntro.hidden = false;
    schedule();
  }
  function showStop(index, titleVisible = true) {
    const key = index === null ? "travel" : siteKeys[index];
    root.dataset.stop = key;
    const hideObjects = index === null || intro !== null;
    if (objects.hidden !== hideObjects) objects.hidden = objects.inert = hideObjects;
    const hideExit = index !== 3;
    if (stationExit.hidden !== hideExit) stationExit.hidden = stationExit.inert = hideExit;
    const next = index === 0 && !titleVisible ? null : index;
    if (shown === next) return;
    const old = shown;
    shown = next;
    if (old === 2 && next !== 2) catalog.deactivate();
    sections.forEach((section,i) => { section.hidden = section.inert = i !== next; });
    if (next === 2) catalog.activate();
    if (index !== null) typeOn();
  }
  function settle(next, options = {}) {
    const { focus = false, id = null, replay = false } = options;
    stop = next;
    journey = null;
    pending = false;
    dwell = 0;
    landed = performance.now();
    pin();
    setMenu(false);
    setSettings(false);
    showStop(next);
    gauge.hidden = true;
    stationNo.textContent = String(next+1).padStart(2,"0");
    stationCode.textContent = R.stations[next].code;
    flipNumber(stationNo);
    navLinks.forEach((link,i) => {
      if (i === next) link.setAttribute("aria-current","location");
      else link.removeAttribute("aria-current");
    });
    replace(id ? "work/"+id : siteKeys[next]);
    routeStatus.textContent = R.stations[next].name;
    if (id) catalog.open(id);
    else if (focus) requestAnimationFrame(() => sections[next].focus({preventScroll:true}));
    if (next === 1 && currentFilm()) chooseFilm(filmIndex);
    if (playOnArrival) {
      playOnArrival = false;
      if (next === 1) startFilm();
    }
    if (replay) replayIntro();
    schedule();
  }
  function flatten(error) {
    flat = true;
    fallbackReason = error?.message || "WebGL2 context lost";
    engine = null;
    canvas.hidden = true;
    root.dataset.flat = "true";
    releaseFilm();
    applyPreferences();
  }
  function applyPreferences() {
    const active = motion;
    motion = manualMotion && !noMotion.matches && !flat;
    root.dataset.calm = String(!motion);
    motionSwitch.setAttribute("aria-pressed",String(motion));
    motionSwitch.disabled = noMotion.matches || flat;
    $("motion-value").textContent = noMotion.matches ? "跟随系统" : motion ? "开启" : "静止";
    $("replay").disabled = !motion;
    refreshViewport();
    applyQuality();
    if (!motion && active) {
      const target = journey?.to ?? stop;
      const options = journey?.options ?? {};
      film.pause();
      intro = null;
      firstRoofIntro = false;
      skipIntro.hidden = true;
      queued = null;
      settle(target,options);
    }
    if (motion) pin();
    schedule();
  }
  async function navigate(to, options = {}) {
    if (to < 0 || to > 3) return;
    if (!ready || journey || pending || intro !== null) {
      if (options.explicit) queued = {to,options};
      return;
    }
    if (dialog.open) catalog.close({notify:false,restoreFocus:to === 2 && !options.id,immediate:true});
    if (to === stop) {
      if (options.id || options.replay) settle(to,options);
      return;
    }
    snap = null;
    const startingAt = stop;
    const speed = options.replay || options.exit ? 1.94 : options.explicit ? 1.44 : to < stop ? 1.38 : 1;
    const plan = R.plan(stop,to,speed);
    pending = true;
    setSettings(false);
    setMenu(false);
    const rooms = motion ? [...new Set(plan.legs.flatMap(leg => R.bridges[leg.index].rooms))] : [R.roomForStop[to]];
    try { await prepare(rooms); }
    catch (error) { flatten(error); }
    pending = false;
    if (startingAt === 1) {
      releaseFilm();
    }
    if (!motion) {
      settle(to,options);
      return;
    }
    journey = {...plan,start:performance.now(),options,dwell};
    showStop(null);
    schedule();
  }
  function coordinateScroll() {
    if (!ready || !motion || journey || pending || snap || dialog.open || touch) return;
    const center = extent() * stop / 3;
    const offset = window.scrollY-center;
    if (performance.now()-landed < 190) {
      if (Math.abs(offset)>3) pin();
      return;
    }
    const threshold = clamp(stageHeight*.075,48,72);
    if (Math.abs(offset) >= threshold) navigate(stop + Math.sign(offset));
    else if (intro === null) dwell = .48*clamp(-offset/threshold,-1,1);
  }
  function paintGauge(p, direction) {
    const visible = p>.223 && p<.637;
    gauge.hidden = !visible;
    if (!visible) return;
    const count = Math.round(SLICE_MOTION.mix(18,-2,SLICE_MOTION.ramp(.306,.581,p)));
    const value = count < 1 ? "B"+(1-count) : String(count).padStart(2,"0");
    if (value !== lastFloor) {
      lastFloor = value;
      floorNumber.textContent = value;
      flipNumber(floorNumber);
    }
    $("floor-direction").textContent = direction < 0 ? "上行" : "下行";
    css("--needle",(58 - SLICE_MOTION.ramp(.26,.61,p)*116).toFixed(1)+"deg");
  }
  const fixtures = [
    { brand:[-4.72,6.37,4.32], nav:[.29,6.10,3.69] },
    { brand:[-8.03,-34.41,-28.21], nav:[4.21,-34.65,-27.15] },
    { brand:[23.9,-34.1,-25.2], nav:[31.85,-34.21,-25.9] },
    { brand:[52.6,-34.4,-27.2], nav:[65.6,-34.5,-28.82], about:[66.34,-39.11,-26.0] }
  ];
  function placeObjects(index, bounds, age) {
    css("--light",index === 0 ? "1.02" : index === 1 ? ".88" : index === 2 ? ".94" : "1.10");
    if (!compact() && engine) {
      const points = fixtures[index];
      for (const [name, coordinates] of Object.entries(points)) {
        const point = engine.project(...coordinates);
        const minX = name === "brand" ? 24 : 220;
        const maxX = name === "brand" ? stageWidth*.28 : stageWidth-190;
        css("--"+name+"-x",Math.round(clamp(point.x,minX,maxX))+"px");
        css("--"+name+"-y",Math.round(clamp(point.y,24,name === "about" ? stageHeight*.58 : stageHeight*.157))+"px");
      }
    }
    if (index === 1 && bounds) {
      css("--screen-top",Math.round(bounds.top.y)+"px");
      css("--screen-height",Math.round(bounds.base.y-bounds.top.y)+"px");
      css("--lintel-y",Math.round(clamp(bounds.top.y-21,stageHeight*.125,stageHeight*.38))+"px");
      css("--desk-y",Math.round(clamp(bounds.base.y-16,stageHeight*.60,stageHeight*.80))+"px");
    }
    if (motion && age < .7) css("--reflection",Math.round(clamp(age/.7)*100)+"%");
  }

  function render(now) {
    frame = 0;
    if (document.hidden) return;
    if (journey && (now-journey.start)/1000 >= journey.total) {
      const finished = journey;
      settle(finished.to,finished.options);
      if (queued) {
        const next = queued;
        queued = null;
        navigate(next.to,next.options);
      }
    }
    let opening = intro === null ? null : (now-intro)/1000;
    if (opening !== null && opening >= R.introLength) {
      leaveIntro();
      opening = null;
    }
    const time = snap?.time ?? now/1000;
    const age = Math.max(0,(now-landed)/1000);
    const calm = !motion && !snap;
    const framing = { layout:portrait.matches ? "portrait" : landscape.matches ? "landscape" : "desktop",
      aspect:stageWidth / stageHeight };
    const state = snap?.kind === "edge"
      ? R.sample(snap.edge,snap.t,time,framing,snap.direction)
      : journey ? R.travel(journey,(now-journey.start)/1000,time,framing,journey.dwell)
      : R.idle(stop,time,framing,calm,dwell,snap?.intro ?? opening);
    const traveling = !!journey || snap?.kind === "edge";
    const playing = filmActive&&!film.paused;
    phase = state.p;
    shot = state.shot;
    showStop(traveling ? null : stop,opening === null || (!compact() && opening >= 1.15));
    const drawTime = phase>=.574&&phase<=.593 ? 24.57 : time;
    const bounds = engine?.draw(state.view,{...state,time:drawTime,age,calm,playing,quality:tier,
      energy:Math.max(state.speed,state.cue,state.punch),gazeX:pointerX,gazeY:pointerY,iris:dialog.open?1:0});
    if (traveling) paintGauge(phase,state.direction);
    else {
      gauge.hidden = true;
      placeObjects(stop,bounds,age);
    }
    if (journey && desiredQuality === "auto" && previous) {
      slow = now-previous>24 ? slow+1 : Math.max(0,slow-.75);
      if (slow >= 17 && tier !== "low") {
        automaticLimit = tier === "high" ? "medium" : "low";
        slow = 0;
        applyQuality();
      }
    }
    previous = now;
    if (!snap && (motion || playing || journey)) schedule();
  }

  document.querySelectorAll(".title-ink").forEach(wrapTitle);
  $("film-controls").hidden = !playlist.length;
  for (const [id, delta] of [["film-prev", -1], ["film-next", 1]]) {
    $(id).hidden = playlist.length < 2;
    $(id).addEventListener("click", () => chooseFilm(filmIndex + delta));
  }
  $("film-toggle").addEventListener("click", () => film.paused ? startFilm() : film.pause());
  seek.addEventListener("input", () => { film.currentTime = Number(seek.value); });
  $("film-fullscreen").addEventListener("click", () => {
    if (film.webkitEnterFullscreen) film.webkitEnterFullscreen();
    else film.requestFullscreen?.().catch(() => { filmStatus.textContent = "当前浏览器暂不支持全屏播放。"; });
  });
  film.addEventListener("fullscreenchange", () => {
    film.controls = document.fullscreenElement === film;
  });
  film.addEventListener("playing", () => {
    if (!filmActive && inCinema()) {
      filmActive = true;
      if (!nativeScreen()) engine?.syncFilm(film, true);
    }
    showFilmState();
  });
  film.addEventListener("error", async () => {
    const work = currentFilm();
    const trailer = work?.trailer;
    const failedSrc = film.getAttribute("src");
    if (!inCinema() || !failedSrc || !trailer) return;
    if (trailer.full?.src === failedSrc && trailer.src) {
      releaseFilm();
      film.src = trailer.src;
      filmStatus.textContent = "完整版暂无法载入，已切换为节选。";
      return;
    }
    if (location.protocol === "file:" && failedSrc === trailer.src && trailer.offlineScript) {
      const token = filmEpoch;
      await loadSiteScript(trailer.offlineScript).catch(() => {});
      if (token !== filmEpoch || !inCinema()) return;
      const fallback = globalThis.MOMOWANG_REELS?.[work.id];
      if (fallback) {
        releaseFilm();
        film.src = fallback;
        filmStatus.textContent = "可播放离线节选。";
        return;
      }
    }
    filmStatus.textContent = "当前影片无法播放。";
  });
  film.addEventListener("ended", () => {
    filmStatus.textContent = "《" + currentFilm().title + "》已播完，可重播或切下一部。";
  });
  for (const event of ["pause", "loadedmetadata", "timeupdate", "ended"]) film.addEventListener(event, showFilmState);
  navSwitch.addEventListener("click",() => setMenu(navSwitch.getAttribute("aria-expanded") !== "true",false));
  settingsSwitch.addEventListener("click",() => setSettings(settings.hidden,false));
  motionSwitch.addEventListener("click",() => {
    manualMotion = !manualMotion;
    remember("motion",manualMotion ? "on" : "off");
    applyPreferences();
  });
  $("replay").addEventListener("click",() => stop===0 ? replayIntro() : navigate(0,{explicit:true,replay:true}));
  skipIntro.addEventListener("click",() => {
    leaveIntro();
    requestAnimationFrame(() => $("follow").focus({preventScroll:true}));
  });
  qualityInputs.forEach(input => input.addEventListener("change",() => {
    if (!input.checked) return;
    desiredQuality = input.value;
    automaticLimit = null;
    remember("quality",desiredQuality);
    applyQuality();
    schedule();
  }));
  function selectAboutTab(index) {
    aboutTabs.forEach((tab,i) => {
      const selected = i === index;
      tab.setAttribute("aria-selected",String(selected));
      tab.tabIndex = selected ? 0 : -1;
      $(tab.getAttribute("aria-controls")).hidden = !selected;
    });
    aboutTabs[index].focus({preventScroll:true});
  }
  aboutTabs.forEach((tab,index) => {
    tab.addEventListener("click",() => selectAboutTab(index));
    tab.addEventListener("keydown",event => {
      let next;
      switch (event.key) {
        case "ArrowDown": next = (index+1) % aboutTabs.length; break;
        case "ArrowUp": next = (index-1+aboutTabs.length) % aboutTabs.length; break;
        case "Home": next = 0; break;
        case "End": next = aboutTabs.length-1; break;
        default: return;
      }
      event.preventDefault();
      selectAboutTab(next);
    });
  });
  document.addEventListener("click",event => {
    const anchor = event.target.closest("a[href^='#']");
    if (!anchor || event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.shiftKey || event.metaKey) return;
    const to = siteKeys.indexOf(anchor.hash.slice(1));
    if (to === -1) return;
    event.preventDefault();
    if (dialog.open) {
      const index = playlist.findIndex(work => work.id === anchor.dataset.film);
      catalog.close({notify:false,restoreFocus:false,immediate:true});
      if (index !== -1) {
        chooseFilm(index);
        playOnArrival = true;
      }
    }
    if (to === stop) {
      setMenu(false);
      sections[stop].focus({preventScroll:true});
    } else navigate(to,{explicit:anchor.id!=="follow",focus:true,exit:anchor.id==="to-roof"});
  });
  window.addEventListener("hashchange",() => {
    const next = intent();
    if (!next.id && dialog.open) catalog.close({notify:false,restoreFocus:next.stop===2,immediate:true});
    if (next.stop===stop && !next.id && !journey && !pending) return;
    navigate(next.stop,{...next,explicit:true,focus:false});
  });
  function innerScroller(target) {
    return target.closest?.(".catalog-scroll, .about-panel");
  }
  function canScroll(scroller, direction) {
    return scroller && (direction > 0 ? scroller.scrollTop+scroller.clientHeight < scroller.scrollHeight-2 : scroller.scrollTop > 2);
  }
  window.addEventListener("wheel",event => {
    if (dialog.open || event.ctrlKey || Math.abs(event.deltaY)<Math.abs(event.deltaX)) return;
    const direction = Math.sign(event.deltaY);
    const scroller = innerScroller(event.target);
    if (canScroll(scroller,direction)) return;
    if (journey || pending) { event.preventDefault(); return; }
    if (intro !== null && Math.abs(event.deltaY)>=32) {
      leaveIntro();
      navigate(1);
      event.preventDefault();
    } else if (!motion && Math.abs(event.deltaY)>=16) {
      navigate(stop+direction);
      event.preventDefault();
    } else if (scroller) {
      event.preventDefault();
      scrollBy(0,event.deltaY);
    }
  },{passive:false});
  window.addEventListener("scroll",coordinateScroll,{passive:true});
  window.addEventListener("touchstart",event => {
    touch = null;
    if (dialog.open || event.touches.length !== 1 || event.target.closest?.("#station-objects")) return;
    const scroller = innerScroller(event.target);
    const {clientX:x, clientY:y, identifier} = event.touches[0];
    touch = {x,y,identifier,scroller,mode:null};
  },{passive:true});
  window.addEventListener("touchmove",event => {
    if (!touch || event.touches.length !== 1) return;
    const point = event.touches[0];
    if (point.identifier !== touch.identifier) return;
    const vertical = touch.y-point.clientY;
    const horizontal = touch.x-point.clientX;
    if (touch.mode === null && Math.hypot(vertical,horizontal) >= 10) {
      if (Math.abs(vertical) <= Math.abs(horizontal)*1.25) touch.mode = "horizontal";
      else touch.mode = canScroll(touch.scroller,Math.sign(vertical)) ? "list" : "route";
    }
    if (touch.mode === "route" && event.cancelable) event.preventDefault();
  },{passive:false});
  window.addEventListener("touchend",event => {
    if (!touch) return;
    const start = touch;
    touch = null;
    const point = event.changedTouches[0];
    if (dialog.open || journey || pending || point?.identifier !== start.identifier) return;
    const horizontal = start.x - point.clientX;
    if (playlist.length > 1 && inCinema() && start.mode === "horizontal" && Math.abs(horizontal) >= 48 && Math.abs(horizontal) > Math.abs(start.y - point.clientY) * 1.25) {
      chooseFilm(filmIndex + Math.sign(horizontal));
      return;
    }
    if (start.mode !== "route") return;
    const delta = start.y-point.clientY;
    if (Math.abs(delta) < clamp(stageHeight*.13,62,104) || Math.abs(delta) <= Math.abs(start.x-point.clientX)*1.25) return;
    const target = stop + Math.sign(delta);
    if (target < 0 || target >= sections.length) return;
    if (intro !== null) leaveIntro();
    navigate(target);
  },{passive:true});
  window.addEventListener("touchcancel",() => { touch = null; },{passive:true});
  window.addEventListener("keydown",event => {
    if (event.defaultPrevented || dialog.open || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "Escape") {
      if (!settings.hidden) setSettings(false,true);
      else if (breaker.dataset.open === "true") setMenu(false,true);
      return;
    }
    if (event.target.closest("#settings,input,textarea,video,[contenteditable]") || (event.key===" " && event.target.closest("button,a"))) return;
    if (inCinema() && playlist.length > 1 && ["ArrowLeft", "ArrowRight"].includes(event.key)) {
      event.preventDefault();
      if (!event.repeat) chooseFilm(filmIndex + (event.key === "ArrowLeft" ? -1 : 1));
      return;
    }
    const direction = ["ArrowDown","ArrowRight","PageDown"].includes(event.key) || event.key===" "&&!event.shiftKey ? 1
      : ["ArrowUp","ArrowLeft","PageUp"].includes(event.key) || event.key===" "&&event.shiftKey ? -1 : 0;
    if (!direction) return;
    const scroller = innerScroller(event.target);
    if (canScroll(scroller,direction)) return;
    event.preventDefault();
    if (event.repeat) return;
    if (intro !== null) leaveIntro();
    navigate(stop+direction,{focus:true});
  });
  window.addEventListener("pointermove", event => {
    if(event.pointerType==="touch")return;
    pointerX = clamp(2*event.clientX/stageWidth-1,-1,1);
    pointerY = clamp(1-2*event.clientY/stageHeight,-1,1);
  },{passive:true});
  const viewportObserver = new ResizeObserver(() => {
    refreshViewport();
    if (!journey && !pending) { landed = performance.now(); pin(); }
    schedule();
  });
  viewportObserver.observe(stage);
  document.addEventListener("visibilitychange",() => {
    const now = performance.now();
    if (document.hidden) { pauseAt=now; film.pause(); }
    else {
      if (pauseAt !== null) {
        if (journey) journey.start+=now-pauseAt;
        if (intro !== null) intro+=now-pauseAt;
      }
      pauseAt=null;
      previous=0;
      schedule();
    }
  });
  noMotion.addEventListener("change",applyPreferences);
  for (const viewport of [portrait,landscape]) viewport.addEventListener("change",() => {
    automaticLimit = null;
    applyQuality();
    schedule();
  });
  canvas.addEventListener("webglcontextlost",event => { event.preventDefault(); flatten(); });

  globalThis.MOMOWANG_SITE = Object.freeze({
    status:() => ({ready,flat,fallbackReason,motion,quality:tier,stop:siteKeys[stop],shot,phase,
      moving:!!journey,direction:journey?.direction ?? 0,elapsed:journey ? (performance.now()-journey.start)/1000 : 0,
      duration:journey?.total ?? 0,intro:intro!==null,work:catalog.activeId,film:filmActive,
      ...(engine?.diagnostics() ?? {})}),
    async frameAt({station,edge,progress=0,time=7,intro:introFrame=null,direction=1,work=null}={}) {
      if (dialog.open) catalog.close({notify:false,restoreFocus:false,immediate:true});
      releaseFilm();
      journey=null;
      intro=null;
      queued=null;
      skipIntro.hidden=true;
      if(edge!==undefined) {
        const index=typeof edge === "number" ? edge : R.bridges.findIndex(bridge=>bridge.id===edge);
        await prepare(R.bridges[index].rooms);
        snap={kind:"edge",edge:index,t:progress,time,direction};
      } else {
        const to=Math.max(0,siteKeys.indexOf(station));
        await prepare([R.roomForStop[to]]);
        snap={kind:"stop",intro:introFrame,time};
        settle(to,{id:work});
      }
      schedule();
    },
    release() { snap=null; schedule(); }
  });

  (async () => {
    const initial=intent();
    try {
      engine = createSiteStage(canvas,{smallAssets:compact()});
      await prepare([R.roomForStop[initial.stop]]);
      canvas.hidden = false;
    } catch (error) {
      flatten(error);
    }
    applyPreferences();
    ready=true;
    settle(initial.stop,{id:initial.id});
    if (initial.stop===0 && motion) {
      firstRoofIntro = true;
      replayIntro();
    }
    if (queued && intro===null) {
      const next=queued;
      queued=null;
      navigate(next.to,next.options);
    }
    schedule();
  })();
})();
