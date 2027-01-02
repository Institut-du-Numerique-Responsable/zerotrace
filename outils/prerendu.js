// Écrit dans les pages les étapes du registre, lisibles sans JavaScript (moteurs, assistants IA, lecteurs).
// guide.js les remplace par la version à cocher, et les remet si une fiche ne charge pas. Usage : npm run prerendu, après chaque modification du registre.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { ASSISTANTS, LANGUES } from "../site/src/registre.js";

const TEXTES = Object.fromEntries(await Promise.all(LANGUES.map(async langue =>
  [langue, (await import(`../site/textes/${langue}.js`)).default])));
const SITE = new URL("../site/", import.meta.url);
const echapper = texte => texte.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const contenu = texte => echapper(texte).replaceAll("&quot;", '"');

function procedure(service, geste, langue) {
  const texte = TEXTES[langue];
  const date = new Date(geste.verifieLe).toLocaleDateString(langue, { dateStyle: "long", timeZone: "UTC" });
  return `          <article data-service="${service.id}">
            <h3>${contenu(service.nom + " · " + texte[geste.id])}</h3>
${geste.definitif ? `            <strong>${contenu(texte.avertissement)}</strong>\n` : ""}            <ol>
${geste.etapes[langue].map(etape => `              <li>${contenu(etape)}</li>`).join("\n")}
            </ol>
${geste.delaiEditeurJours ? `            <p class="delai">${contenu(texte.delai(geste.delaiEditeurJours))}</p>\n` : ""}            <p class="info">${contenu(texte[geste.verifieSur])} · <time datetime="${geste.verifieLe}">${date}</time> · <a href="${echapper(geste.source)}">${contenu(texte.source)}</a></p>
          </article>`;
}

export function prerendre(html, langue) {
  const zone = /(<div id="guide">)[^]*?(<\/div>\n\s*<a class="vers-bilan")/;
  if (!zone.test(html)) throw new Error("Zone du guide introuvable : " + langue);
  const articles = ASSISTANTS.flatMap(id => {
    const service = JSON.parse(readFileSync(new URL(`registre/services/${id}.json`, SITE), "utf8"));
    return service.gestes.map(geste => procedure(service, geste, langue));
  });
  return html.replace(zone, (_, debut, fin) => debut + "\n" + articles.join("\n") + "\n        " + fin);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const langue of LANGUES) {
    const page = new URL(`${langue}/index.html`, SITE);
    writeFileSync(page, prerendre(readFileSync(page, "utf8"), langue));
  }
}
