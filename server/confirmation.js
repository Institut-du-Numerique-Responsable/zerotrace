import { randomInt, timingSafeEqual } from "node:crypto";

export const CODE_LIFETIME_MS = 15 * 60_000;
export const MAX_ATTEMPTS = 5;

/** A new six-digit code. Store the result; also limit how many codes one address can ask for. */
export function createConfirmation(now = Date.now()) {
  return {
    code: String(randomInt(1_000_000)).padStart(6, "0"),
    expiresAt: now + CODE_LIFETIME_MS,
    attemptsLeft: MAX_ATTEMPTS,
  };
}

/**
 * Checks a code. Always store the returned confirmation, even on failure: it
 * counts the attempts. It is null once the code is used, expired or exhausted.
 */
export function checkCode(confirmation, input, now = Date.now()) {
  if (!confirmation || now >= confirmation.expiresAt || confirmation.attemptsLeft <= 0) {
    return { confirmed: false, confirmation: null };
  }
  const given = Buffer.from(String(input).trim());
  const expected = Buffer.from(confirmation.code);
  if (given.length === expected.length && timingSafeEqual(given, expected)) {
    return { confirmed: true, confirmation: null };
  }
  const attemptsLeft = confirmation.attemptsLeft - 1;
  return { confirmed: false, confirmation: attemptsLeft > 0 ? { ...confirmation, attemptsLeft } : null };
}
