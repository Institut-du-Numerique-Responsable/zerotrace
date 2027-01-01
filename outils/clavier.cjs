// Exécuter avec Playwright Core et axe-core dans l'environnement de test.
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const { pathToFileURL } = require("node:url");

async function tester(page, url, langue, largeur) {
  await page.setViewportSize({ width: largeur, height: 900 });
  await page.goto(url);
  await page.locator("#choix button").first().waitFor();
  await page.evaluate(() => document.fonts.ready);
  const touche = (t) => page.keyboard.press(t);
  const focus = async (selecteur) => assert.equal(
    await page.evaluate(s => document.activeElement.matches(s), selecteur), true, selecteur
  );
  assert.equal(await page.locator("html").getAttribute("lang"), langue);
  assert.equal(await page.locator("img").count(), 6);
  assert.ok(await page.evaluate(() => [...document.images].every(i => i.naturalWidth > 0)));
  await touche("Tab");
  await focus(".skip");
  await touche("Enter");
  await focus("#parcours");
  await touche("Tab");
  await focus("#choix button:first-child");
  await touche("Tab");
  await touche("Space");
  await focus("#choix button:nth-child(2)[aria-pressed=true]");
  await touche("Shift+Tab");
  await touche("Enter");
  await focus("#choix button:first-child[aria-pressed=true]");
  for (let i = 0; i < 5; i++) await touche("Tab");
  await focus("article:first-child input");
  await touche("Space");
  assert.equal(await page.locator("#liste li").count(), 1);
  await touche("Shift+Tab");
  await focus("article:first-child .info a");
  await touche("Tab");
  await touche("Space");
  assert.equal(await page.locator("#liste li").count(), 0);
  for (const button of await page.locator("#choix button").all()) {
    await button.focus();
    await touche("Enter");
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  await page.addScriptTag({path: require.resolve("axe-core/axe.min.js")});
  const result = await page.evaluate(async () => {
    const runOnly = {type: "tag", values: ["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]};
    const {violations} = await window.axe.run(document, {runOnly});
    return violations.map(v => [v.id, v.nodes.map(n => n.target)]);
  });
  assert.deepEqual(result, []);
  console.log(langue, largeur, url, "OK");
}

(async () => {
  const browser = await chromium.launch({channel: "chrome"});
  try {
    for (const langue of ["fr", "en"]) {
      for (const largeur of [320, 1280]) {
        const page = await browser.newPage();
        await tester(page, "http://127.0.0.1:8000/" + langue + "/", langue, largeur);
        await page.close();
      }
      const page = await browser.newPage();
      await tester(page, pathToFileURL("zero-trace.html").href + "?lang=" + langue, langue, 768);
      await page.close();
    }
  } finally {
    await browser.close();
  }
})().catch(err => { console.error(err); process.exitCode = 1; });
