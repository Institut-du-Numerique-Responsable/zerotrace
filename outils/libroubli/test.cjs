const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(__dirname+'/../../site/fr/courtiers/index.html','utf8');
class Element {
  value=''; children=[]; hidden=false;
  replaceChildren(...items){this.children=items;this.value=''}
  append(...items){this.children.push(...items)}
  get childNodes(){return this.children}
  cloneNode(){return new Element()}
  focus(){} scrollIntoView(){}
  checkValidity(){return this.value.includes('@')}
}
const nodes=Object.fromEntries([...html.matchAll(/id="(\w+)"/g)].map(m=>[m[1],new Element()]));
const db=new Map();
const ctx=vm.createContext({document:{getElementById:id=>nodes[id],createElement:()=>new Element()},window:{addEventListener(){}},Option:Element,localStorage:{getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)},confirm:()=>true,location:{}});
for(const f of ['registre','app']) vm.runInContext(fs.readFileSync(__dirname+'/../../site/fr/courtiers/'+f+'.js','utf8'),ctx);
const rows=vm.runInContext('registre',ctx);
assert.equal(rows.length,40);
for(const r of rows){
 nodes.choix.value=r.id; nodes.choix.onchange();
 nodes.nom.value='Alice Exemple';nodes.mail.value='alice@example.org';nodes.generer.onclick();
 assert(nodes.texte.value.includes(r.nom));assert.equal(nodes.ouvrir.hidden,r.methode!=='email');
 if(r.methode==='email'){nodes.ouvrir.onclick();assert(ctx.location.href.startsWith('mailto:'+r.email+'?'))}
 nodes.envoye.onclick();assert.equal(db.size,0);
}
nodes.garder.checked=true;nodes.garder.onchange();
const data=[...db.values()][0];assert.equal(Object.keys(JSON.parse(data)).length,40);assert(!data.includes('alice'));
nodes.effacer.onclick();assert.equal(db.size,0);
console.log('40 fiches OK, stockage et suppression OK (DOM simulé)');
