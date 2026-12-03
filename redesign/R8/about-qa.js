async page => {
  const browser = page.context().browser();
  const sizes = [[360,780],[390,844],[430,932],[844,390],[1280,720],[1440,900]];
  for (const [width,height] of sizes) {
    const tab = await browser.newPage({viewport:{width,height},hasTouch:width<1000,deviceScaleFactor:width<1000?2:1});
    await tab.goto("http://127.0.0.1:8798/momowang-city/#about");
    const signature = tab.locator(".about-signature");
    await signature.waitFor();
    await tab.waitForFunction(() => window.MOMOWANG_SITE?.status().ready && document.querySelector(".about-signature").naturalWidth === 640);
    await signature.scrollIntoViewIfNeeded();
    await tab.screenshot({path:"redesign/R8/frames/"+width+"x"+height+"-about.png",scale:"css",animations:"disabled"});
    await tab.close();
  }
  const offline = await browser.newContext({offline:true,reducedMotion:"reduce"});
  const tab = await offline.newPage();
  await tab.goto("file:///D:/%E9%AD%94%E9%AD%94%E7%8E%8B%E7%BD%91%E7%AB%99/index.html#about");
  await tab.waitForFunction(() => window.MOMOWANG_SITE?.status().ready && document.querySelector(".about-signature").naturalWidth === 640);
  const outcome = await tab.evaluate(() => ({
    stop: MOMOWANG_SITE.status().stop,
    icon: [...document.querySelectorAll('link[rel$="icon"]')].map(e => [e.rel,e.sizes.value,e.href]),
    heading: document.querySelector("#hero-name img").alt,
    signature: document.querySelector(".about-signature").naturalWidth
  }));
  await offline.close();
  return JSON.stringify(outcome);
}
