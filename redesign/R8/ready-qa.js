async page => {
  const browser = page.context().browser();
  const context = await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true});
  const tab = await context.newPage();
  await tab.bringToFront();
  await tab.goto("http://127.0.0.1:8798/baseline/");
  await tab.waitForFunction(() => window.MOMOWANG_SITE?.status().ready);
  const cdp = await context.newCDPSession(tab);
  await cdp.send("Network.enable");
  await cdp.send("Network.setCacheDisabled",{cacheDisabled:true});
  await cdp.send("Emulation.setCPUThrottlingRate",{rate:4});
  await tab.addInitScript(() => {
    localStorage.setItem("momo-site-quality","medium");
    function sample(now) {
      if (window.MOMOWANG_SITE?.status().ready) window.qaReady = now;
      else requestAnimationFrame(sample);
    }
    requestAnimationFrame(sample);
  });
  const results = [];
  for (const [round,versions] of [[1,["r8","baseline"]],[2,["baseline","r8"]],[3,["r8","baseline"]]]) {
    for (const version of versions) {
      const path = version === "baseline" ? "baseline" : "momowang-city";
      await tab.goto("http://127.0.0.1:8798/" + path + "/?ready=" + round,{waitUntil:"domcontentloaded"});
      await tab.waitForFunction(() => window.qaReady !== undefined);
      const entry = await tab.evaluate(() => ({
        ready:window.qaReady,
        flat:MOMOWANG_SITE.status().flat,
        userAgent:navigator.userAgent,
        animatedByReady:performance.getEntriesByType("resource").some(e => e.name.includes("logo-handwriting"))
      }));
      if (entry.flat || entry.animatedByReady) throw new Error(JSON.stringify(entry));
      results.push({round,version,...entry});
      await tab.waitForTimeout(400);
    }
  }
  await context.close();
  return results;
}

