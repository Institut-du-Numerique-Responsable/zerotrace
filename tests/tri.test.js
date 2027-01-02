import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

// DOM réduit à ce que tri.js utilise.
class Element {
  textContent = ""; children = []; hidden = false; value = "";
  append(...noeuds) { this.children.push(...noeuds); }
  replaceChildren(...noeuds) { this.children = noeuds; }
  setAttribute() {}
  scrollIntoView() {}
}
const texte = noeud => typeof noeud === "string" ? noeud : noeud.textContent + noeud.children.map(texte).join(" ");

function ouvrir() {
  const noeuds = Object.fromEntries(["files", "list", "status", "clear"].map(id => [id, new Element()]));
  const contexte = vm.createContext({
    document: { getElementById: id => noeuds[id], createElement: () => new Element() },
    window: { addEventListener() {} }, TextDecoder, TextDecoderStream, atob,
  });
  vm.runInContext('const annuaire = [{nom:"Photos", email:"dpo@photos.example", domaines:["photos.example"]}];', contexte);
  vm.runInContext(fs.readFileSync(new URL("../site/fr/tri.js", import.meta.url), "utf8"), contexte);
  return noeuds;
}

const message = (expediteur, objet, corps = "Bonjour.") =>
  "From: " + expediteur + "\r\nSubject: " + objet + "\r\n\r\n" + corps + "\r\n";

test("un fichier .eml donne un domaine à vérifier", async () => {
  const page = ouvrir();
  page.files.files = [new File([message("Photos <bonjour@photos.example>", "Confirme ton adresse")], "a.eml")];
  await page.files.onchange();
  assert.match(page.status.textContent, /^1 message\(s\) lu\(s\), 0 sans indice reconnu · 1 domaine/);
  assert.match(texte(page.list), /photos\.example/);
});

test("une archive .mbox est lue message par message", async () => {
  const page = ouvrir();
  const archive = "From 123@xxx Mon Jan 01 10:00:00 +0000 2026\r\n" + message("a@photos.example", "Bienvenue", ">From ton équipe\r\nSubject: reset your password")
    + "\r\nFrom 124@xxx Mon Jan 01 11:00:00 +0000 2026\r\n" + message("Musique <b@musique.example>", "Password reset")
    + "\r\nFrom 125@xxx Mon Jan 01 12:00:00 +0000 2026\r\n" + message("c@lettre.example", "Newsletter de janvier");
  // Découper l'archive : un message peut chevaucher deux lectures.
  page.files.files = [new File([archive.slice(0, 70), archive.slice(70, 301), archive.slice(301)], "Tous les messages.mbox")];
  await page.files.onchange();
  assert.match(page.status.textContent, /^3 message\(s\) lu\(s\), 1 sans indice reconnu · 2 domaine/);
  const liste = texte(page.list);
  assert.match(liste, /photos\.example\s+Bienvenue, indice faible/);
  assert.match(liste, /musique\.example\s+Mot de passe/);
});

const trouver = (noeud, critere) => typeof noeud === "string" ? [] : [...(critere(noeud) ? [noeud] : []), ...noeud.children.flatMap(enfant => trouver(enfant, critere))];

