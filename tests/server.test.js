import test from "node:test";
import assert from "node:assert/strict";
import { checkCode, createConfirmation, CODE_LIFETIME_MS, MAX_ATTEMPTS } from "../server/confirmation.js";
import { buildDeletionEmail } from "../server/deletion-email.js";
import { sendConfirmationCode, sendDeletionRequest } from "../server/mailer.js";
import { nextBatch, sendBatch } from "../server/sending.js";
import { listGroups, prepareRequests } from "../server/services.js";
import { MIN_SAMPLE_SIZE, serviceStatistics } from "../server/statistics.js";
import { markReplied, mustDelete, statusOf } from "../server/tracking.js";

const DAY = 86_400_000;
const NOW = Date.UTC(2027, 2, 20);

const service = (id, email) => ({
  id,
  name: id.toUpperCase(),
  contacts: email ? [{ type: "email", value: email, purposes: ["delete"] }] : [],
});
const group = (id, serviceIds) => ({ id, label: { fr: id, en: id }, serviceIds });
const directory = {
  services: [service("shop", "dpo@shop.test"), service("game"), service("bank", "dpo@bank.test"), service("shelter", "dpo@shelter.test")],
  groups: [
    group("shopping", ["shop", "game", "shelter"]),
    group("finance", ["bank"]),
    group("health", []),
    group("public", []),
    group("victims", ["shelter"]),
  ],
};
const person = { userEmail: "ada@example.test", lang: "fr" };

test("victim support never appears, even through another group", () => {
  const ids = listGroups(directory).flatMap((entry) => entry.services.map(({ id }) => id));
  assert.deepEqual(ids, ["shop", "game", "bank"]);
});

test("sensitive services are not ticked in advance", () => {
  const services = listGroups(directory).flatMap((entry) => entry.services);
  assert.deepEqual(services.filter(({ preselected }) => !preselected).map(({ id }) => id), ["bank"]);
});

test("a missing protected group stops everything", () => {
  const groups = directory.groups.filter(({ id }) => id !== "victims");
  assert.throws(() => listGroups({ ...directory, groups }), /victims/);
});

test("a selection splits into emails and manual steps, without excluded services", () => {
  const { requests, manual } = prepareRequests(directory, { ...person, serviceIds: ["shop", "shop", "game", "shelter", "unknown"] });
  assert.deepEqual(requests, [{ serviceId: "shop", serviceName: "SHOP", serviceEmail: "dpo@shop.test", ...person }]);
  assert.deepEqual(manual, [{ serviceId: "game", serviceName: "GAME" }]);
});

test("a code works once, before it expires", () => {
  const confirmation = createConfirmation(NOW);
  assert.match(confirmation.code, /^\d{6}$/);
  assert.deepEqual(checkCode(confirmation, ` ${confirmation.code} `, NOW), { confirmed: true, confirmation: null });
  assert.equal(checkCode(confirmation, confirmation.code, NOW + CODE_LIFETIME_MS).confirmed, false);
  assert.equal(checkCode(null, confirmation.code, NOW).confirmed, false);
});

test("a code is void after too many attempts", () => {
  let confirmation = createConfirmation(NOW);
  for (let i = 0; i < MAX_ATTEMPTS; i++) ({ confirmation } = checkCode(confirmation, "wrong", NOW));
  assert.equal(confirmation, null);
});

test("the email names the service and the address in both languages", () => {
  for (const lang of ["fr", "en"]) {
    const { subject, text } = buildDeletionEmail({ userEmail: person.userEmail, serviceName: "Airbnb", lang });
    assert.ok(subject);
    assert.match(text, /Airbnb/);
    assert.match(text, /ada@example\.test/);
  }
  assert.throws(() => buildDeletionEmail({ ...person, serviceName: "Airbnb", lang: "de" }), /language/);
});

test("the mailer fails loudly until it is implemented", async () => {
  await assert.rejects(sendConfirmationCode({ ...person, code: "123456" }), /not implemented/);
  await assert.rejects(sendDeletionRequest({ ...person, serviceName: "Shop", serviceEmail: "dpo@shop.test" }), /not implemented/);
});

test("a batch respects its size and the cap per recipient", () => {
  const to = (serviceEmail, extra) => ({ serviceEmail, ...extra });
  const queue = [to("a@x.test", { sentAt: NOW }), to("a@x.test"), to("A@x.test"), to("b@x.test"), to("c@x.test")];
  assert.deepEqual(nextBatch(queue, { batchSize: 2, maxPerRecipient: 1 }), [queue[1], queue[3]]);
});

test("a failed email stays to send and does not stop the others", async () => {
  const send = async ({ serviceEmail }) => {
    if (serviceEmail === "down@x.test") throw new Error("refused");
    return { messageId: "id-1" };
  };
  const saved = [];
  const results = await sendBatch([{ serviceEmail: "down@x.test" }, { serviceEmail: "ok@x.test" }], {
    send,
    onResult: async (result) => saved.push(result),
    now: () => NOW,
  });
  assert.deepEqual(results.map((request) => statusOf(request, NOW)), ["to-send", "awaiting-reply"]);
  assert.equal(results[0].error, "refused");
  assert.deepEqual(saved, results);
});

test("a request goes from waiting to reminder to replied", () => {
  const request = { sentAt: NOW };
  assert.equal(statusOf(request, NOW + 29 * DAY), "awaiting-reply");
  assert.equal(statusOf(request, NOW + 30 * DAY), "reminder-due");
  assert.equal(statusOf(markReplied(request, NOW + 31 * DAY), NOW + 40 * DAY), "replied");
  assert.throws(() => markReplied({}), /not been sent/);
});

test("personal data expires after 24 hours unconfirmed, or six months after the last request", () => {
  assert.equal(mustDelete({ createdAt: NOW }, NOW + DAY - 1), false);
  assert.equal(mustDelete({ createdAt: NOW }, NOW + DAY), true);
  const active = { createdAt: NOW, confirmedAt: NOW, lastRequestAt: Date.UTC(2027, 7, 31) };
  assert.equal(mustDelete(active, Date.UTC(2028, 1, 28)), false);
  assert.equal(mustDelete(active, Date.UTC(2028, 1, 29)), true);
});

test("statistics need enough people, and enough replies for the delay", () => {
  const sent = (i, days) => ({ userEmail: `p${i}@x.test`, sentAt: NOW, repliedAt: days === undefined ? undefined : NOW + days * DAY });
  const people = (count, days) => Array.from({ length: count }, (_, i) => sent(i, days));
  assert.deepEqual(serviceStatistics(people(MIN_SAMPLE_SIZE - 1, 4)), { responseRate: null, medianResponseDays: null });
  assert.deepEqual(serviceStatistics([sent(99, 4), ...people(MIN_SAMPLE_SIZE - 1)]), { responseRate: 0.1, medianResponseDays: null });
  assert.deepEqual(serviceStatistics(people(MIN_SAMPLE_SIZE, 4)), { responseRate: 1, medianResponseDays: 4 });
  const samePerson = Array.from({ length: MIN_SAMPLE_SIZE }, () => sent(1, 4));
  assert.deepEqual(serviceStatistics(samePerson), { responseRate: null, medianResponseDays: null });
});
