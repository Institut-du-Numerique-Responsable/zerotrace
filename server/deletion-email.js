// The closing paragraph was agreed in issue 3: the INR sends on the person's behalf.
// Shortened from the CNIL template:
// https://www.cnil.fr/fr/modele/courrier/supprimer-des-donnees-personnelles
const TEMPLATES = {
  fr: {
    subject: "Demande de suppression de mon compte et de mes données (RGPD, art. 17)",
    text: ({ serviceName, userEmail }) => `Madame, Monsieur,

En application de l'article 17.1 du RGPD, je vous prie de supprimer mon compte ${serviceName} et les données personnelles associées à l'adresse ${userEmail}. Je n'utilise plus ce service.

Merci de transmettre cette demande aux organismes à qui vous avez communiqué mes données (article 19 du RGPD).

Je vous remercie de me confirmer la suppression au plus tard un mois après la réception de ce message (article 12.3 du RGPD). Sans réponse de votre part, je pourrai saisir la CNIL.

Cordialement

L'Institut du Numérique Responsable (INR) transmet ce message à la demande de cette personne, après avoir vérifié qu'elle reçoit le courrier de cette adresse. Répondez-lui à ${userEmail}.`,
  },
  en: {
    subject: "Request to delete my account and my data (GDPR, Art. 17)",
    text: ({ serviceName, userEmail }) => `Dear Sir or Madam,

Under Article 17.1 of the GDPR, please delete my ${serviceName} account and the personal data associated with the address ${userEmail}. I no longer use this service.

Please pass this request on to the organisations you have shared my data with (Article 19 of the GDPR).

Please confirm the deletion within one month of receiving this message (Article 12.3 of the GDPR). If I do not hear from you, I may file a complaint with the data protection authority.

Kind regards

The Institut du Numérique Responsable (INR) sends this message at this person's request, after checking that they receive mail at this address. Reply to them at ${userEmail}.`,
  },
};

/** Subject and plain text of a deletion request. */
export function buildDeletionEmail({ userEmail, serviceName, lang }) {
  const template = TEMPLATES[lang];
  if (!template) throw new Error(`Unsupported language: ${lang}`);
  return { subject: template.subject, text: template.text({ serviceName, userEmail }) };
}
