import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { ASSISTANTS, FAMILLES, LANGUES, gestesPerimes, validerService } from "../site/src/registre.js";

const DOSSIER = new URL("../site/registre/services/", import.meta.url);
const SERVICES = readdirSync(DOSSIER)
  .filter((nom) => nom.endsWith(".json"))
  .map((nom) => ({ fichier: nom, ...JSON.parse(readFileSync(new URL(nom, DOSSIER), "utf8")) }));

const geste = (champs = {}) => ({
  id: "conversations",
  lien: "https://exemple.test/reglages",
  etapes: Object.fromEntries(LANGUES.map(langue => [langue, ["Ouvrez les réglages."]])),
  definitif: true,
  source: "https://exemple.test/aide",
  verifieLe: "2026-12-20",
  verifieSur: "ecran",
  ...champs,
});
const service = (champs = {}) => ({
  id: "exemple", nom: "Exemple", editeur: "Exemple SA", famille: "assistant-ia", gestes: [geste()], ...champs,
});

test("le guide existe en six langues", () => {
  assert.deepEqual(LANGUES, ["fr", "en", "de", "nl", "es", "it"]);
});

test("les trois familles de services sont déclarées", () => {
  assert.deepEqual(FAMILLES, ["assistant-ia", "reseau-social", "courtier-en-donnees"]);
});

test("un service complet est valide", () => {
  assert.deepEqual(validerService(service()), []);
});

test("un service d'une famille inconnue est refusé", () => {
  assert.match(validerService(service({ famille: "jeu" })).join(" "), /famille/);
});

test("un geste sans source ou sans date de vérification est refusé", () => {
  assert.match(validerService(service({ gestes: [geste({ source: undefined })] })).join(" "), /source/);
  assert.match(validerService(service({ gestes: [geste({ verifieLe: "20/12/2026" })] })).join(" "), /verifieLe/);
});

test("un geste doit donner ses étapes dans chaque langue", () => {
  const erreurs = validerService(service({ gestes: [geste({ etapes: { fr: ["Ouvrez."] } })] }));
  assert.match(erreurs.join(" "), /etapes\.en/);
});

test("un lien ou une source hors https est refusé", () => {
  assert.match(validerService(service({ gestes: [geste({ lien: "http://exemple.test" })] })).join(" "), /lien/);
  assert.match(validerService(service({ gestes: [geste({ source: "javascript:alert(1)" })] })).join(" "), /source/);
});

test("un geste sans lien est admis quand le service n'offre pas d'adresse directe", () => {
  assert.deepEqual(validerService(service({ gestes: [geste({ lien: null })] })), []);
});

test("un geste dit s'il est définitif et comment il a été vérifié", () => {
  assert.match(validerService(service({ gestes: [geste({ definitif: undefined })] })).join(" "), /definitif/);
  assert.match(validerService(service({ gestes: [geste({ verifieSur: "rumeur" })] })).join(" "), /verifieSur/);
});

test("deux gestes d'un service ne portent pas le même identifiant", () => {
  assert.match(validerService(service({ gestes: [geste(), geste()] })).join(" "), /double/);
});

test("un geste vérifié depuis plus de six mois est signalé", () => {
  const services = [service({ gestes: [geste({ verifieLe: "2026-01-01" }), geste({ id: "memoire", verifieLe: "2026-12-01" })] })];
  assert.deepEqual(gestesPerimes(services, Date.UTC(2026, 11, 20)), [{ service: "exemple", geste: "conversations", verifieLe: "2026-01-01" }]);
  assert.deepEqual(gestesPerimes(services, Date.UTC(2026, 5, 1)), []);
});

test("chaque fichier du registre est valide et porte le nom de son identifiant", () => {
  assert.ok(SERVICES.length >= 3);
  for (const entree of SERVICES) {
    const { fichier, ...contenu } = entree;
    assert.deepEqual(validerService(contenu), [], fichier);
    assert.equal(fichier, `${contenu.id}.json`);
  }
});

test("le registre couvre ChatGPT, Claude et Mistral, conversations et mémoire", () => {
  for (const id of ASSISTANTS) {
    const trouve = SERVICES.find((s) => s.id === id);
    assert.ok(trouve, id);
    assert.equal(trouve.famille, "assistant-ia");
    assert.deepEqual(trouve.gestes.map((g) => g.id).slice(0, 2), ["conversations", "memoire"]);
  }
});

test("la date doit exister et ne pas dépasser le jour courant en UTC", () => {
  const maintenant = Date.UTC(2028, 1, 29, 23, 59);
  const erreurs = (verifieLe) => validerService(service({ gestes: [geste({ verifieLe })] }), maintenant);
  assert.deepEqual(erreurs("2028-02-29"), []);
  for (const date of ["2026-02-31", "2027-02-29", "2028-03-01", "2099-12-31"]) {
    assert.match(erreurs(date).join(" "), /verifieLe/);
  }
});

test("les étapes françaises tutoient la personne, comme les pages du guide", () => {
  for (const { fichier, gestes } of SERVICES) {
    for (const { id, etapes } of gestes) {
      for (const etape of etapes.fr) {
        assert.doesNotMatch(etape, /\b(vous|votre|vos|\p{L}+ez)\b/iu, `${fichier}, ${id}`);
      }
    }
  }
});
