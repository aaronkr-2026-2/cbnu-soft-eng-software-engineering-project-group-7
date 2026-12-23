import test from "node:test";
import assert from "node:assert/strict";
import {
  isValidDate,
  isValidTime,
  isValidId,
  validateClass,
  validateRegistration,
  koreaNow,
} from "../project/lib/validation.ts";

const valid = {
  title: "Test Korean",
  description: "Practice",
  level: "Beginner",
  classDate: "2099-07-01",
  startTime: "14:30",
  capacity: 8,
  status: "published",
};
test("calendar dates: leap days and invalid dates", () => {
  assert.equal(isValidDate("2028-02-29"), true);
  for (const value of [
    "2026-02-29",
    "2026-04-31",
    "2026-13-01",
    "26-01-01",
    "",
  ])
    assert.equal(isValidDate(value), false);
});
test("time is strict 24-hour HH:mm", () => {
  assert.equal(isValidTime("00:00"), true);
  assert.equal(isValidTime("23:59"), true);
  for (const value of ["24:00", "12:60", "9:00", "", "09:00:00"])
    assert.equal(isValidTime(value), false);
});
test("IDs must be positive canonical integers", () => {
  assert.equal(isValidId("1"), true);
  for (const value of [
    "0",
    "-1",
    "1.5",
    "1e3",
    " 1",
    "001",
    "9007199254740992",
    "",
  ])
    assert.equal(isValidId(value), false);
});
test("valid class is accepted", () => assert.equal(validateClass(valid), null));
test("class title, description and level bounds are enforced", () => {
  assert.ok(validateClass({ ...valid, title: "ab" }));
  assert.ok(validateClass({ ...valid, description: "x".repeat(1001) }));
  assert.ok(validateClass({ ...valid, level: " " }));
});
test("invalid class capacity and status are rejected", () => {
  for (const capacity of [0, 101, 1.5, NaN])
    assert.ok(validateClass({ ...valid, capacity }));
  assert.ok(validateClass({ ...valid, status: "live" }));
});
test("published classes must start in the future in KST", () => {
  assert.ok(validateClass({ ...valid, classDate: "2000-01-01" }));
  assert.equal(
    validateClass({ ...valid, classDate: "2000-01-01", status: "draft" }),
    null,
  );
  assert.match(koreaNow(), /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/);
});
test("registration validates name and email", () => {
  assert.equal(validateRegistration("Kim Minji", "kim@example.invalid"), null);
  for (const email of [
    "no-at",
    "a@b",
    "a b@example.invalid",
    "a".repeat(255) + "@x.io",
  ])
    assert.ok(validateRegistration("Kim", email));
  assert.ok(validateRegistration("K", "kim@example.invalid"));
});
