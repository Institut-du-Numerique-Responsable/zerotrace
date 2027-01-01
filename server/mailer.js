// The two functions the INR implements with its own SMTP server.
// For deletion requests, return a messageId on acceptance. Throw DeliveryRefusal
// (sending.js) only for a definite rejection. Any other error needs human review.

/**
 * Sends the code that proves the address belongs to the person.
 * @param {object} message
 * @param {string} message.userEmail
 * @param {string} message.code
 * @param {"fr"|"en"} message.lang
 * @returns {Promise<{ messageId: string }>}
 */
export async function sendConfirmationCode({ userEmail, code, lang }) {
  throw new Error("sendConfirmationCode is not implemented");
}

/**
 * Sends one deletion request to one service.
 * `buildDeletionEmail` in deletion-email.js turns this object into a subject and a text.
 * @param {object} request
 * @param {string} request.userEmail Confirmed address of the person. Use it as Reply-To: the service answers them directly.
 * @param {string} request.serviceName For example "Airbnb".
 * @param {string} request.serviceEmail Deletion address, from the Unlock My Data SDK.
 * @param {"fr"|"en"} request.lang
 * @param {RequestDetails} [request.details] Pass it on, do not store it.
 * @returns {Promise<{ messageId: string }>}
 */
export async function sendDeletionRequest({ userEmail, serviceName, serviceEmail, lang, details }) {
  throw new Error("sendDeletionRequest is not implemented");
}

/**
 * Optional fields for more precise requests. The current text uses none of them.
 * @typedef {object} RequestDetails
 * @property {string} [fullName]
 * @property {string} [username]
 * @property {string} [customerId]
 * @property {string} [phone]
 * @property {string} [accountCreatedAt] YYYY-MM-DD
 * @property {string[]} [dataTypes]
 */
