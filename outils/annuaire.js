// Écrit site/fr/annuaire.js : les contacts d'effacement d'Unlock My Data, pour le tri des comptes. Usage : npm run annuaire.
// Le site ne peut pas lire l'annuaire lui-même : unlock-my-data.com n'envoie pas d'en-têtes CORS.
import fs from "node:fs";
import { emailFor, loadDirectory } from "@unlock-my-data/sdk";

// Effacer ces comptes peut détruire des preuves : le tri ne leur propose aucun envoi.
const EXCLUS = "victims";
// Une adresse chez ces messageries ne dit rien du domaine du service.
const MESSAGERIES = ["gmail.com", "googlemail.com", "icloud.com", "gmx.fr", "laposte.net", "outlook.com", "hotmail.com", "yahoo.com", "proton.me", "protonmail.com"];

const hote = adresse => new URL(adresse).hostname.replace(/^www\./, "");

export function extraire({ services, groups }) {
  const exclus = groups.find(groupe => groupe.id === EXCLUS);
  // Un groupe renommé lèverait cette protection sans bruit.
  if (!exclus) throw new Error("Groupe Unlock My Data introuvable : " + EXCLUS);
  const fiches = services
    .filter(service => !exclus.serviceIds.includes(service.id) && emailFor(service, "delete"))
    .map(service => {
      const email = emailFor(service, "delete");
      const domaines = [email.split("@")[1].toLowerCase(), ...(service.exportUrl ? [hote(service.exportUrl)] : [])];
      return { nom: service.name, email, domaines: [...new Set(domaines)].filter(d => !MESSAGERIES.includes(d)) };
    });
  // Un domaine commun à deux services ne désigne aucun des deux : une lettre partirait chez le mauvais.
  const partages = fiches.flatMap(fiche => fiche.domaines).filter((d, rang, tous) => tous.indexOf(d) !== rang);
  return fiches
    .map(fiche => ({ ...fiche, domaines: fiche.domaines.filter(d => !partages.includes(d)) }))
    .filter(fiche => fiche.domaines.length);
}

if (import.meta.url === new URL(process.argv[1], "file:").href) {
  const fiches = extraire(await loadDirectory());
  const date = new Date().toISOString().slice(0, 10);
  const fichier = new URL("../site/fr/annuaire.js", import.meta.url);
  // --verifier : la copie publiée suit-elle encore Unlock My Data ? Lancé chaque mois par GitHub.
  if (process.argv.includes("--verifier")) {
    const publie = fs.readFileSync(fichier, "utf8").split("const annuaire = ")[1].trim().replace(/;$/, "");
    if (publie === JSON.stringify(fiches)) console.log("Contacts à jour : " + fiches.length + " services.");
    else {
      console.log("Les contacts d'Unlock My Data ont changé : lancer npm run annuaire, relire le diff, puis publier.");
      process.exitCode = 1;
    }
    process.exit();
  }
  fs.writeFileSync(fichier,
    "// Données : Unlock My Data (https://unlock-my-data.com), CC BY 4.0, relevées le " + date + ". Produit par outils/annuaire.js.\n"
    + "const annuaire = " + JSON.stringify(fiches) + ";\n");
  console.log(fiches.length + " services écrits dans site/fr/annuaire.js");
}
