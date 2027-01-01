// Les captures utilisent uniquement le site local et des coches de démonstration.
const { chromium } = require("playwright-core");
const { mkdirSync } = require("node:fs");
const assert = require("node:assert/strict");

(async () => {
  const dossier = "captures";
  mkdirSync(dossier, { recursive: true });
  const navigateur = await chromium.launch({channel: "chrome"});
  try {
    const page = await navigateur.newPage({viewport: {width: 860, height: 1000}, locale: "fr-FR"});
    await page.goto("http://127.0.0.1:8000/fr/");
    await page.locator("#choix button").first().waitFor();
    await page.evaluate(() => document.fonts.ready);
    async function capturer(nom, selecteur, fin) {
      await page.evaluate(() => window.scrollTo(0, 0));
      const debut = await page.locator(selecteur).boundingBox();
      const dernier = fin ? await page.locator(fin).boundingBox() : debut;
      const clip = {x: debut.x - 12, y: debut.y - 12, width: debut.width + 24,
        height: dernier.y + dernier.height - debut.y + 24};
      await page.screenshot({fullPage: true, clip, path: dossier + "/" + nom + ".png"});
    }
    await page.getByRole("button", {name: "Claude", exact: true}).focus();
    await page.keyboard.press("Space");
    await capturer("assistants", "#parcours", "#parcours .suivi");
    await page.locator("#guide input").first().check();
    await page.locator("#recherche").check();
    await page.mouse.move(0,0);
    await capturer("comptes", "#comptes", "#comptes li:first-child");
    assert.equal(await page.locator("#liste li").count(), 2);
    await capturer("bilan", "#resume");

    await page.goto("http://127.0.0.1:8000/fr/courtiers/");
    await page.locator("#q").fill("Criteo");
    await page.locator("#choix").selectOption("criteo");
    await page.mouse.move(0, 0);
    await capturer("courtiers", "main section:first-of-type");
    await page.locator("#nom").fill("Camille Exemple");
    await page.locator("#mail").fill("camille@example.org");
    await page.locator("#generer").click();
    await page.locator("#texte").blur();
    await capturer("lettre", "#lettre");
  } finally {
    await navigateur.close();
  }
})().catch(err => { console.error(err); process.exitCode = 1; });
