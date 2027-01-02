'use strict';
const el = id => document.getElementById(id);
const key = 'zerotrace.libroubli.v1';
const fiche = id => registre.find(r => r.id === id);
const saisies = ['nom','connue','choix','autrenom','autremail'];
// Une entreprise hors registre garde son nom et son contact dans le suivi, pour la relance.
const entreprise = ([id, row]) => fiche(id) ?? {id, nom:row.nom ?? id, email:row.email, methode:'email'};
// « oui » compte aussi : l'entreprise a confirmé détenir les données, pas leur effacement.
const enRetard = depuis => Object.entries(suivi).filter(([, row]) => (!row.etat || row.etat === 'oui') && echeance(depuis(row)) < new Date());
const aRelancer = () => enRetard(row => row.relance ?? row.date).map(entreprise).filter(r => r.email || r.formulaire_url);
const destinatairesNeufs = () => registre.filter(r => !suivi[r.id]);
function destinataires() {
  // Déjà contactées : elles ne reviennent que par la relance. La file reprend où elle s'est arrêtée.
  if (el('toutes').checked) return destinatairesNeufs();
  if (el('retard').checked) return aRelancer();
  if (el('une').checked) return registre.filter(r => r.id === el('choix').value);
  const nom = el('autrenom').value.trim();
  return [{id:'autre:'+nom, nom, email:el('autremail').value.trim(), methode:'email'}];
}
// Figé quand la file démarre : noter une réponse ne change pas les destinataires.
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
  cibles = [];
}
function refuser(id, message) {
  el('erreur').textContent = message;
  el(id).ariaInvalid = 'true';
  el(id).focus();
}
const FRANCOPHONES = ['FR','BE','CH','LU'];
// Hors de l'Espace économique européen, la lettre rappelle pourquoi le RGPD s'applique (article 3.2).
const EEE = 'AT BE BG CY CZ DE DK EE ES FI FR GR HR HU IE IS IT LI LT LU LV MT NL NO PL PT RO SE SI SK'.split(' ');
// Une entreprise hors registre n'a pas de pays : la lettre part en français.
const enFrancais = r => FRANCOPHONES.includes(r.pays ?? 'FR');
const lettre = (r, ref, nom, connue, relance) => enFrancais(r) ? `Bonjour,

${relance ? `Je vous ai demandé il y a plus d’un mois si vous détenez des données à mon sujet, qui vous les a fournies et à qui vous les avez transmises, puis leur effacement (articles 15 et 17 du RGPD). Je n’ai pas reçu de réponse, ou pas la confirmation de l’effacement.

Répondez-moi et confirmez l’effacement sous quinze jours. Sinon, je pourrai saisir la CNIL.`
: `Détenez-vous des données à mon sujet (article 15 du RGPD) ? Si oui, envoyez-moi une copie et dites-moi qui vous les a fournies et à qui vous les avez transmises. Si vous n’avez rien, dites-le-moi.

Après votre réponse, effacez-les (article 17) et prévenez ceux à qui vous les avez transmises (article 19). Je m’oppose à leur usage pour la prospection (article 21).

Répondez-moi sous un mois (article 12.3).`}

Nom : ${nom}${connue ? '\nÀ rechercher : '+connue : ''}
Référence : ${ref}

Ces informations servent seulement à traiter ma demande.

${nom}`
: `Hello,

${relance ? `More than a month ago, I asked whether you hold personal data about me, who supplied it and to whom you disclosed it, and asked you to erase it (Articles 15 and 17 GDPR). I have received no reply, or no confirmation of erasure.

Reply and confirm the erasure within fifteen days. Otherwise I may lodge a complaint with my data protection authority.`
: `Do you hold personal data about me (Article 15 GDPR)? If so, send me a copy and tell me who supplied it and to whom you disclosed it. If you hold nothing, tell me so.

After your reply, erase it (Article 17) and inform those you disclosed it to (Article 19). I object to its use for direct marketing (Article 21).

Reply within one month (Article 12(3)).`}${EEE.includes(r.pays) ? '' : `

