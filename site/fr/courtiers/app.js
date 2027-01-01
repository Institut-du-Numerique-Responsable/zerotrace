'use strict';
const el = id => document.getElementById(id);
const key = 'zerotrace.libroubli.v1';
const fiche = id => registre.find(r => r.id === id);
const saisies = ['nom','connue','mail','choix','autrenom','autremail'];
const parEmail = liste => liste.filter(r => r.methode === 'email');
const parFormulaire = liste => liste.filter(r => r.methode !== 'email');
// Une entreprise hors registre garde son nom et son contact dans le suivi, pour la relance.
const entreprise = ([id, row]) => fiche(id) ?? {id, nom:row.nom ?? id, email:row.email, methode:'email'};
const enRetard = depuis => Object.entries(suivi).filter(([, row]) => !row.etat && echeance(depuis(row)) < new Date());
const aRelancer = () => enRetard(row => row.relance ?? row.date).map(entreprise).filter(r => r.email || r.formulaire_url);
function destinataires() {
  if (el('toutes').checked) return registre;
  if (el('retard').checked) return aRelancer();
  if (el('une').checked) return registre.filter(r => r.id === el('choix').value);
  const nom = el('autrenom').value.trim();
  return [{id:'autre:'+nom, nom, email:el('autremail').value.trim(), methode:'email'}];
}
// Figé quand la lettre est écrite : noter une réponse ne change pas les destinataires affichés.
let cibles = [];
let suivi = {};
// Un courtier retiré du registre reste dans le suivi : sa demande peut être en cours.
function lire() {
  const saved = localStorage.getItem(key);
  // « done » vient de la première version du suivi.
  return saved && Object.fromEntries(Object.entries(JSON.parse(saved)).filter(([, row]) => Number.isFinite(row?.date))
    .map(([id, {done, ...row}]) => [id, done ? {...row, etat:'efface'} : row]));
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
  for (const id of saisies) el(id).ariaInvalid = null;
  el('texte').value = '';
}
function refuser(id, message) {
  el('erreur').textContent = message;
  el(id).ariaInvalid = 'true';
  el(id).focus();
}
const lettre = (nom, mail, connue, relance) => `Bonjour,

${relance ? `Je vous ai demandé il y a plus d’un mois si vous détenez des données à mon sujet, qui vous les a fournies et à qui vous les avez transmises, puis leur effacement (articles 15 et 17 du RGPD). Je n’ai pas reçu de réponse.

Répondez-moi sous quinze jours. Sinon, je pourrai saisir la CNIL.`
: `Détenez-vous des données à mon sujet (article 15 du RGPD) ? Si oui, envoyez-moi une copie et dites-moi qui vous les a fournies et à qui vous les avez transmises. Si vous n’avez rien, dites-le-moi.

Après votre réponse, effacez-les (article 17). Je m’oppose à leur usage pour la prospection (article 21).

