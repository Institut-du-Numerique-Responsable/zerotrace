// Exécuter avec Playwright Core et axe-core dans l'environnement de test.
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const { pathToFileURL } = require("node:url");

async function tester(page, url, langue, largeur) {
  await page.setViewportSize({ width: largeur, height: 900 });
  await page.goto(url);
  await page.locator("#choix button").first().waitFor();
  await page.evaluate(() => document.fonts.ready);
  const menu = await page.locator("header").boundingBox();
  assert.ok(menu.height <= 190, `menu trop haut : ${menu.height} px`);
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
  // L'étape 1 se passe chez l'assistant : le lien qui l'ouvre vient avant.
  assert.equal(await page.locator("article > a + ol").count(), 2);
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
  // Passer du guide IA au bilan des deux parcours sans utiliser la souris.
  await page.locator("#guide input").first().focus();
  await touche("Space");
  await page.locator('header a[href="#comptes"]').focus();
  await touche("Enter");
  await focus("#comptes");
  await touche("Tab");
  if (langue === "fr") {
    await focus('#comptes a[href="https://digital-cleanup-day.fr/zero-trace/fr/tri.html"]');
    await touche("Tab");
  }
  await focus("#recherche");
  await touche("Space");
  assert.equal(await page.locator("#liste li").count(), 2);
  assert.equal(await page.locator("#comptes progress").getAttribute("value"), "1");
  await touche("Tab");
  await focus("#abonnements");
  await touche("Tab");
  await focus("#decision");
  await touche("Tab");
  await focus("#comptes .vers-bilan");
  await touche("Enter");
  await focus("#resume");
  await touche("Tab");
  await focus("#imprimer");
  await touche("Tab");
  await focus("#effacer");
  await touche("Enter");
  await focus("#annuler");
  await touche("Escape");
  await focus("#effacer");
  assert.equal(await page.locator("#liste li").count(), 2);
  await touche("Enter");
  await touche("Tab");
  await focus("#confirmer");
  await touche("Enter");
  await focus("#resume");
  assert.equal(await page.locator("#liste li").count(), 0);
  assert.equal(await page.locator("input:checked").count(), 0);
  assert.ok(await page.locator("#imprimer").isHidden());
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));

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
  const { LANGUES } = await import("../site/src/registre.js");
  const browser = await chromium.launch({channel: "chrome"});
  try {
    const accueil = await browser.newPage({ viewport: { width: 320, height: 900 } });
    await accueil.goto("http://127.0.0.1:8000/");
    for (const langue of LANGUES) {
      await accueil.keyboard.press("Tab");
      assert.equal(await accueil.locator(":focus").getAttribute("hreflang"), langue);
    }
    assert.ok(await accueil.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await accueil.keyboard.press("Enter");
    await accueil.waitForURL("http://127.0.0.1:8000/" + LANGUES.at(-1) + "/");
    await accueil.close();

    for (const langue of LANGUES) {
      for (const largeur of [320, 1280]) {
        const page = await browser.newPage();
        await tester(page, "http://127.0.0.1:8000/" + langue + "/", langue, largeur);
        await page.close();
      }
      // Le fichier autonome ne contient que le français et l'anglais.
      if (!["fr", "en"].includes(langue)) continue;
      const page = await browser.newPage();
      await tester(page, pathToFileURL("zero-trace.html").href + "?lang=" + langue, langue, 768);
      await page.close();
    }
  } finally {
    await browser.close();
  }
})().catch(err => { console.error(err); process.exitCode = 1; });
