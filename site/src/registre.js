// Règles du registre des services : chaque fiche décrit un service et les
// gestes de nettoyage qu'il offre. Fonctions pures, sans accès au réseau.

export const LANGUES = ["fr", "en", "de", "nl", "es", "it"];
// Assistants affichés par le guide, dans cet ordre. Chacun a sa fiche dans registre/services.
export const ASSISTANTS = ["chatgpt", "claude", "mistral"];
export const FAMILLES = ["assistant-ia", "reseau-social", "courtier-en-donnees"];

// « ecran » : libellés lus sur un compte réel. « documentation » : lus dans
// l'aide de l'éditeur, à confirmer à l'écran.
const VERIFICATIONS = ["ecran", "documentation"];

const JOUR = 86_400_000;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

function estHttps(adresse) {
  try {
    return new URL(adresse).protocol === "https:";
  } catch {
    return false;
  }
}

const texte = (valeur) => typeof valeur === "string" && valeur.trim().length > 0;

function validerGeste(geste, prefixe, aujourdHui) {
  const erreurs = [];
  if (!texte(geste.id)) erreurs.push(`${prefixe}.id manquant`);
  // Un lien nul est admis : certains services n'ont pas d'adresse directe.
  if (geste.lien !== null && !estHttps(geste.lien)) erreurs.push(`${prefixe}.lien doit être une adresse https ou null`);
  for (const langue of LANGUES) {
    const etapes = geste.etapes?.[langue];
    if (!Array.isArray(etapes) || etapes.length === 0 || !etapes.every(texte)) {
      erreurs.push(`${prefixe}.etapes.${langue} manquant`);
    }
  }
  if (typeof geste.definitif !== "boolean") erreurs.push(`${prefixe}.definitif doit valoir true ou false`);
  if (!estHttps(geste.source)) erreurs.push(`${prefixe}.source doit être une adresse https`);
  // Date.parse transforme le 31 février en mars. Vérifier aussi la date obtenue.
  const date = geste.verifieLe;
  const instant = Date.parse(date);
  if (typeof date !== "string" || !DATE.test(date) || !Number.isFinite(instant)
      || new Date(instant).toISOString().slice(0, 10) !== date) {
    erreurs.push(`${prefixe}.verifieLe doit être une date valide au format AAAA-MM-JJ`);
  } else if (date > aujourdHui) {
    erreurs.push(`${prefixe}.verifieLe est dans le futur`);
  }
  if (!VERIFICATIONS.includes(geste.verifieSur)) erreurs.push(`${prefixe}.verifieSur doit valoir ${VERIFICATIONS.join(" ou ")}`);
  return erreurs;
}

// Rend la liste des défauts d'une fiche ; vide si la fiche est valide.
export function validerService(service, maintenant = Date.now()) {
  const aujourdHui = new Date(maintenant).toISOString().slice(0, 10);
  const erreurs = [];
  for (const champ of ["id", "nom", "editeur"]) {
    if (!texte(service[champ])) erreurs.push(`${champ} manquant`);
  }
  if (!FAMILLES.includes(service.famille)) erreurs.push(`famille inconnue : ${service.famille}`);
  if (!Array.isArray(service.gestes) || service.gestes.length === 0) return [...erreurs, "gestes manquants"];
  const vus = new Set();
  service.gestes.forEach((geste, rang) => {
    erreurs.push(...validerGeste(geste, `gestes[${rang}]`, aujourdHui));
    if (vus.has(geste.id)) erreurs.push(`geste en double : ${geste.id}`);
    vus.add(geste.id);
  });
  return erreurs;
}

// Les gestes dont la vérification date de plus de joursMax : les interfaces de
// ces services changent souvent, une marche à suivre ancienne induit en erreur.
export function gestesPerimes(services, maintenant, joursMax = 183) {
  const perimes = [];
  for (const service of services) {
    for (const geste of service.gestes) {
      if (maintenant - Date.parse(geste.verifieLe) > joursMax * JOUR) {
        perimes.push({ service: service.id, geste: geste.id, verifieLe: geste.verifieLe });
      }
    }
  }
  return perimes;
}
