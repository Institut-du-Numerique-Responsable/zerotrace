import test from "node:test";
import assert from "node:assert/strict";
import { DeliveryRefusal, MAX_SEND_ATTEMPTS, RETRY_DELAY_MS, nextBatch, sendBatch } from "../server/sending.js";
import { statusOf } from "../server/tracking.js";

const NOW = Date.UTC(2027, 0, 1);
const accepted = async () => ({ messageId: "receipt" });

// Snapshots are separate from stored rows. There is no await between check and write.
function queue(size = 1) {
  const rows = new Map();
  for (let i = 1; i <= size; i++) {
    rows.set(i, { id: i, serviceEmail: i + "@example.test", attempts: 0, delivery: null });
  }
  return {
    snapshot: () => [...rows.values()].map(row => ({ ...row })),
    async updateIfCurrent(id, expected, changes) {
      const row = rows.get(id);
      if (!row || row.delivery !== expected.delivery || row.attempts !== expected.attempts) return false;
      rows.set(id, { ...row, ...changes });
      return true;
    },
  };
}

test("50 permanent refusals leave room for the 51st request in the next batch", async () => {
  const q = queue(51);
  const send = async ({ id }) => {
    if (id <= 50) throw new DeliveryRefusal();
    return accepted();
  };
  const options = { send, updateIfCurrent: q.updateIfCurrent, now: () => NOW };
  const first = await sendBatch(nextBatch(q.snapshot()), options);
  assert.equal(first.length, 50);
  assert.ok(first.every(row => statusOf(row, NOW) === "failed"));
  const second = await sendBatch(nextBatch(q.snapshot()), options);
  assert.deepEqual(second.map(row => row.id), [51]);
  assert.equal(statusOf(second[0], NOW), "awaiting-reply");
});

test("interruption after acceptance leaves the request on hold even with a stale snapshot", async () => {
  const q = queue();
  const original = q.snapshot();
  let calls = 0;
  const send = async () => { calls++; return accepted(); };
  await assert.rejects(sendBatch(original, {
    send,
    updateIfCurrent: async (id, expected, changes) => {
      if (changes.delivery === "sent") throw new Error("storage interrupted");
      return q.updateIfCurrent(id, expected, changes);
    },
  }), /storage interrupted/);
  assert.equal(statusOf(q.snapshot()[0]), "sending");
  assert.deepEqual(nextBatch(q.snapshot()), []);
  await sendBatch(original, { send, updateIfCurrent: q.updateIfCurrent });
  assert.equal(calls, 1);
});

test("only one of two workers may send the same request", async () => {
  const q = queue();
  let calls = 0;
  const options = {
    send: async () => { calls++; return accepted(); },
    updateIfCurrent: q.updateIfCurrent,
  };
  await Promise.all([sendBatch(q.snapshot(), options), sendBatch(q.snapshot(), options)]);
  assert.equal(calls, 1);
  assert.equal(q.snapshot()[0].messageId, "receipt");
});

test("temporary refusals wait between attempts and stop at the limit", async () => {
  const q = queue();
  let time = NOW;
  const options = {
    now: () => time, updateIfCurrent: q.updateIfCurrent,
    send: async () => { throw new DeliveryRefusal({ temporary: true }); },
  };
  for (let n = 1; n <= MAX_SEND_ATTEMPTS; n++) {
    const [row] = await sendBatch(nextBatch(q.snapshot(), { now: time }), options);
    assert.equal(row.attempts, n);
    if (n < MAX_SEND_ATTEMPTS) {
      time += n * RETRY_DELAY_MS;
      assert.equal(row.retryAt, time);
      assert.deepEqual(nextBatch(q.snapshot(), { now: time - 1 }), []);
    }
  }
  assert.equal(q.snapshot()[0].delivery, "failed");
  assert.deepEqual(nextBatch(q.snapshot(), { now: time + 86400000 }), []);
});

test("ambiguous results stay on hold and raw errors stay out of storage", async () => {
  const q = queue(3);
  const send = async ({ id }) => {
    if (id === 1) throw new Error("lost connection with private@example.test");
    return id === 2 ? {} : accepted();
  };
  const results = await sendBatch(q.snapshot(), { send, updateIfCurrent: q.updateIfCurrent });
  assert.deepEqual(results.map(r => r.delivery), ["review", "review", "sent"]);
  assert.doesNotMatch(JSON.stringify(q.snapshot()), /private@/);
  assert.deepEqual(nextBatch(q.snapshot()), []);
});

test("sending requires a queue id and a successful reservation", async () => {
  const q = queue();
  let calls = 0;
  const send = async () => { calls++; return accepted(); };
  await assert.rejects(sendBatch(q.snapshot(), { send }), /updateIfCurrent/);
  await assert.rejects(sendBatch([{}], { send, updateIfCurrent: q.updateIfCurrent }), /queue id/);
  await sendBatch(q.snapshot(), { send, updateIfCurrent: async () => false });
  assert.equal(calls, 0);
});
