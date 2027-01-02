import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ASSISTANTS, LANGUES } from "../site/src/registre.js";
import { prerendre } from "../outils/prerendu.js";

for (const langue of LANGUES) {
  const html = readFileSync(new URL(`../site/${langue}/index.html`, import.meta.url), "utf8");

  test(`${langue} : les étapes de chaque service se lisent sans JavaScript`, () => {
    for (const id of ASSISTANTS) {
      const service = JSON.parse(readFileSync(new URL(`../site/registre/services/${id}.json`, import.meta.url), "utf8"));
      for (const geste of service.gestes) {
        assert.ok(html.includes(`href="${geste.source}"`), `${id}/${geste.id} : source`);
        assert.ok(html.includes(`<time datetime="${geste.verifieLe}">`), `${id}/${geste.id} : date`);
        // Le délai annoncé par l'éditeur : supprimer dans l'interface n'efface pas aussitôt ses serveurs.
        if (geste.delaiEditeurJours) assert.match(html, new RegExp(`data-service="${id}">[^]*?<p class="delai">[^<]*${geste.delaiEditeurJours}`), `${id}/${geste.id} : délai`);
        for (const etape of geste.etapes[langue]) {
          const texte = etape.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
          assert.ok(html.includes(`<li>${texte}</li>`), etape);
        }
      }
    }
  });

  test(`${langue} : la page est à jour (sinon, lancer npm run prerendu)`, () => {
    assert.equal(prerendre(html, langue), html);
  });
}
