import test from "node:test";
import assert from "node:assert/strict";
import { extraire } from "../outils/annuaire.js";

const contact = (value, purposes = ["delete"]) => ({ type: "email", value, purposes, comment: { fr: null, en: null } });
const service = (id, contacts, exportUrl = null) => ({ id, name: id.toUpperCase(), country: "fr", exportUrl, contacts });

test("l'annuaire garde les services joignables pour un effacement, avec leurs domaines", () => {
  const annuaire = extraire({
    services: [
      service("photos", [contact("dpo@photos.example")], "https://www.compte.photos-app.example/export"),
      service("export-seul", [contact("dpo@export.example", ["export"])]),
      service("aide", [contact("contact@aide.example")]),
      service("petit", [contact("petit.service@gmail.com")], "https://petit.example/donnees"),
      service("jumeau-a", [contact("dpo@groupe.example")]),
      service("jumeau-b", [contact("privacy@groupe.example")]),
    ],
    groups: [{ id: "victims", label: { fr: "", en: "" }, serviceIds: ["aide"] }],
  });
  assert.deepEqual(annuaire, [
    { nom: "PHOTOS", email: "dpo@photos.example", domaines: ["photos.example", "compte.photos-app.example"] },
    // Une messagerie grand public n'identifie pas le service.
    { nom: "PETIT", email: "petit.service@gmail.com", domaines: ["petit.example"] },
  ]);
});

test("un groupe « victims » absent arrête l'export", () => {
  assert.throws(() => extraire({ services: [], groups: [] }), /victims/);
});
