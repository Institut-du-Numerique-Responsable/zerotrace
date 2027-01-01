const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");

(async () => {
  const navigateur = await chromium.launch({channel: "chrome"});
  try {
    for (const width of [320, 1280]) {
      const page = await navigateur.newPage({viewport: {width, height: 900}});
      const erreurs = [];
      page.on("response", r => { if (!r.ok()) erreurs.push(r.url()); });
      await page.goto("http://127.0.0.1:8001/");
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all([...document.images].map(i => {i.loading = "eager"; return i.decode();}));
      });
      assert.deepEqual(erreurs, []);
      assert.equal(await page.locator("h1").count(), 1);
      assert.equal(await page.locator("figure img[alt]:not([alt=''])").count(), 3);
      await page.screenshot({path: "captures/projet-" + width + ".png", fullPage:true});
      await page.keyboard.press("Tab");
      assert.equal(await page.locator(":focus").getAttribute("href"), "#contenu");
      await page.keyboard.press("Enter");
      await page.keyboard.press("Tab");
      assert.equal(await page.locator(":focus").getAttribute("download"), "");
      const telechargement = page.waitForEvent("download");
      await page.keyboard.press("Enter");
      const fichier = await telechargement;
      assert.equal(fichier.suggestedFilename(), "zero-trace.html");
      assert.equal(await fichier.failure(), null);
      for (const question of await page.locator("summary").all()) {
        await question.focus();
        await page.keyboard.press("Enter");
      }
      assert.equal(await page.locator("details[open]").count(), 4);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await page.addScriptTag({path: require.resolve("axe-core/axe.min.js")});
      const erreursAxe = await page.evaluate(async () => {
        const runOnly = {type: "tag", values: ["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]};
        return (await window.axe.run(document, {runOnly})).violations.map(v => v.id);
      });
      assert.deepEqual(erreursAxe, []);
      console.log("Présentation", width, "OK");
      await page.close();
    }
  } finally {
    await navigateur.close();
  }
})().catch(err => { console.error(err); process.exitCode = 1; });
