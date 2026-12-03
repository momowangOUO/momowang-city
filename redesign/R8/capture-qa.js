async page => {
  const host = "http://127.0.0.1:8798/momowang-city/";
  const dir = "redesign/R8/frames";
  const browser = page.context().browser();
  const sizes = [[360,780],[390,844],[430,932],[844,390],[1280,720],[1440,900]];
  const results = [];
  for (const [width,height] of sizes) {
    const context = await browser.newContext({viewport:{width,height}, hasTouch:width < 1000, deviceScaleFactor:width < 1000 ? 2 : 1});
    const tab = await context.newPage();
    const errors = [];
    tab.on("pageerror", error => errors.push(error.message));
    await tab.goto(host, {waitUntil:"domcontentloaded"});
    await tab.waitForFunction(() => MOMOWANG_SITE?.status().ready);
    await tab.locator("#hero-name.is-writing").waitFor({timeout:20000});
    await tab.waitForTimeout(1250);
    const name = width + "x" + height;
    await tab.screenshot({path:dir + "/" + name + "-roof-writing.png", scale:"css"});
    await tab.locator("#hero-name.is-writing").waitFor({state:"detached"});
    await tab.screenshot({path:dir + "/" + name + "-roof-still.png", scale:"css"});
    const brand = tab.getByRole("link", {name:"魔魔王，回到屋顶"});
    await brand.screenshot({path:dir + "/" + name + "-brand.png", scale:"css"});
    const nav = tab.locator("#nav-switch");
    if (await nav.isVisible()) await nav.click();
    await tab.getByRole("link", {name:"关于魔魔王与合作联系"}).click();
    await tab.locator(".about-signature").waitFor({timeout:20000});
    await tab.locator(".about-signature").scrollIntoViewIfNeeded();
    await tab.screenshot({path:dir + "/" + name + "-about.png", scale:"css"});
    results.push({size:name, status:await tab.evaluate(() => MOMOWANG_SITE.status()), errors});
    await context.close();
  }
  const file = await page.evaluate(() => "");
  const local = "file:///D:/%E9%AD%94%E9%AD%94%E7%8E%8B%E7%BD%91%E7%AB%99/index.html";
  for (const mode of ["reduce","calm","repeat"]) {
    const context = await browser.newContext({reducedMotion:mode === "reduce" ? "reduce" : "no-preference", offline:true});
    await context.addInitScript(mode => {
      try {
        if (mode === "calm") localStorage.setItem("momo-site-motion","off");
        if (mode === "repeat") sessionStorage.setItem("momo-site-logo-played","1");
      } catch {}
    }, mode);
    const tab = await context.newPage();
    await tab.goto(local);
    await tab.waitForFunction(() => window.MOMOWANG_SITE?.status().ready && !window.MOMOWANG_SITE.status().intro);
    const images = await tab.locator("#hero-name img, #brand img").evaluateAll(images => images.map(img => ({width:img.naturalWidth, path:img.getAttribute("src")})));
    const requests = await tab.evaluate(() => performance.getEntriesByType("resource").filter(e => e.name.includes("logo-handwriting")).length);
    if (images.length !== 2 || images.some(img => img.width !== 640) || requests) throw new Error(JSON.stringify({mode,images,requests}));
    results.push({mode,images,requests,calm:await tab.locator("html").getAttribute("data-calm")});
    await context.close();
  }
  return results;
}

