import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ASSISTANTS, LANGUES } from "../site/src/registre.js";

const textes = await Promise.all(LANGUES.map(async langue => (await import(`../site/textes/${langue}.js`)).default));

test("chaque geste du guide a un titre et une indication de source dans chaque langue", () => {
  for (const id of ASSISTANTS) {
    const fichier = new URL(`../site/registre/services/${id}.json`, import.meta.url);
    const service = JSON.parse(readFileSync(fichier, "utf8"));
    for (const geste of service.gestes) {
      for (const texte of textes) {
        assert.ok(texte[geste.id]?.trim(), geste.id);
        assert.ok(texte[geste.verifieSur]?.trim(), geste.verifieSur);
      }
    }
  }
});
