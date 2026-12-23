// Run only against a disposable local API database.
import assert from "node:assert/strict";
const base = process.env.KLEARN_BASE_URL || "http://127.0.0.1:8787";
if (!/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(base))
  throw new Error("This smoke test only accepts a loopback URL.");
const key = process.env.KLEARN_TEST_KEY;
if (!key) throw new Error("Set KLEARN_TEST_KEY to the local test teacher key.");
const headers = { Authorization: `Bearer ${key}` };
const req = async (path, method = "GET", data, auth = false) => {
  const response = await fetch(base + path, {
    method,
    headers: {
      ...(data ? { "Content-Type": "application/json" } : {}),
      ...(auth ? headers : {}),
    },
    ...(data ? { body: JSON.stringify(data) } : {}),
  });
  return { status: response.status, body: await response.json() };
};
const assertStatus = (response, status) =>
  assert.equal(response.status, status, JSON.stringify(response));
const suffix = Date.now();
const classDate = new Date(Date.now() + 7 * 86400000)
  .toISOString()
  .slice(0, 10);
const draft = {
  title: `Smoke test ${suffix}`,
  description: "Fictional local fixture",
  level: "Beginner",
  classDate,
  startTime: "10:00",
  capacity: 1,
  status: "draft",
};
assertStatus(await req("/api/classes?view=teacher"), 401);
assertStatus(await req("/api/classes", "POST", draft), 401);
assertStatus(
  await req("/api/classes", "POST", { ...draft, title: "X" }, true),
  400,
);
const created = await req("/api/classes", "POST", draft, true);
assertStatus(created, 201);
const id = created.body.class.id;
const path = `/api/classes/${id}`;
assert.equal(
  (await req("/api/classes")).body.classes.some((item) => item.id === id),
  false,
);
assertStatus(
  await req(path + "/registrations", "POST", {
    name: "Sample Learner",
    email: "learner@example.invalid",
  }),
  409,
);
assertStatus(await req(path, "PATCH", { status: "published" }, true), 200);
assert.equal(
  (await req("/api/classes")).body.classes.some((item) => item.id === id),
  true,
);
assertStatus(await req(path + "/registrations"), 401);
assertStatus(
  await req(path + "/registrations", "POST", { name: "X", email: "bad" }),
  400,
);
const candidates = await Promise.all([
  req(path + "/registrations", "POST", {
    name: "Learner One",
    email: `one${suffix}@example.invalid`,
  }),
  req(path + "/registrations", "POST", {
    name: "Learner Two",
    email: `two${suffix}@example.invalid`,
  }),
]);
assert.deepEqual(candidates.map((r) => r.status).sort(), [201, 409]);
const roster = await req(path + "/registrations", "GET", undefined, true);
assertStatus(roster, 200);
assert.equal(roster.body.registrations.length, 1);
const booked = roster.body.registrations[0];
assertStatus(
  await req(path + "/registrations", "POST", {
    name: booked.studentName,
    email: booked.studentEmail,
  }),
  409,
);
assert.equal(
  (await req("/api/classes")).body.classes.find((item) => item.id === id)
    .remainingSeats,
  0,
);
assertStatus(await req(path, "PATCH", { capacity: 0 }, true), 400);
assertStatus(await req(path, "PATCH", { status: "cancelled" }, true), 200);
assert.equal(
  (await req("/api/classes")).body.classes.some((item) => item.id === id),
  false,
);
console.log(
  "PASS: live local API authorization, validation, draft/publish, concurrent final seat, roster privacy, duplicates, cancellation.",
);