test("un service connu de l'annuaire reçoit un brouillon adressé, les autres un texte à copier", async () => {
  const page = ouvrir();
  page.files.files = [
    new File([message("Photos <bonjour@lettres.photos.example>", "Confirme ton adresse")], "a.eml"),
    new File([message("x@fauxphotos.example", "Confirme ton adresse")], "b.eml"),
  ];
  await page.files.onchange();
  for (const choix of trouver(page.list, noeud => noeud.onchange)) { choix.selectedIndex = 2; choix.onchange(); }
  const accord = trouver(page.list, noeud => noeud.type === "checkbox")[0];
  accord.checked = true;
  accord.onchange();
  trouver(page.list, noeud => noeud.className === "primary")[0].onclick();
  const liens = trouver(page.list, noeud => noeud.href);
  assert.equal(liens.length, 1);
  assert.match(liens[0].href, /^mailto:dpo@photos\.example\?subject=.+&body=.+article%2017/);
  assert.doesNotMatch(texte(page.list), /\[mon adresse/);
  // Le texte convenu avec Unlock My Data (server/deletion-email.js), au nom du service quand il est connu.
  const [connu, inconnu] = trouver(page.list, noeud => noeud.textContent.includes("article 17.1")).map(noeud => noeud.textContent);
  for (const mot of ["mon compte Photos", "article 19", "article 12.3", "CNIL"]) assert.ok(connu.includes(mot), mot);
  assert.ok(inconnu.includes("mon compte fauxphotos.example"));
});

test("la page de tri ne propose que de vrais courriels : ni démonstration, ni mention d'essai", () => {
  const page = fs.readFileSync(new URL("../site/fr/tri.html", import.meta.url), "utf8");
  const guide = fs.readFileSync(new URL("../site/fr/index.html", import.meta.url), "utf8");
  assert.doesNotMatch(page, /fictif|ESSAI|id="demo"/);
  assert.match(page, /<label for="files"/);
  assert.doesNotMatch(guide.match(/<section id="comptes"[^]*?<\/section>/)[0], /essai|exemples/i);
});

test("section Vieux comptes : le tri est un bouton, les étapes manuelles sont sous leur titre, aucun cadre à l'arrivée", () => {
  const section = fs.readFileSync(new URL("../site/fr/index.html", import.meta.url), "utf8").match(/<section id="comptes"[^]*?<\/section>/)[0];
  assert.match(section, /<p class="actions"><a href="[^"]*tri\.html">/);
  assert.match(section, /<h3>Ou faire le tri à la main<\/h3>/);
  assert.equal(section.match(/<h3>/g).length, 1);
  assert.equal(section.match(/<h4>/g).length, 3);
  assert.match(fs.readFileSync(new URL("../site/guide.css", import.meta.url), "utf8"), /section:focus-visible \{ outline: none; \}/);
});

test("logo INR horizontal, au même format que ceux d'ISIT, dans les six langues", () => {
  assert.ok(fs.existsSync(new URL("../site/images/logo-inr.svg", import.meta.url)));
  assert.ok(!fs.existsSync(new URL("../site/images/logo-inr.webp", import.meta.url)));
  for (const langue of ["fr", "en", "de", "nl", "es", "it"])
    assert.match(fs.readFileSync(new URL("../site/" + langue + "/index.html", import.meta.url), "utf8"), /<img src="\.\.\/images\/logo-inr\.svg" alt="[^"]+" width="418" height="129">/, langue);
});

test("la barre d'avancement suit son libellé, au lieu d'être rejetée à droite", () => {
  const css = fs.readFileSync(new URL("../site/guide.css", import.meta.url), "utf8");
  assert.doesNotMatch(css, /\.suivi \{[^}]*space-between/);
  assert.match(css, /\.suivi \{[^}]*justify-content: flex-start/);
});

test("une boîte sans extension (Thunderbird « INBOX », Mail d'Apple « mbox ») est lue comme une archive", async () => {
  const page = ouvrir();
  const boite = nom => new File(["From - Mon Jan 01 10:00:00 2026\r\n" + message("a@photos.example", "Bienvenue")
    + "\r\nFrom - Mon Jan 01 11:00:00 2026\r\n" + message("b@musique.example", "Password reset")], nom);
  page.files.files = [boite("INBOX"), boite("mbox")];
  await page.files.onchange();
  assert.match(page.status.textContent, /^4 message\(s\) lu\(s\), 0 sans indice reconnu · 2 domaine/);
});

test("une archive .zip ou un fichier .pst n'est pas lu, et la page dit quoi faire", async () => {
  const page = ouvrir();
  page.files.files = [new File(["PK"], "takeout.zip"), new File(["!BDN"], "outlook.pst"), new File([message("a@photos.example", "Bienvenue")], "a.eml")];
  await page.files.onchange();
  assert.match(page.status.textContent, /^1 message\(s\) lu\(s\)/);
  assert.match(page.status.textContent, /2 fichier\(s\) non lu\(s\).*décompresse.*\.pst/);
});

test("la page de tri reprend les couleurs du guide et explique où trouver sa boîte", () => {
  const css = fs.readFileSync(new URL("../site/fr/tri.css", import.meta.url), "utf8");
  assert.doesNotMatch(css, /#00695c/i);
  assert.match(css, /#00668c/);
  const page = fs.readFileSync(new URL("../site/fr/tri.html", import.meta.url), "utf8");
  for (const nom of ["Gmail", "Thunderbird", "Mail d’Apple", "Outlook"]) assert.match(page, new RegExp("<summary>[^<]*" + nom));
  assert.doesNotMatch(page, /accept=/);
});

test("un fichier qui n'est pas un courriel (index .msf de Thunderbird, fichier vide) ne compte pas comme message lu", async () => {
  const page = ouvrir();
  page.files.files = [new File(["// <!-- <mdb:mork:z v=\"1.4\"/> -->"], "INBOX.msf"), new File([""], "vide"), new File([message("a@photos.example", "Bienvenue")], "a.eml")];
  await page.files.onchange();
  assert.match(page.status.textContent, /^1 message\(s\) lu\(s\), 0 sans indice reconnu · 1 domaine/);
});

test("référencement de la page de tri : titre, description, adresse canonique et aperçu de partage", () => {
  const page = fs.readFileSync(new URL("../site/fr/tri.html", import.meta.url), "utf8");
  const titre = page.match(/<title>([^<]+)<\/title>/)[1], description = page.match(/<meta name="description" content="([^"]+)">/)?.[1] ?? "";
  assert.match(titre, /comptes.*\| Zéro Trace$/);
  assert.ok(titre.length <= 60, titre);
  assert.ok(description.length >= 110 && description.length <= 160, String(description.length));
  const adresse = "https://digital-cleanup-day.fr/zero-trace/fr/tri.html";
  assert.ok(page.includes('<link rel="canonical" href="' + adresse + '">'));
  assert.ok(page.includes('<meta property="og:url" content="' + adresse + '">'));
  assert.ok(page.includes('<meta property="og:title" content="' + titre + '">'));
  assert.ok(page.includes('<meta property="og:description" content="' + description + '">'));
  assert.ok(page.includes('<meta name="referrer" content="no-referrer">'));
  assert.ok(fs.readFileSync(new URL("../site/sitemap.xml", import.meta.url), "utf8").includes(adresse));
});
