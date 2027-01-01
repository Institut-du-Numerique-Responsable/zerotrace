'use strict';
const el = id => document.getElementById(id);
const key = 'zerotrace.libroubli.v1';
const fiche = id => registre.find(r => r.id === id);
const saisies = ['nom','ville','mail','connue','choix'];
const parEmail = liste => liste.filter(r => r.methode === 'email');
const parFormulaire = liste => liste.filter(r => r.methode !== 'email');
// Sans « lien », l'annuaire n'accepte pas de nom dans son adresse : la personne le tape sur place.
const annuaires = [
  {id:'pagesjaunes', lien:(nom, ville) => 'https://www.pagesjaunes.fr/pagesblanches/recherche?quoiqui='+nom+'&ou='+ville},
  {id:'yasni', lien:nom => 'https://www.yasni.de/'+nom.replaceAll('%20','+')+'/person+information'},
  {id:'pappers', site:'https://www.pappers.fr/'},
  {id:'societe-com', site:'https://www.societe.com/'},
];
function destinataires() {
  if (el('toutes').checked) return registre;
  if (el('une').checked) return registre.filter(r => r.id === el('choix').value);
  return annuaires.filter(a => a.coche.checked).map(a => fiche(a.id));
}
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
  for (const id of ['info','erreur','oubli','dest']) el(id).textContent = '';
  for (const id of saisies) el(id).ariaInvalid = null;
  el('texte').value = '';
}
function refuser(id, message) {
  el(id==='nom' ? 'oubli' : 'erreur').textContent = message;
  el(id).ariaInvalid = 'true';
  el(id).focus();
}
const lettre = (nom, mail, connue) => `Bonjour,

Si vous détenez des données à mon sujet, je demande leur effacement (article 17 du RGPD). Je m’oppose aussi à leur usage pour la prospection (article 21).

Nom : ${nom}
Réponse à : ${mail}${connue ? '\nAutre adresse : '+connue : ''}

Utilisez ces informations pour traiter ma demande seulement. Répondez-moi sous un mois et, si vous gardez des données, dites-moi pourquoi.

Cordialement,
${nom}`;
function detail() {
  resetLetter();
  el('seule').hidden = !el('une').checked;
  el('prudence').hidden = !el('toutes').checked;
  const r = el('une').checked && fiche(el('choix').value), box = el('fiche');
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
el('exemple').textContent = lettre('Camille Martin','camille.effacement@example.org','');
el('compte').textContent = 'Aux '+registre.length+' entreprises de notre liste : un seul e-mail pour '+parEmail(registre).length+', un formulaire pour '+parFormulaire(registre).length;
function lien(texte, adresse) {
  const a = document.createElement('a');
  a.textContent = texte;
  a.href = adresse;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  return a;
}
el('annuaires').append(...annuaires.map(a => {
  const ligne = document.createElement('li'), label = document.createElement('label'), nom = fiche(a.id).nom.replace(/ \(.*/,'');
  a.ancre = lien('Chercher sur '+nom, a.site ?? 'https://'+fiche(a.id).domaines[0]+'/');
  a.ancre.onclick = e => {
    if (!a.lien || el('nom').value.trim()) return;
    e.preventDefault();
    resetLetter();
    refuser('nom','Écris d’abord ton nom. Exemple : Camille Martin');
  };
  a.coche = document.createElement('input');
  a.coche.type = 'checkbox';
  a.coche.onchange = detail;
  label.append(a.coche,' J’y suis');
  a.coche.ariaLabel = 'J’y suis, '+nom;
  ligne.append(a.ancre,' ',a.lien ? '' : '(tape ton nom sur le site) ',label);
  return ligne;
}));
function prefiller() {
  const [nom, ville] = ['nom','ville'].map(id => encodeURIComponent(el(id).value.trim()));
  for (const a of annuaires) if (a.lien) a.ancre.href = a.lien(nom, ville);
}
// Un mois après l'envoi, sans déborder sur le mois suivant (31 janvier : 28 février).
function echeance(date) {
  const d = new Date(date), jour = d.getDate();
  d.setMonth(d.getMonth()+1);
  if (d.getDate() !== jour) d.setDate(0);
  return d;
}
function render() {
  const box = el('liste'), lignes = Object.entries(suivi), attente = lignes.filter(([, row]) => !row.done);
  box.replaceChildren();
  if (!lignes.length) { box.textContent = 'Aucune demande envoyée.'; return; }
  const total = document.createElement('p'), detailSuivi = document.createElement('details'), titre = document.createElement('summary'), liste = document.createElement('ul');
  total.textContent = attente.length ? attente.length+(attente.length>1?' demandes':' demande')+' en attente. Première réponse due avant le '
    +echeance(Math.min(...attente.map(([, row]) => row.date))).toLocaleDateString('fr-FR')+', en principe.' : 'Tous les effacements sont confirmés.';
  titre.textContent = 'Voir chaque demande';
  detailSuivi.open = ouvert || lignes.length < 6;
  titre.onclick = () => { ouvert = !detailSuivi.open; };
  for (const [id, row] of lignes) {
    const ligne = document.createElement('li'), nom = fiche(id)?.nom ?? id;
    ligne.append(nom+' · '+(row.done?'Effacement confirmé':'En attente')+' · Envoi du '+new Date(row.date).toLocaleDateString('fr-FR')+' ');
    function action(label,fn) {
      const b = document.createElement('button');
      b.textContent = label;
      b.ariaLabel = label+', '+nom;
      b.onclick = () => { fn(); save(); render(); };
      ligne.append(b);
    }
    action(row.done?'Rouvrir':'Effacement confirmé',()=>row.done=!row.done);
    action('Retirer',()=>delete suivi[id]);
    liste.append(ligne);
  }
  detailSuivi.append(titre,liste);
  box.append(total,detailSuivi);
}
let ouvert = false;
function noter(liste) {
  for (const r of liste) suivi[r.id] = {date:Date.now(), done:false};
  save();
  render();
}
for (const id of ['cochees','toutes','une','choix']) el(id).onchange = detail;
el('mail').oninput = el('connue').oninput = resetLetter;
el('nom').oninput = el('ville').oninput = () => { resetLetter(); prefiller(); };
function brouillon() {
  const emails = parEmail(destinataires()).map(r => r.email), objet = 'subject=Demande%20d%27effacement%20RGPD&body='+encodeURIComponent(el('texte').value);
  return emails.length>1 ? 'mailto:?bcc='+emails.join(',')+'&'+objet : 'mailto:'+emails[0]+'?'+objet;
}
el('generer').onclick = () => {
  resetLetter();
  const nom = el('nom').value.trim(), mail = el('mail').value.trim(), connue = el('connue').value.trim(), cibles = destinataires();
  if (!nom) return refuser('nom','Écris ton nom. Exemple : Camille Martin');
  if (!el('mail').checkValidity()) return refuser('mail','Écris une adresse e-mail complète. Exemple : camille.effacement@example.org');
  if (!el('connue').checkValidity()) return refuser('connue','Complète cette adresse ou laisse la case vide. Exemple : camille.martin@example.org');
  if (!cibles.length) return el('une').checked ? refuser('choix','Choisis une entreprise dans la liste.')
    : refuser('cochees','Coche au moins un annuaire à l’étape 1, ou choisis d’autres entreprises.');
  const emails = parEmail(cibles), formulaires = parFormulaire(cibles);
  el('dest').textContent = !emails.length ? '' : emails.length>1 ? 'Un seul e-mail pour '+emails.length+' entreprises, en copie cachée : '+emails.map(r => r.nom).join(', ')+'.'
    : 'À envoyer à '+emails[0].nom+' : '+emails[0].email;
  el('texte').value = lettre(nom, mail, connue);
  for (const id of ['ouvrir','adresses','envoye','conseil']) el(id).hidden = !emails.length;
  el('formulaires').hidden = !formulaires.length;
  el('liens').replaceChildren(...formulaires.map(r => {
    const ligne = document.createElement('li'), b = document.createElement('button');
    b.textContent = 'C’est envoyé';
    b.ariaLabel = 'C’est envoyé, '+r.nom;
    b.onclick = () => { noter([r]); b.disabled = true; b.textContent = 'Ajouté au suivi'; b.ariaLabel = 'Ajouté au suivi, '+r.nom; };
    ligne.append(lien('Formulaire de '+r.nom, r.formulaire_url),' ',b);
    return ligne;
  }));
  el('lettre').hidden = false;
  el('texte').selectionEnd = 0;
  el('texte').focus();
};
async function copier(texte, message) {
  try {
    await navigator.clipboard.writeText(texte);
    el('info').textContent = message;
  } catch {
    el('info').textContent = 'Copie impossible. Sélectionne et copie à la main : '+texte;
  }
}
el('copier').onclick = () => copier(el('texte').value,'Lettre copiée.');
el('adresses').onclick = () => copier(parEmail(destinataires()).map(r => r.email).join(', '),'Adresses copiées. Colle-les en copie cachée (Cci).');
el('ouvrir').onclick = () => {
  const url = brouillon();
  if (url.length>1800) el('info').textContent = 'Lettre trop longue pour s’ouvrir seule. Copie la lettre et les adresses dans ta messagerie.';
  else location.href = url;
};
el('envoye').onclick = () => {
  noter(parEmail(destinataires()));
  el('envoye').hidden = true;
  el('info').textContent = 'Ajouté à ton suivi.';
  if (el('formulaires').hidden) el('suivi').scrollIntoView();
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
  for (const id of saisies) el(id).value = '';
  for (const a of annuaires) a.coche.checked = false;
  el('cochees').checked = true;
  prefiller();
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
