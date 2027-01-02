
const byId=id=>document.getElementById(id);
const files=byId('files'), list=byId('list'), info=byId('status'), clearBtn=byId('clear');
let revision=0;
function reset(){
  revision++;
  files.value='';
  info.textContent='';
  list.replaceChildren();
  clearBtn.hidden=true;
}
clearBtn.onclick=reset;
window.addEventListener('pagehide',reset);
function add(parent,tag,text){
  const node=document.createElement(tag);
  node.textContent=text;
  parent.append(node);
  return node;
}
function decode(subject){
  return subject.replace(/=\?([^?]+)\?([bq])\?([^?]*)\?=/gi,(match,charset,type,data)=>{
    try{
      const raw=type.toLowerCase()==='b'?atob(data):data.replace(/_/g,' ').replace(/=([\da-f]{2})/gi,(_,hex)=>String.fromCharCode(parseInt(hex,16)));
      return new TextDecoder(charset).decode(Uint8Array.from(raw,c=>c.charCodeAt(0)));
    }catch{return '';}
  });
}
function detect(raw){
  const headers=raw.split(/\r?\n\r?\n/,1)[0].replace(/\r?\n[ \t]+/g,' ');
  const from=headers.match(/^from:[ \t]*(.+)$/im)?.[1]||'';
  const domain=from.match(/@([a-z0-9.-]+\.[a-z]{2,})>?\s*$/i)?.[1].toLowerCase();
  const subject=decode(headers.match(/^subject:[ \t]*(.*)$/im)?.[1]||'').normalize('NFD').replace(/\p{M}/gu,'');
  if(!domain || /newsletter|lettre d.information|offre speciale/i.test(subject))return;
  if(/mot de passe|password reset|reset your password/i.test(subject))return [domain,'Mot de passe'];
  if(/creation de compte|compte cree|confirme[rz]?.{0,20}(adresse|compte|inscription)|verify your email|activate your account/i.test(subject))return [domain,'Inscription probable'];
  if(/bienvenue|welcome/i.test(subject))return [domain,'Bienvenue, indice faible'];
}
// Une archive mbox réunit toute une boîte : lire au fil de l'eau et ne garder que les en-têtes.
// Elle commence par « From » suivi d'une espace, quel que soit son nom : Thunderbird et Mail d'Apple ne lui donnent pas d'extension.
async function* entetes(file){
  if(await file.slice(0,5).text()!=='From '){
    const debut=await file.slice(0,65536).text();
    // Sans en-tête « From: », ce n'est pas un courriel : ne pas le compter.
    if(/^from:/im.test(debut))yield debut;
    return;
  }
  const reader=file.stream().pipeThrough(new TextDecoderStream()).getReader();
  let reste='', bloc;
  for(;;){
    const {done,value}=await reader.read();
    if(done)return;
    const lignes=(reste+value).split('\n');
    reste=lignes.pop();
    for(const ligne of lignes){
      // « From » suivi d'une espace ouvre un message ; dans un corps, mbox l'écrit « >From ».
      if(ligne.startsWith('From '))bloc=[];
      else if(bloc && ligne.trim())bloc.push(ligne);
      else if(bloc){yield bloc.join('\n');bloc=null;}
    }
  }
}
files.onchange=async()=>{
  const choisis=Array.from(files.files), selected=choisis.filter(file=>!/\.(zip|pst)$/i.test(file.name));
  reset();
  const current=revision, hits=[];
  let lus=0;
  clearBtn.hidden=false;
  info.textContent='Recherche en cours…';
  for(const file of selected){
    try{
      for await(const raw of entetes(file)){
        if(current!==revision)return;
        lus++;
        const hit=detect(raw);
        if(hit)hits.push(hit);
      }
    }catch{continue;}
  }
  if(current!==revision)return;
  show(hits,lus);
  if(selected.length<choisis.length)info.textContent+=' '+(choisis.length-selected.length)+' fichier(s) non lu(s) : décompresse une archive .zip avant de choisir son contenu ; le format .pst d’Outlook n’est pas lu.';
};
// Même texte que server/deletion-email.js, convenu avec Unlock My Data. Ici la personne écrit elle-même : son adresse est celle qui envoie.
const lettre=service=>'Madame, Monsieur,\n\nEn application de l’article 17.1 du RGPD, je vous prie de supprimer mon compte '+service+' et les données personnelles associées à l’adresse e-mail de ce compte. Je n’utilise plus ce service.\n\nMerci de transmettre cette demande aux organismes à qui vous avez communiqué mes données (article 19 du RGPD).\n\nJe vous remercie de me confirmer la suppression au plus tard un mois après la réception de ce message (article 12.3 du RGPD). Sans réponse de votre part, je pourrai saisir la CNIL.\n\nCordialement';
function show(hits,total){
  const groups=new Map();
  for(const [domain,reason] of hits){
    if(!groups.has(domain))groups.set(domain,new Set());
    groups.get(domain).add(reason);
  }
  clearBtn.hidden=false;
  info.textContent=total+' message(s) lu(s), '+(total-hits.length)+' sans indice reconnu'+' · '+groups.size+' domaine(s) à vérifier.';
  if(!groups.size)return;
  add(list,'p','Un expéditeur peut être trompeur ou commun à plusieurs services. Vérifie chaque compte depuis tes favoris. Ces indices ne prouvent ni son existence ni son inactivité.');
  const choices=new Map(), review=document.createElement('div');
  for(const [domain,reasons] of groups){
    const row=add(list,'article','');
    add(row,'h3',domain);
    add(row,'small',[...reasons].join(' · '));
    const select=add(row,'select','');
    select.setAttribute('aria-label','Décision pour '+domain);
    for(const label of ['À vérifier','Garder','Demander la fermeture'])add(select,'option',label);
    select.onchange=()=>{
      choices.set(domain,select.selectedIndex);
      review.replaceChildren();
      const names=[...choices].filter(([,n])=>n===2).map(([domain])=>domain);
      if(!names.length)return;
      add(review,'h2','Avant de continuer');
      add(review,'p',names.join(' • '));
      const label=add(review,'label','');
      const check=add(label,'input','');
      check.type='checkbox';
      label.append(' J’ai vérifié les comptes, les abonnements et les connexions liées. J’ai sauvegardé ce que je veux garder.');
      add(review,'p','Zéro Trace n’envoie aucun message et ne ferme aucun compte : c’est toi qui envoies chaque demande.');
      const button=add(review,'button','Valider et préparer les brouillons');
      button.className='primary';
      button.disabled=true;
      const drafts=add(review,'div','');
      check.onchange=()=>{button.disabled=!check.checked;drafts.replaceChildren();};
      button.onclick=()=>{
        button.disabled=true;
        add(drafts,'p','Quand Zéro Trace connaît le contact d’un service, « Ouvrir ma messagerie » prépare la demande : envoie-la depuis l’adresse du compte. Sinon, ouvre le site officiel depuis tes favoris, cherche « Supprimer mon compte » dans les paramètres ou copie le texte dans le formulaire d’aide. Garde la confirmation.');
        for(const name of names){
          // Le domaine de l'expéditeur, ou un de ses sous-domaines, doit être celui du service dans l'annuaire.
          const fiche=annuaire.find(f=>f.domaines.some(d=>name===d||name.endsWith('.'+d)));
          add(drafts,'h3',fiche?name+' · '+fiche.nom:name);
          const texte=lettre(fiche?fiche.nom:name), box=add(drafts,'textarea',texte);
          box.setAttribute('aria-label','Brouillon pour '+name);
          box.onfocus=()=>box.select();
          if(!fiche)continue;
          add(drafts,'p','Contact pour l’effacement : '+fiche.email);
          const link=add(drafts,'a','Ouvrir ma messagerie');
          link.href='mailto:'+fiche.email+'?subject='+encodeURIComponent('Demande de suppression de mon compte et de mes données (RGPD, art. 17)')+'&body='+encodeURIComponent(texte);
          link.setAttribute('aria-label','Ouvrir ma messagerie pour écrire à '+fiche.nom);
        }
        drafts.scrollIntoView();
      };
    };
  }
  list.append(review);
}
