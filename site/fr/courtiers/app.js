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
  el('texte').value = '';
}
function detail() {
  resetLetter();
  const r = current(), box = el('fiche');
  box.replaceChildren();
  el('profil').hidden = !r;
  if (!r) return;
  const source = document.createElement('a');
  source.href = r.source_url;
  source.target = '_blank';
  source.rel = 'noopener noreferrer';
  source.textContent = 'Source externe';
  box.append(r.nom+' · '+r.pays+' · '+(r.methode==='email'?r.email:'Formulaire externe'),
    document.createElement('br'),source,' · Vérification du '+r.verifie_le);
  const note = document.createElement('p');
  note.textContent = r.notes || '';
  box.append(note);
  if (r.formulaire_url) {
    const link = source.cloneNode();
    link.href = r.formulaire_url;
    link.textContent = 'Ouvrir le formulaire externe de '+r.nom;
    box.append(link);
  }
}
function filter() {
  const list = registre.filter(r => (!el('cat').value || el('cat').value===r.categorie)
    && [r.nom,...r.domaines].join(' ').toLowerCase().includes(el('q').value.trim().toLowerCase()));
  el('choix').replaceChildren(new Option(list.length+' résultat(s) · Choisir…',''),
    ...list.map(r=>new Option(r.nom+' — '+(r.methode==='email'?'courriel':'formulaire'),r.id)));
  detail();
}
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
el('q').oninput = el('cat').onchange = filter;
el('choix').onchange = detail;
el('nom').oninput = el('mail').oninput = resetLetter;
el('generer').onclick = () => {
  resetLetter();
  const r = current(), nom = el('nom').value.trim(), mail = el('mail').value;
  if (!nom || !el('mail').checkValidity()) {
    el('erreur').textContent = 'Indique ton nom et une adresse électronique valide.';
    return;
  }
  el('dest').textContent = r.nom+' · '+(r.methode==='email'?r.email:'Copie le texte dans le formulaire externe indiqué plus haut.');
  el('texte').value = `Bonjour,

Je souhaite exercer mon droit à l’effacement auprès de ${r.nom} au titre de l’article 17 du RGPD, dans les conditions prévues par cet article. Je m’oppose également à l’utilisation de mes données à des fins de prospection.

Nom : ${nom}
Adresse électronique : ${mail}

Merci de me confirmer les suites données à ma demande et, si certaines données doivent être conservées, de m’en préciser les motifs.

Cordialement,
${nom}`;
  el('ouvrir').hidden = r.methode!=='email';
  el('lettre').hidden = false;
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
  for (const id of ['nom','mail','q','cat']) el(id).value = '';
  filter();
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
