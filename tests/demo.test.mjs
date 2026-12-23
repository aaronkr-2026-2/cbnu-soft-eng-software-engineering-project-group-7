import test from "node:test";
import assert from "node:assert/strict";
import { createClass, setStatus, register, seed } from "../demo/model.mjs";
const input = {
  title: "Test class",
  level: "Beginner",
  date: "2099-12-15",
  time: "10:00",
  capacity: 1,
};
const student = { name: "Demo Student", email: "student@example.com" };
const setup = () => {
  const s = { nextId: 1, classes: [] };
  return [s, createClass(s, input)];
};
test("draft is default", () => {
  const [s, c] = setup();
  assert.equal(c.status, "draft");
  assert.equal(s.classes.length, 1);
});
test("invalid date rejected", () =>
  assert.throws(() =>
    createClass({ nextId: 1, classes: [] }, { ...input, date: "2026-02-30" }),
  ));
test("invalid time and capacity rejected", () => {
  for (const fields of [{ time: "25:00" }, { capacity: 0 }, { capacity: 1.5 }])
    assert.throws(() =>
      createClass({ nextId: 1, classes: [] }, { ...input, ...fields }),
    );
});
test("draft cannot accept bookings", () => {
  const [s, c] = setup();
  assert.throws(() => register(s, c.id, student), /not open/);
});
test("publish and reserve last seat", () => {
  const [s, c] = setup();
  setStatus(s, c.id, "published");
  register(s, c.id, student);
  assert.equal(c.registrations.length, 1);
  assert.throws(
    () =>
      register(s, c.id, { name: "Other Student", email: "other@example.com" }),
    /full/,
  );
});
test("duplicate email case insensitive", () => {
  const s = seed(),
    c = s.classes[0];
  register(s, c.id, student);
  assert.throws(
    () => register(s, c.id, { ...student, email: "STUDENT@example.com" }),
    /Already/,
  );
});
test("cancel blocks booking", () => {
  const [s, c] = setup();
  setStatus(s, c.id, "cancelled");
  assert.throws(() => register(s, c.id, student), /not open/);
});
test("reject real email domain", () => {
  const s = seed();
  assert.throws(() =>
    register(s, s.classes[0].id, { name: "Demo", email: "person@gmail.com" }),
  );
});
test("serialized state retains roster", () => {
  const s = seed();
  register(s, s.classes[0].id, student);
  assert.deepEqual(JSON.parse(JSON.stringify(s)), s);
});
import {
  seededWorkspace,
  editClass,
  withdraw,
  enrolled,
  addTask,
  submitTask,
  markAttendance,
  recordQuiz,
  upgrade,
} from "../demo/model.mjs";
import { questions } from "../demo/content.mjs";
test("seed workspace has enrollment and assignment", () => {
  const s = seededWorkspace();
  assert.ok(enrolled(s, 1));
  assert.equal(s.assignments.length, 1);
});
test("upgrade preserves existing classes", () => {
  const s = seed();
  assert.equal(upgrade(s).classes.length, 3);
});
test("edit protects existing seats", () => {
  const s = seededWorkspace();
  assert.throws(() => editClass(s, 1, { ...s.classes[0], capacity: 1 }));
  editClass(s, 1, { ...s.classes[0], title: "Edited class" });
  assert.equal(s.classes[0].title, "Edited class");
});
test("withdraw frees seat", () => {
  const s = seededWorkspace();
  withdraw(s, 1, s.profile.email);
  assert.equal(enrolled(s, 1), false);
});
test("assignment validates choices", () => {
  const s = seededWorkspace();
  assert.throws(() =>
    addTask(s, 1, {
      title: "Test",
      question: "Q",
      a: "A",
      b: "A",
      c: "C",
      answer: 0,
    }),
  );
});
test("assignment grades and rejects duplicate", () => {
  const s = seededWorkspace();
  assert.equal(submitTask(s, 1, 1).score, 100);
  assert.throws(() => submitTask(s, 1, 0));
});
test("non-enrolled student cannot submit", () => {
  const s = seededWorkspace();
  withdraw(s, 1, s.profile.email);
  assert.throws(() => submitTask(s, 1, 1));
});
test("attendance requires enrollment", () => {
  const s = seededWorkspace();
  markAttendance(s, 1, s.profile.email, "Present");
  assert.equal(s.attendance["1:" + s.profile.email], "Present");
  assert.throws(() => markAttendance(s, 2, s.profile.email, "Present"));
});
test("quiz scores and records history", () => {
  const s = seededWorkspace();
  assert.equal(
    recordQuiz(
      s,
      questions.map((q) => q.answer),
      questions,
    ).score,
    100,
  );
  assert.equal(s.results.length, 1);
  assert.throws(() => recordQuiz(s, [], questions));
});

test("past draft cannot be published", () => {
  const s = { classes: [], nextId: 1 };
  const c = createClass(s, { ...input, date: "2000-01-01" });
  assert.throws(() => setStatus(s, c.id, "published"), /future/);
});