Répondez-moi sous un mois.`}

Nom : ${nom}${connue ? '\nÀ rechercher : '+connue : ''}
Réponse à : ${mail}

Ces informations servent seulement à traiter ma demande.

${nom}`;
function detail() {
  resetLetter();
  el('seule').hidden = !el('une').checked;
  el('ailleurs').hidden = !el('autre').checked;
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
el('exemple').textContent = lettre('Camille Martin','camille.reponses@example.org','camille.martin@example.org');
el('compte').textContent = 'Aux '+registre.length+' entreprises de notre liste : un seul e-mail pour '+parEmail(registre).length+', un formulaire pour '+parFormulaire(registre).length;
function lien(texte, adresse) {
  const a = document.createElement('a');
  a.textContent = texte;
  a.href = adresse;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  return a;
}
// Un mois après l'envoi, sans déborder sur le mois suivant (31 janvier : 28 février).
function echeance(date) {
  const d = new Date(date), jour = d.getDate();
  d.setMonth(d.getMonth()+1);
  if (d.getDate() !== jour) d.setDate(0);
  return d;
}
const etats = {'':'Pas encore de réponse', oui:'A mes données', non:'N’a rien', efface:'A effacé'};
function bilan() {
  const lignes = Object.entries(suivi), noms = etat => lignes.filter(([, row]) => row.etat===etat).map(l => entreprise(l).nom);
  const attente = lignes.filter(([, row]) => !row.etat), relances = aRelancer().length;
  const textes = [['Ont mes données','oui'],['N’ont rien','non'],['Ont effacé','efface']]
    .filter(([, etat]) => noms(etat).length).map(([titre, etat]) => titre+' : '+noms(etat).join(', ')+'.');
  if (attente.length) textes.push(attente.length+' sans réponse. Première réponse due avant le '
    +echeance(Math.min(...attente.map(([, row]) => row.date))).toLocaleDateString('fr-FR')+'.');
  el('bilan').replaceChildren(...(textes.length ? textes : ['Aucune demande envoyée.']).map(texte => {
    const p = document.createElement('p');
    p.textContent = texte;
    return p;
  }));
  el('piste').hidden = !noms('oui').length;
  el('retards').hidden = !enRetard(row => row.date).length;
  el('relance').hidden = el('relancer').hidden = !relances;
  el('combien').textContent = 'À celles qui n’ont pas répondu sous un mois ('+relances+')';
  if (!relances && el('retard').checked) el('toutes').checked = true;
}
function render() {
  const box = el('liste'), lignes = Object.entries(suivi);
  bilan();
  box.replaceChildren();
  if (!lignes.length) return;
  const detailSuivi = document.createElement('details'), titre = document.createElement('summary'), liste = document.createElement('ul');
  titre.textContent = 'Noter la réponse de chaque entreprise';
  detailSuivi.open = ouvert || lignes.length < 6;
  titre.onclick = () => { ouvert = !detailSuivi.open; };
  for (const [id, row] of lignes) {
    const ligne = document.createElement('li'), texte = document.createElement('span'), {nom} = entreprise([id, row]);
    const choix = document.createElement('select'), retirer = document.createElement('button'), jour = date => new Date(date).toLocaleDateString('fr-FR');
    texte.textContent = nom+', demande du '+jour(row.date)+(row.relance ? ', relance du '+jour(row.relance) : '');
    choix.append(...Object.entries(etats).map(([valeur, label]) => new Option(label, valeur)));
    choix.value = row.etat ?? '';
    choix.ariaLabel = 'Réponse de '+nom;
    // Seul le bilan change : refaire la liste ferait perdre le focus clavier.
    choix.onchange = () => { row.etat = choix.value; save(); bilan(); };
    retirer.textContent = 'Retirer';
    retirer.ariaLabel = 'Retirer, '+nom;
    retirer.onclick = () => { delete suivi[id]; save(); render(); };
    ligne.append(texte,choix,retirer);
    liste.append(ligne);
  }
  detailSuivi.append(titre,liste);
  box.append(detailSuivi);
}
let ouvert = false;
function noter(liste) {
  // Un second envoi est une relance : la première date et la réponse notée restent.
  for (const r of liste) suivi[r.id] = suivi[r.id] ? {...suivi[r.id], relance:Date.now()}
    : {date:Date.now(), ...(!fiche(r.id) && {nom:r.nom, email:r.email})};
  save();
  render();
}
for (const id of ['toutes','retard','une','autre','choix']) el(id).onchange = detail;
for (const id of ['nom','connue','mail','autrenom','autremail']) el(id).oninput = resetLetter;
el('relancer').onclick = () => {
  el('retard').checked = true;
  detail();
  el('generer').focus();
};
function brouillon() {
  const emails = parEmail(cibles).map(r => r.email), objet = 'subject=Mes%20donn%C3%A9es%20personnelles%20(RGPD)&body='+encodeURIComponent(el('texte').value);
  return emails.length>1 ? 'mailto:?bcc='+emails.join(',')+'&'+objet : 'mailto:'+emails[0]+'?'+objet;
}
el('generer').onclick = () => {
  resetLetter();
  const nom = el('nom').value.trim(), mail = el('mail').value.trim(), connue = el('connue').value.trim();
  if (!nom) return refuser('nom','Écris ton nom. Exemple : Camille Martin');
  if (!el('mail').checkValidity()) return refuser('mail','Écris une adresse e-mail complète. Exemple : camille.reponses@example.org');
  if (el('une').checked && !el('choix').value) return refuser('choix','Choisis une entreprise dans la liste.');
  if (el('autre').checked && !el('autrenom').value.trim()) return refuser('autrenom','Écris le nom de l’entreprise. Exemple : Fichiers Dupont');
  if (el('autre').checked && !el('autremail').checkValidity()) return refuser('autremail','Écris l’adresse e-mail complète de l’entreprise. Exemple : dpo@example.org');
  cibles = destinataires();
  const emails = parEmail(cibles), formulaires = parFormulaire(cibles);
  el('dest').textContent = !emails.length ? '' : emails.length>1 ? 'Un seul e-mail pour '+emails.length+' entreprises, en copie cachée : '+emails.map(r => r.nom).join(', ')+'.'
    : 'À envoyer à '+emails[0].nom+' : '+emails[0].email;
  el('texte').value = lettre(nom, mail, connue, el('retard').checked);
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
el('adresses').onclick = () => copier(parEmail(cibles).map(r => r.email).join(', '),'Adresses copiées. Colle-les en copie cachée (Cci).');
el('ouvrir').onclick = () => {
  const url = brouillon();
  if (url.length>1800) el('info').textContent = 'Lettre trop longue pour s’ouvrir seule. Copie la lettre et les adresses dans ta messagerie.';
  else location.href = url;
};
el('envoye').onclick = () => {
  noter(parEmail(cibles));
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
  el('toutes').checked = true;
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
