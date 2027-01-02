const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(__dirname+'/../../site/fr/courtiers/index.html','utf8');
class Element {
  value=''; children=[]; hidden=false; checked=false;
  replaceChildren(...items){this.children=items;this.value=''}
  append(...items){this.children.push(...items)}
  focus(){} scrollIntoView(){}
  checkValidity(){return !this.value||this.value.includes('@')}
}
const nodes=Object.fromEntries([...html.matchAll(/id="(\w+)"/g)].map(m=>[m[1],new Element()]));
const db=new Map();let colle='',refus=false;
// La copie de la lettre est asynchrone : laisser la file avancer avant de lire la page.
const ouvrir=async()=>{nodes.ouvrir.onclick();await new Promise(setImmediate)};
(async()=>{
const ctx=vm.createContext({document:{getElementById:id=>nodes[id],createElement:()=>new Element()},window:{addEventListener(){}},Option:Element,localStorage:{getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)},confirm:()=>true,setTimeout:f=>f(),crypto:globalThis.crypto,navigator:{clipboard:{writeText:async t=>{if(refus)throw new Error('refus');colle=t}}}});
for(const f of ['registre','app']) vm.runInContext(fs.readFileSync(__dirname+'/../../site/fr/courtiers/'+f+'.js','utf8'),ctx);
const rows=vm.runInContext('registre',ctx), emails=rows.filter(r=>r.methode==='email');
assert.equal(rows.length,40);
const remplir=()=>{nodes.nom.value='Alice Exemple';nodes.connue.value='alice@example.org'};
const cible=id=>{for(const c of ['toutes','une','autre','retard'])nodes[c].checked=c===id;nodes[id].onchange()};
const suivi=()=>JSON.parse([...db.values()][0]??'{}');
nodes.garder.checked=true;nodes.garder.onchange();
// Une lettre par entreprise, adressée en direct, dans sa langue, avec sa référence.
remplir();cible('une');
for(const r of rows){
 nodes.choix.value=r.id;nodes.choix.onchange();nodes.generer.onclick();
 const lettre=nodes.texte.value,ref=lettre.match(/(?:Référence|Reference) ?: ([0-9a-f]{8})/)?.[1];
 assert(ref,r.id);assert(lettre.includes('Alice Exemple')&&lettre.includes('alice@example.org'));
 assert.equal(lettre.startsWith('Bonjour'),['FR','BE','CH','LU'].includes(r.pays),r.id);
 assert.equal(lettre.includes('Article 3(2)'),['US','GB','AE','SG','IL'].includes(r.pays),r.id);
 if(r.methode==='email'){assert(nodes.ouvrir.href.startsWith('mailto:'+r.email+'?subject='),r.id);assert(nodes.ouvrir.href.includes(ref));assert(nodes.ouvrir.href.length<=1800)}
 else assert.equal(nodes.ouvrir.href,r.formulaire_url);
}
// La file : chaque ouverture note la demande et passe à l'entreprise suivante ; on peut en passer une.
cible('toutes');nodes.generer.onclick();
assert(nodes.dest.textContent.includes(rows[0].nom+' (1 sur 40)'));
assert.notEqual(rows[0].methode,'email');await ouvrir();
assert(colle.includes('Alice Exemple'),'la lettre du formulaire est copiée');
assert.deepEqual(Object.keys(suivi()),[rows[0].id]);assert(nodes.dest.textContent.includes(rows[1].nom+' (2 sur 40)'));
nodes.passer.onclick();assert.equal(Object.keys(suivi()).length,1);assert(nodes.dest.textContent.includes('(3 sur 40)'));
const ref=suivi()[rows[0].id].ref;assert.match(ref,/^[0-9a-f]{8}$/);assert(!JSON.stringify(suivi()).toLowerCase().includes('alice'));
// Reprendre plus tard : seules les entreprises pas encore contactées reviennent.
nodes.generer.onclick();assert(nodes.dest.textContent.includes(rows[1].nom+' (1 sur 39)'));
for(let i=0;i<39;i++)await ouvrir();
assert.equal(Object.keys(suivi()).length,40);assert.equal(nodes.ouvrir.hidden,true);
nodes.generer.onclick();assert(nodes.erreur.textContent.includes('déjà écrit'));
nodes.effacer.onclick();assert.equal(db.size,0);
// Copie refusée par le navigateur : la demande est notée, la lettre reste affichée pour une copie à la main.
nodes.garder.checked=true;remplir();cible('toutes');nodes.generer.onclick();refus=true;const avant=nodes.texte.value;await ouvrir();refus=false;
assert.equal(nodes.texte.value,avant);assert.equal(nodes.ouvrir.hidden,true);assert.deepEqual(Object.keys(suivi()),[rows[0].id]);
nodes.passer.onclick();assert(nodes.dest.textContent.includes('(2 sur 40)'));assert.equal(nodes.ouvrir.hidden,false);
nodes.effacer.onclick();assert.equal(db.size,0);
// Une entreprise a confirmé détenir les données : sans effacement noté après un mois, elle est relancée avec la même référence.
db.set('zerotrace.libroubli.v1',JSON.stringify({altares:{date:Date.now()-40*864e5,etat:'oui',ref:'0a1b2c3d'},kompass:{date:Date.now()-40*864e5,etat:'efface'}}));
nodes.garder.checked=true;nodes.garder.onchange();
assert.equal(nodes.relance.hidden,false);assert(nodes.combien.textContent.includes('(1)'));
remplir();cible('retard');nodes.generer.onclick();
assert(nodes.dest.textContent.includes('dpo@altares.com'));assert(nodes.texte.value.includes('confirmation de l’effacement'));assert(nodes.texte.value.includes('0a1b2c3d'));
await ouvrir();assert(suivi().altares.relance);assert.equal(suivi().altares.ref,'0a1b2c3d');
nodes.effacer.onclick();assert.equal(db.size,0);
console.log('40 fiches, lettres par entreprise, file d’envoi, relance, stockage et suppression OK (DOM simulé)');
})();
