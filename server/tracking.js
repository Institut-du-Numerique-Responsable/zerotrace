const DAY = 86_400_000;

// The reminder date is still open in the design document: one month is the GDPR's normal deadline.
export const REMINDER_AFTER_DAYS = 30;
export const RETENTION_MONTHS = 6;
export const UNCONFIRMED_LIFETIME_MS = DAY;

/** Only a recorded acceptance starts the reminder clock. */
export function statusOf(request, now = Date.now()) {
  if (request.repliedAt) return "replied";
  if (request.sentAt == null) return request.delivery ?? "to-send";
  return now - request.sentAt >= REMINDER_AFTER_DAYS * DAY ? "reminder-due" : "awaiting-reply";
}

/** The person reports a reply themselves: Zero Trace does not read them. */
export function markReplied(request, now = Date.now()) {
  if (!request.sentAt) throw new Error("This request has not been sent");
  return { ...request, repliedAt: now };
}

/** True when a person's address and tracking must be deleted. */
export function mustDelete({ createdAt, confirmedAt, lastRequestAt }, now = Date.now()) {
  if (!confirmedAt) return now - createdAt >= UNCONFIRMED_LIFETIME_MS;
  const limit = new Date(lastRequestAt ?? confirmedAt);
  const day = limit.getUTCDate();
  limit.setUTCMonth(limit.getUTCMonth() + RETENTION_MONTHS);
  // 31 August + 6 months overflows into March: fall back to the last day of February.
  if (limit.getUTCDate() !== day) limit.setUTCDate(0);
  return now >= limit.getTime();
}
