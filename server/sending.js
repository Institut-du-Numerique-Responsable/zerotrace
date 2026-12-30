// Starting values, to adjust to the limits of the INR's SMTP server.
export const BATCH_SIZE = 50;
export const MAX_PER_RECIPIENT = 5;

/** Next requests to send, oldest first, capped per service address. The rest waits for a later batch. */
export function nextBatch(requests, { batchSize = BATCH_SIZE, maxPerRecipient = MAX_PER_RECIPIENT } = {}) {
  const perRecipient = new Map();
  const batch = [];
  for (const request of requests) {
    if (batch.length === batchSize) break;
    if (request.sentAt) continue;
    const recipient = request.serviceEmail.toLowerCase();
    const count = perRecipient.get(recipient) ?? 0;
    if (count === maxPerRecipient) continue;
    perRecipient.set(recipient, count + 1);
    batch.push(request);
  }
  return batch;
}

/**
 * Sends a batch one by one and returns the updated requests. A failure leaves the
 * request unsent, with its error, and does not stop the others.
 * `onResult` runs after each email: save there, so a crash never sends one twice.
 */
export async function sendBatch(batch, { send, onResult = async () => {}, now = Date.now }) {
  const results = [];
  for (const request of batch) {
    let result;
    try {
      const { messageId } = await send(request);
      result = { ...request, messageId, sentAt: now(), error: null };
    } catch (error) {
      result = { ...request, error: error.message };
    }
    await onResult(result);
    results.push(result);
  }
  return results;
}