I live in the European Union. You offer services to people there, or monitor them: the GDPR applies to you (Article 3(2)).`}

Name: ${nom}${connue ? '\nSearch for: '+connue : ''}
Reference: ${ref}

Use this information only to handle my request.

${nom}`;
const objet = (r, ref) => (enFrancais(r) ? 'Mes données personnelles (RGPD), réf. ' : 'GDPR access and erasure request, ref. ')+ref;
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
el('exemple').textContent = lettre({pays:'FR'},'0a1b2c3d','Camille Martin','camille.martin@example.org');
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
  const restantes = destinatairesNeufs().length;
  el('compte').textContent = restantes === registre.length ? 'Aux '+registre.length+' entreprises de notre liste, l’une après l’autre'
    : 'Aux '+restantes+' entreprises de notre liste pas encore contactées';
  el('combien').textContent = 'À celles qui n’ont ni répondu ni confirmé l’effacement sous un mois ('+relances+')';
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
function noter(r) {
  // Un second envoi est une relance : la première date, la référence et la réponse notée restent.
  suivi[r.id] = suivi[r.id] ? {...suivi[r.id], relance:Date.now(), ref:suivi[r.id].ref ?? ref}
    : {date:Date.now(), ref, ...(!fiche(r.id) && {nom:r.nom, email:r.email})};
  save();
  render();
}
for (const id of ['toutes','retard','une','autre','choix']) el(id).onchange = detail;
for (const id of ['nom','connue','autrenom','autremail']) el(id).oninput = resetLetter;
el('relancer').onclick = () => {
  el('retard').checked = true;
  detail();
  el('generer').focus();
};
// La file d'envoi : l'entreprise affichée, sa référence et ce que la personne a saisi.
let rang = 0, ref = '', demande = {};
const parMail = r => r.methode === 'email';
// Le lien suit la lettre, que la personne peut modifier. Trop longue pour un lien, elle passe par le presse-papiers.
function adresser() {
  const r = cibles[rang], url = 'mailto:'+r.email+'?subject='+encodeURIComponent(objet(r, ref));
  const entier = url+'&body='+encodeURIComponent(el('texte').value);
  el('ouvrir').href = !parMail(r) ? r.formulaire_url : entier.length > 1800 ? url : entier;
  return parMail(r) && entier.length <= 1800;
}
function presenter() {
  const r = cibles[rang];
  for (const id of ['ouvrir','passer','copier','etiquette','texte','conseil']) el(id).hidden = !r;
  if (!r) {
    el('dest').textContent = 'Tu as parcouru toute la liste. Note les réponses à l’étape 3.';
    return el('suivi').scrollIntoView();
  }
  ref = suivi[r.id]?.ref ?? Array.from(crypto.getRandomValues(new Uint8Array(4)), octet => octet.toString(16).padStart(2,'0')).join('');
  el('dest').textContent = r.nom+' ('+(rang+1)+' sur '+cibles.length+') : '+(parMail(r) ? r.email : 'formulaire en ligne');
  el('texte').value = lettre(r, ref, demande.nom, demande.connue, demande.relance);
  el('ouvrir').textContent = parMail(r) ? 'Ouvrir le brouillon' : 'Copier la lettre et ouvrir le formulaire';
  el('ouvrir').target = parMail(r) ? '' : '_blank';
  el('passer').textContent = 'Passer cette entreprise';
  adresser();
}
el('texte').oninput = adresser;
el('generer').onclick = () => {
  resetLetter();
  const nom = el('nom').value.trim();
  if (!nom) return refuser('nom','Écris ton nom. Exemple : Camille Martin');
  if (el('une').checked && !el('choix').value) return refuser('choix','Choisis une entreprise dans la liste.');
  if (el('autre').checked && !el('autrenom').value.trim()) return refuser('autrenom','Écris le nom de l’entreprise. Exemple : Fichiers Dupont');
  if (el('autre').checked && !el('autremail').checkValidity()) return refuser('autremail','Écris l’adresse e-mail complète de l’entreprise. Exemple : dpo@example.org');
  cibles = destinataires();
  if (!cibles.length) return void (el('erreur').textContent = 'Tu as déjà écrit à toutes les entreprises de la liste. Note leurs réponses à l’étape 3.');
  rang = 0;
  demande = {nom, connue:el('connue').value.trim(), relance:el('retard').checked};
  el('lettre').hidden = false;
  presenter();
  el('texte').selectionEnd = 0;
  el('texte').focus();
};
async function copier(message) {
  try {
    await navigator.clipboard.writeText(el('texte').value);
    el('info').textContent = message;
    return true;
  } catch {
    el('info').textContent = 'Copie impossible. Sélectionne la lettre et copie-la à la main.';
    return false;
  }
}
el('copier').onclick = () => copier('Lettre copiée.');
el('ouvrir').onclick = () => {
  const r = cibles[rang];
  const direct = adresser();
  if (direct) el('info').textContent = 'Brouillon ouvert pour '+r.nom+'.';
  const copie = direct || copier(parMail(r) ? 'Lettre trop longue pour s’ouvrir seule : colle-la dans le brouillon de '+r.nom+'.' : 'Lettre copiée : colle-la dans le formulaire de '+r.nom+'.');
  // Après le clic : le navigateur ouvre d'abord le lien affiché, puis la file avance.
  setTimeout(async () => {
    noter(r);
    if (await copie) return suivante();
    // Copie refusée : la lettre reste affichée pour être copiée à la main.
    el('ouvrir').hidden = true;
    el('passer').textContent = 'Entreprise suivante';
  });
};
function suivante() {
  rang++;
  presenter();
}
el('passer').onclick = () => { el('info').textContent = ''; suivante(); };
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
