// Liste les gestes du registre dont la vérification date de plus de six mois.
// Usage : npm run fraicheur
import { readFileSync, readdirSync } from "node:fs";
import { gestesPerimes } from "../site/src/registre.js";

const dossier = new URL("../site/registre/services/", import.meta.url);
const services = readdirSync(dossier)
  .filter((nom) => nom.endsWith(".json"))
  .map((nom) => JSON.parse(readFileSync(new URL(nom, dossier), "utf8")));

const perimes = gestesPerimes(services, Date.now());
if (perimes.length === 0) {
  console.log(`Registre à jour : ${services.length} services, aucun geste à revérifier.`);
} else {
  for (const { service, geste, verifieLe } of perimes) console.log(`${service} / ${geste} : vérifié le ${verifieLe}`);
  process.exitCode = 1;
}
