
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
files.onchange=async()=>{
  const selected=Array.from(files.files);
  reset();
  const current=revision, hits=[];
  clearBtn.hidden=false;
  info.textContent='Recherche en cours…';
  for(const file of selected){
    if(current!==revision)return;
    if(!/\.eml$/i.test(file.name))continue;
    try{
      const hit=detect(await file.slice(0,65536).text());
      if(hit)hits.push(hit);
    }catch{continue;}
  }
  if(current===revision)show(hits,selected.length);
};
byId('demo').onclick=()=>{
  reset();
  show([['photos.example','Inscription probable'],['musique.example','Mot de passe'],['voyage.example','Bienvenue, indice faible']]);
};
function show(hits,total){
  const groups=new Map();
  for(const [domain,reason] of hits){
    if(!groups.has(domain))groups.set(domain,new Set());
    groups.get(domain).add(reason);
  }
  clearBtn.hidden=false;
  info.textContent=(total===undefined?'Démonstration fictive':total+' fichier(s) sélectionné(s), '+(total-hits.length)+' sans indice reconnu ou illisible(s)')+' · '+groups.size+' domaine(s) à vérifier.';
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
      add(review,'p','Aucun message ne sera envoyé. Aucun compte ne sera fermé ici.');
      const button=add(review,'button','Valider et préparer les brouillons');
      button.className='primary';
      button.disabled=true;
      const drafts=add(review,'div','');
      check.onchange=()=>{button.disabled=!check.checked;drafts.replaceChildren();};
      button.onclick=()=>{
        button.disabled=true;
        add(drafts,'p','Pour chaque service, ouvre son site officiel depuis tes favoris. Cherche « Supprimer mon compte » dans les paramètres ou copie ce texte dans le formulaire d’aide. Garde la confirmation.');
        for(const name of names){
          add(drafts,'h3',name);
          const box=add(drafts,'textarea','Bonjour,\n\nJe souhaite fermer mon compte associé à [mon adresse e-mail] et demander l’effacement des données personnelles qui lui sont liées. Merci de m’indiquer les éventuelles étapes restantes et de me confirmer la fermeture.\n\nMerci.');
          box.setAttribute('aria-label','Brouillon pour '+name);
          box.onfocus=()=>box.select();
        }
        drafts.scrollIntoView();
      };
    };
  }
  list.append(review);
}
