async page => {
  const browser = page.context().browser();
  const results = [];
  for (const profile of [
    {name:"desktop",width:1440,height:900,dpr:1,rate:1},
    {name:"mobile",width:390,height:844,dpr:2,rate:1},
    {name:"mobile-4x",width:390,height:844,dpr:2,rate:4},
  ]) {
    const context = await browser.newContext({
      viewport:{width:profile.width,height:profile.height},
      deviceScaleFactor:profile.dpr,
      hasTouch:profile.dpr === 2,
    });
    const tab = await context.newPage();
    const cdp = await context.newCDPSession(tab);
    await cdp.send("Network.enable");
    await cdp.send("Network.setCacheDisabled", {cacheDisabled:true});
    await cdp.send("Emulation.setCPUThrottlingRate", {rate:profile.rate});
    await tab.addInitScript(quality => {
      localStorage.setItem("momo-site-quality",quality);
      function sample(now) {
        if (window.MOMOWANG_SITE?.status().ready) window.qaReady = now;
        else requestAnimationFrame(sample);
      }
      requestAnimationFrame(sample);
    }, profile.dpr === 2 ? "medium" : "high");
    for (let round = 1; round <= 3; round++) {
      const versions = round === 2 ? ["r8","baseline"] : ["baseline","r8"];
      for (const version of versions) {
        const path = version === "baseline" ? "baseline" : "momowang-city";
        await tab.goto("http://127.0.0.1:8798/" + path + "/?round=" + round, {waitUntil:"domcontentloaded"});
        await tab.waitForFunction(() => window.qaReady !== undefined);
        const ready = await tab.evaluate(() => window.qaReady);
        await tab.evaluate(async () => {
          const site = MOMOWANG_SITE;
          if (site.status().flat) throw new Error(site.status().fallbackReason);
          for (const edge of [0,1,2]) {
            for (const progress of [0.25,0.75]) {
              await site.frameAt({edge,progress});
              await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
            }
          }
          for (const station of ["screening","works","about","roof"]) {
            await site.frameAt({station});
            await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
          }
          site.release();
        });
        const switcher = tab.locator("#nav-switch");
        if (await switcher.isVisible()) await switcher.click();
        const result = await tab.evaluate(async () => {
          const site = MOMOWANG_SITE;
          const timestamps = [], loaf = [];
          let peak = 0;
          const observer = new PerformanceObserver(list => loaf.push(...list.getEntries()));
          observer.observe({type:"long-animation-frame"});
          const deadline = performance.now() + 20000;
          document.querySelector('#wayfinding a[href="#about"]').click();
          await new Promise(resolve => {
            function sample(now) {
              const status = site.status();
              if (status.moving) {
                timestamps.push(now);
                peak = Math.max(peak,status.drawCalls);
              }
              else if (status.stop === "about" && timestamps.length) {
                timestamps.push(now);
                resolve();
                return;
              }
              if (now > deadline || (!timestamps.length && status.stop === "about")) {
                resolve();
                return;
              }
              requestAnimationFrame(sample);
            }
            requestAnimationFrame(sample);
          });
          observer.disconnect();
          if (timestamps.length < 2) throw new Error("No camera travel samples");
          const intervals = timestamps.slice(1).map((time,i) => time - timestamps[i]);
          const sorted = [...intervals].sort((a,b) => a-b);
          const duration = timestamps.at(-1) - timestamps[0];
          const first = timestamps.filter(time => time - timestamps[0] <= 5000);
          return {duration,samples:intervals.length,fps:1000 * intervals.length/duration,
            fps5:1000 * (first.length-1)/(first.at(-1)-first[0]),
            p95:sorted[Math.ceil(sorted.length*.95)-1],max:sorted.at(-1),over25:intervals.filter(x => x > 25).length,
            loaf:loaf.filter(entry => entry.startTime >= timestamps[0] && entry.startTime <= timestamps.at(-1)).length,
            peak,renderer:site.status().renderer,buffer:site.status().buffer};
        });
        results.push({profile:profile.name,round,version,ready,...result});
      }
    }
    await context.close();
  }
  return JSON.stringify(results);
}


