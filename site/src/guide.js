import { gestesPerimes, validerService } from "./registre.js";
import fr from "../textes/fr.js";
import en from "../textes/en.js";

const langue = document.documentElement.lang;
const texte = { fr, en }[langue];
const assistants = ["chatgpt", "claude", "mistral"];
const guide = document.querySelector("#guide");
const bilan = document.querySelector("#bilan");
const progression = document.querySelector("progress");
const coches = new Map();

function element(balise, contenu = "") {
  const noeud = document.createElement(balise);
  noeud.textContent = contenu;
  return noeud;
}

function lien(libelle, adresse) {
  const a = element("a", libelle);
  a.href = adresse;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  return a;
}

const imprimer = document.querySelector("#imprimer");
imprimer.addEventListener("click", () => window.print());

function actualiser(service) {
  const total = service.gestes.length;
  const nombre = service.gestes.filter(g => coches.has(service.id + "/" + g.id)).length;
  progression.max = total;
  progression.value = nombre;
  bilan.textContent = service.nom + " · " + texte.bilan(nombre, total);
  const liste = document.querySelector("#liste");
  liste.replaceChildren(...Array.from(coches.values(), nom => element("li", nom)));
  document.querySelector("#vide").hidden = coches.size > 0;
  liste.hidden = imprimer.hidden = coches.size === 0;
}

function procedure(service, geste, perime) {
  const article = element("article");
  const titre = element("h3", texte[geste.id]);
  titre.id = service.id + "-" + geste.id;
  article.setAttribute("aria-labelledby", titre.id);
  article.append(titre);
  if (geste.definitif) article.append(element("strong", texte.avertissement));
  if (perime) article.append(element("p", texte.ancien));
  const liste = element("ol");
  for (const etape of geste.etapes[langue]) liste.append(element("li", etape));
  article.append(liste);
  if (geste.lien) {
    const action = lien(texte.ouvrir + " " + service.nom, geste.lien);
    action.setAttribute("aria-label", action.textContent + " · " + texte[geste.id]);
    article.append(action);
  }
  const reference = element("p");
  reference.className = "info";
  const date = new Date(geste.verifieLe).toLocaleDateString(langue, { dateStyle: "long", timeZone: "UTC" });
  reference.append(texte[geste.verifieSur] + " · " + date + " · ", lien(texte.source, geste.source));
  const cle = service.id + "/" + geste.id;
  const caseACocher = element("input");
  caseACocher.type = "checkbox";
  caseACocher.checked = coches.has(cle);
  caseACocher.addEventListener("change", () => {
    if (caseACocher.checked) coches.set(cle, service.nom + " · " + texte[geste.id]);
    else coches.delete(cle);
    actualiser(service);
  });
  const label = element("label");
  const precision = element("span", " — " + texte[geste.id]);
  precision.className = "sr";
  label.append(caseACocher, texte.fait, precision);
  article.append(reference, label);
  return article;
}

function afficher(service) {
  const anciens = gestesPerimes([service], Date.now());
  guide.replaceChildren();
  for (const geste of service.gestes) {
    guide.append(procedure(service, geste, anciens.some(entree => entree.geste === geste.id)));
  }
  actualiser(service);
}

// Charger les trois fiches ensemble pour que le choix reste dans le navigateur.
async function charger(id) {
  const reponse = await fetch("../registre/services/" + id + ".json");
  if (!reponse.ok) throw new Error(id);
  const service = await reponse.json();
  if (service.id !== id || validerService(service).length) throw new Error(id);
  return service;
}

const fiches = await Promise.allSettled(assistants.map(charger));
const choix = document.querySelector("#choix");
for (const [index, fiche] of fiches.entries()) {
  const bouton = element("button", fiche.value?.nom ?? assistants[index]);
  bouton.type = "button";
  bouton.setAttribute("aria-controls", "guide");
  bouton.setAttribute("aria-pressed", "false");
  bouton.addEventListener("click", () => {
    for (const autre of choix.children) autre.setAttribute("aria-pressed", String(autre === bouton));
    progression.hidden = fiche.status === "rejected";
    if (fiche.status === "fulfilled") afficher(fiche.value);
    else {
      guide.replaceChildren();
      bilan.textContent = texte.erreur;
    }
  });
  choix.append(bouton);
}
choix.children[Math.max(0, fiches.findIndex(f => f.status === "fulfilled"))].click();
