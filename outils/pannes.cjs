// Les étapes restent lisibles quand les fiches ne chargent pas ou quand l'horloge du visiteur retarde.
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");

const etapes = page => page.locator("#guide h3").count();

(async () => {
  const { LANGUES } = await import("../site/src/registre.js");
  const browser = await chromium.launch({channel: "chrome"});
  const ouvrir = async (langue, preparer) => {
    const page = await browser.newPage();
    await preparer(page);
    await page.goto("http://127.0.0.1:8000/" + langue + "/");
    await page.locator("#choix button").nth(2).waitFor();
    return page;
  };
  try {
    for (const langue of LANGUES) {
      const retard = await ouvrir(langue, page => page.clock.setFixedTime(new Date("2026-12-01T12:00:00Z")));
      assert.equal(await etapes(retard), 2, "horloge en retard");
      assert.equal(await retard.locator("#guide input").count(), 2, "horloge en retard : cases");

      const coupure = await ouvrir(langue, page => page.route("**/services/*.json", route => route.abort()));
      for (const [rang, nom] of ["ChatGPT", "Claude", "Mistral"].entries()) {
        const bouton = coupure.locator("#choix button").nth(rang);
        await bouton.click();
        assert.match(await bouton.textContent(), new RegExp(nom));
        const titres = await coupure.locator("#guide h3").allTextContents();
        assert.equal(titres.length, 2, nom);
        assert.ok(titres.every(titre => titre.includes(nom)), nom);
        assert.ok(await coupure.locator("#guide li").count() > 2, nom);
      }

      const absente = await ouvrir(langue, page => page.route("**/claude.json", route => route.fulfill({status: 404})));
      assert.equal(await absente.locator("#guide input").count(), 2, "ChatGPT garde ses cases");
      await absente.locator("#choix button").nth(1).click();
      assert.equal(await etapes(absente), 2, "Claude garde ses étapes");
      assert.ok(await absente.locator("#parcours progress").isHidden());
      await absente.locator("#choix button").nth(2).click();
      assert.equal(await absente.locator("#guide input").count(), 2, "Mistral garde ses cases");
      console.log(langue, "pannes OK");
    }
  } finally {
    await browser.close();
  }
})().catch(err => { console.error(err); process.exitCode = 1; });
