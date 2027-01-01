import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ASSISTANTS } from "../site/src/registre.js";
import fr from "../site/textes/fr.js";
import en from "../site/textes/en.js";

test("chaque geste du guide a un titre et une indication de source dans les deux langues", () => {
  for (const id of ASSISTANTS) {
    const fichier = new URL(`../site/registre/services/${id}.json`, import.meta.url);
    const service = JSON.parse(readFileSync(fichier, "utf8"));
    for (const geste of service.gestes) {
      for (const texte of [fr, en]) {
        assert.ok(texte[geste.id]?.trim(), geste.id);
        assert.ok(texte[geste.verifieSur]?.trim(), geste.verifieSur);
      }
    }
  }
});
