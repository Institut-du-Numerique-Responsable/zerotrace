// Initial limits for the pilot, to check with the INR's mail administrator.
export const BATCH_SIZE = 50;
export const MAX_PER_RECIPIENT = 5;
export const MAX_SEND_ATTEMPTS = 3;
export const RETRY_DELAY_MS = 15 * 60_000;

function eligible(request, now) {
  return request.sentAt == null
    && (request.delivery == null || request.delivery === "retry")
    && (request.attempts ?? 0) < MAX_SEND_ATTEMPTS
    && (request.retryAt ?? 0) <= now;
}

/** The caller supplies requests in queue order. Skip pending reviews and delayed retries. */
export function nextBatch(requests, {
  batchSize = BATCH_SIZE, maxPerRecipient = MAX_PER_RECIPIENT, now = Date.now(),
} = {}) {
  const perRecipient = new Map();
  const batch = [];
  for (const request of requests) {
    if (batch.length === batchSize) break;
    if (!eligible(request, now)) continue;
    const recipient = request.serviceEmail.toLowerCase();
    const count = perRecipient.get(recipient) ?? 0;
    if (count === maxPerRecipient) continue;
    perRecipient.set(recipient, count + 1);
    batch.push(request);
  }
  return batch;
}

/** Only an explicit refusal by the relay makes a retry safe. */
export class DeliveryRefusal extends Error {
  constructor({ temporary = false } = {}) {
    super("Relay refused delivery");
    this.temporary = temporary;
  }
}

async function deliver(request, send, now) {
  try {
    const receipt = await send(request);
    if (typeof receipt?.messageId !== "string" || !receipt.messageId.trim()) return { delivery: "review" };
    return { delivery: "sent", messageId: receipt.messageId, sentAt: now() };
  } catch (error) {
    // A lost connection can hide an acceptance. Never store raw SMTP errors.
    if (!(error instanceof DeliveryRefusal)) return { delivery: "review" };
    if (!error.temporary || request.attempts >= MAX_SEND_ATTEMPTS) return { delivery: "failed" };
    return { delivery: "retry", retryAt: now() + RETRY_DELAY_MS * request.attempts };
  }
}

/**
 * The queue assigns a stable id when inserting a confirmed request.
 * updateIfCurrent(id, expected, changes) must atomically match the delivery state
 * and attempt count on a live, authorised row, save only changes, then return true
 * after commit. A false result means a stale snapshot. Never recreate deleted rows.
 * Leave interrupted "sending" rows on hold for manual reconciliation with the relay.
 */
export async function sendBatch(batch, { send, updateIfCurrent, now = Date.now }) {
  if (typeof send !== "function" || typeof updateIfCurrent !== "function") {
    throw new TypeError("send and updateIfCurrent are required");
  }
  const results = [];
  for (const request of batch) {
    if (!eligible(request, now())) continue;
    if (!request.id) throw new Error("Missing queue id");
    const previous = { delivery: request.delivery ?? null, attempts: request.attempts ?? 0 };
    const attempt = { delivery: "sending", attempts: previous.attempts + 1 };
    const changes = { ...attempt, startedAt: now(), retryAt: null };
    if (await updateIfCurrent(request.id, previous, changes) !== true) continue;

    const pending = { ...request, ...changes };
    const outcome = await deliver(pending, send, now);
    // Storage failures must propagate. They are not mail refusals.
    if (await updateIfCurrent(request.id, attempt, outcome) !== true) {
      throw new Error("Could not record delivery outcome");
    }
    results.push({ ...pending, ...outcome });
  }
  return results;
}
