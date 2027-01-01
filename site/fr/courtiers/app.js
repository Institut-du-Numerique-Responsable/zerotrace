'use strict';
const el = id => document.getElementById(id);
const key = 'zerotrace.libroubli.v1';
const current = () => registre.find(r => r.id === el('choix').value);
let suivi = {};
// Un courtier retiré du registre reste dans le suivi : sa demande peut être en cours.
function lire() {
  const saved = localStorage.getItem(key);
  return saved && Object.fromEntries(Object.entries(JSON.parse(saved)).filter(([, row]) => Number.isFinite(row?.date)));
}
function recharger() {
  const saved = lire();
  suivi = saved || {};
  el('garder').checked = Boolean(saved);
}
try { recharger(); } catch { el('etat').textContent = 'Sauvegarde inaccessible.'; }

function save() {
  el('etat').textContent = '';
  try {
    if (el('garder').checked) localStorage.setItem(key, JSON.stringify(suivi));
    else localStorage.removeItem(key);
  } catch { el('etat').textContent = 'Stockage inaccessible. Sauvegarde ou suppression impossible à confirmer.'; }
}
function resetLetter() {
  el('lettre').hidden = true;
  for (const id of ['info','erreur','dest']) el(id).textContent = '';
  for (const id of ['choix','nom','mail']) el(id).ariaInvalid = null;
  el('texte').value = '';
}
function refuser(id, message) {
  el('erreur').textContent = message;
  el(id).ariaInvalid = 'true';
  el(id).focus();
}
const lettre = (entreprise, nom, mail) => `Bonjour,

Je souhaite exercer mon droit à l’effacement auprès de ${entreprise} au titre de l’article 17 du RGPD, dans les conditions prévues par cet article. Je m’oppose également à l’utilisation de mes données à des fins de prospection.

Nom : ${nom}
Adresse électronique : ${mail}

Merci de me confirmer les suites données à ma demande et, si certaines données doivent être conservées, de m’en préciser les motifs.

Cordialement,
${nom}`;
function detail() {
  resetLetter();
  const r = current(), box = el('fiche');
  box.replaceChildren();
  if (!r) return;
  const source = document.createElement('a');
  source.href = r.source_url;
  source.target = '_blank';
  source.rel = 'noopener noreferrer';
  source.textContent = 'page où figure ce contact';
  const envoi = document.createElement('p');
  envoi.append(r.nom+' ('+pays.of(r.pays)+') reçoit les demandes '
    +(r.methode==='email'?'par e-mail : '+r.email:'sur son formulaire en ligne')+'. Vérifié le '
    +new Date(r.verifie_le).toLocaleDateString('fr-FR',{dateStyle:'long',timeZone:'UTC'})+', ',source,'.');
  const note = document.createElement('p');
  note.textContent = r.notes || '';
  box.append(envoi,note);
}
const pays = new Intl.DisplayNames('fr',{type:'region'});
const activites = {people_search:'Annuaires et recherche de personnes', b2b_contacts:'Contacts professionnels', marketing:'Publicité'};
el('choix').replaceChildren(new Option('Choisis une entreprise',''), ...Object.entries(activites).map(([id, nom]) => {
  const groupe = document.createElement('optgroup');
  groupe.label = nom;
  groupe.append(...registre.filter(r => r.categorie===id).map(r => new Option(r.nom,r.id)));
  return groupe;
}));
el('exemple').textContent = lettre('PagesJaunes','Camille Martin','camille.martin@example.org');
function render() {
  const box = el('liste');
  box.replaceChildren();
  for (const [id, row] of Object.entries(suivi)) {
    const nom = registre.find(r => r.id === id)?.nom ?? id;
    const p = document.createElement('p');
    p.append(nom+' · '+(row.done?'Effacement confirmé':'En attente')+' · Envoi du '+new Date(row.date).toLocaleDateString('fr-FR'),document.createElement('br'));
    function action(label,fn) {
      const b = document.createElement('button');
      b.textContent = label;
      b.onclick = () => { fn(); save(); render(); };
      p.append(b);
    }
    action(row.done?'Rouvrir':'Effacement confirmé',()=>row.done=!row.done);
    action('Retirer',()=>delete suivi[id]);
    box.append(p);
  }
  if (!box.childNodes.length) box.textContent = 'Aucun envoi confirmé.';
}
el('choix').onchange = detail;
el('nom').oninput = el('mail').oninput = resetLetter;
el('generer').onclick = () => {
  resetLetter();
  const r = current(), nom = el('nom').value.trim(), mail = el('mail').value;
  if (!r) return refuser('choix','Choisis une entreprise dans la liste.');
  if (!nom) return refuser('nom','Écris ton nom. Exemple : Camille Martin');
  if (!el('mail').checkValidity()) return refuser('mail','Écris une adresse e-mail complète. Exemple : camille.martin@example.org');
  el('dest').textContent = r.methode==='email' ? 'À envoyer à '+r.nom+' : '+r.email
    : 'Copie ta lettre, puis colle-la dans le formulaire de '+r.nom+'.';
  el('texte').value = lettre(r.nom, nom, mail);
  el('ouvrir').hidden = r.methode!=='email';
  el('externe').hidden = r.methode==='email';
  el('externe').href = r.formulaire_url ?? '';
  el('externe').textContent = 'Ouvrir le formulaire de '+r.nom;
  el('lettre').hidden = false;
  el('texte').selectionEnd = 0;
  el('texte').focus();
};
el('copier').onclick = async () => {
  try {
    await navigator.clipboard.writeText(el('texte').value);
    el('info').textContent = 'Lettre copiée.';
  } catch {
    el('texte').select();
    el('info').textContent = 'Copie le texte sélectionné manuellement.';
  }
};
el('ouvrir').onclick = () => {
  const url = 'mailto:'+current().email+'?subject=Demande%20d%27effacement%20RGPD&body='+encodeURIComponent(el('texte').value);
  if (url.length>1800) el('info').textContent = 'Lettre longue. Copie-la dans ta messagerie.';
  else location.href = url;
};
el('envoye').onclick = () => {
  suivi[current().id] = {date:Date.now(), done:false};
  resetLetter();
  save();
  render();
  el('suivi').scrollIntoView();
};
el('garder').onchange = () => {
  // Reprendre les demandes déjà enregistrées par un autre onglet avant d'écrire.
  if (el('garder').checked) try { suivi = {...lire(), ...suivi}; } catch { /* save() signale l'erreur */ }
  save();
  render();
};
// Un autre onglet a modifié le suivi : sans cette relecture, le prochain envoi effacerait ses demandes.
window.addEventListener('storage', e => {
  if (!el('garder').checked || (e.key !== key && e.key !== null)) return;
  try { recharger(); } catch { el('etat').textContent = 'Sauvegarde inaccessible.'; }
  render();
});
function clearInputs() {
  for (const id of ['nom','mail','choix']) el(id).value = '';
  detail();
}
el('effacer').onclick = () => {
  if (!confirm('Supprimer les saisies et tout le suivi local ?')) return;
  suivi = {};
  el('garder').checked = false;
  clearInputs();
  save();
  render();
};
window.addEventListener('pagehide',clearInputs);
clearInputs();
render();
