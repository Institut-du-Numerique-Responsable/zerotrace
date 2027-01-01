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
const db=new Map();
const ctx=vm.createContext({document:{getElementById:id=>nodes[id],createElement:()=>new Element()},window:{addEventListener(){}},Option:Element,localStorage:{getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)},confirm:()=>true,location:{}});
for(const f of ['registre','app']) vm.runInContext(fs.readFileSync(__dirname+'/../../site/fr/courtiers/'+f+'.js','utf8'),ctx);
const rows=vm.runInContext('registre',ctx), emails=rows.filter(r=>r.methode==='email');
assert.equal(rows.length,40);
const remplir=()=>{nodes.nom.value='Alice Exemple';nodes.mail.value='alice@example.org'};
const cible=id=>{for(const c of ['toutes','une','autre','retard'])nodes[c].checked=c===id;nodes[id].onchange()};
remplir();cible('une');
for(const r of rows){
 nodes.choix.value=r.id;nodes.choix.onchange();nodes.generer.onclick();
 assert(nodes.texte.value.includes('Alice Exemple'));assert.equal(nodes.ouvrir.hidden,r.methode!=='email');
 if(r.methode==='email'){nodes.ouvrir.onclick();assert(ctx.location.href.startsWith('mailto:'+r.email+'?'))}
}
cible('toutes');nodes.generer.onclick();nodes.ouvrir.onclick();
assert(ctx.location.href.startsWith('mailto:?bcc='+emails.map(r=>r.email).join(',')+'&'));
assert.equal(nodes.liens.children.length,rows.length-emails.length);
nodes.envoye.onclick();assert.equal(db.size,0);
nodes.garder.checked=true;nodes.garder.onchange();
const data=[...db.values()][0];assert.equal(Object.keys(JSON.parse(data)).length,emails.length);assert(!data.includes('alice'));
nodes.effacer.onclick();assert.equal(db.size,0);
console.log('40 fiches, envoi groupé, stockage et suppression OK (DOM simulé)');
