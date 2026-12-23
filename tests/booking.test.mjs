import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Worker } from "node:worker_threads";
import { RESERVE_SEAT_SQL } from "../project/lib/booking-sql.ts";

const schema = readFileSync(
  new URL("../project/drizzle/0000_aberrant_ultimatum.sql", import.meta.url),
  "utf8",
);
function database(path = ":memory:") {
  const db = new DatabaseSync(path);
  db.exec(schema);
  db.exec(
    readFileSync(
      new URL(
        "../project/drizzle/0001_registration_guard.sql",
        import.meta.url,
      ),
      "utf8",
    ),
  );
  return db;
}
function addClass(
  db,
  { status = "published", capacity = 3, date = "2099-01-01" } = {},
) {
  return Number(
    db
      .prepare(
        "INSERT INTO classes (title,level,class_date,start_time,capacity,status) VALUES ('Test','Beginner',?,'12:00',?,?)",
      )
      .run(date, capacity, status).lastInsertRowid,
  );
}
const book = (db, id, email) =>
  db.prepare(RESERVE_SEAT_SQL).get(id, "Sample Learner", email);
const count = (db, id) =>
  db
    .prepare("SELECT count(*) AS total FROM registrations WHERE class_id=?")
    .get(id).total;
test("successful reservation returns row and occupies one seat", () => {
  const db = database();
  const id = addClass(db);
  const value = book(db, id, "a@example.invalid");
  assert.equal(value.classId, id);
  assert.equal(count(db, id), 1);
  db.close();
});
test("unique email for a class and same email across classes", () => {
  const db = database();
  const first = addClass(db);
  const second = addClass(db);
  assert.ok(book(db, first, "a@example.invalid"));
  assert.equal(book(db, first, "a@example.invalid"), undefined);
  assert.ok(book(db, second, "a@example.invalid"));
  assert.equal(count(db, first), 1);
  db.close();
});
test("draft, cancelled, past and unknown classes reject bookings", () => {
  const db = database();
  for (const id of [
    addClass(db, { status: "draft" }),
    addClass(db, { status: "cancelled" }),
    addClass(db, { date: "2000-01-01" }),
    999,
  ])
    assert.equal(book(db, id, "a@example.invalid"), undefined);
  db.close();
});
test("full class cannot exceed capacity", () => {
  const db = database();
  const id = addClass(db, { capacity: 1 });
  assert.ok(book(db, id, "a@example.invalid"));
  assert.equal(book(db, id, "b@example.invalid"), undefined);
  assert.equal(count(db, id), 1);
  db.close();
});
test("two independent writers compete for the final seat", async () => {
  const dir = mkdtempSync(join(tmpdir(), "klearn-test-"));
  const path = join(dir, "race.sqlite");
  const db = database(path);
  db.exec("PRAGMA journal_mode=WAL;");
  const id = addClass(db, { capacity: 1 });
  db.close();
  const code = `const { parentPort, workerData }=require('node:worker_threads'); const { DatabaseSync }=require('node:sqlite'); const db=new DatabaseSync(workerData.path);db.exec('PRAGMA busy_timeout=5000');parentPort.on('message',()=>{try{const row=db.prepare(workerData.sql).get(workerData.id,'Race learner',workerData.email);parentPort.postMessage({booked:!!row});}catch(e){parentPort.postMessage({error:e.message});}finally{db.close();}});parentPort.postMessage('ready');`;
  const workers = [];
  try {
    for (const email of ["one@example.invalid", "two@example.invalid"])
      workers.push(
        new Worker(code, {
          eval: true,
          workerData: { path, sql: RESERVE_SEAT_SQL, id, email },
        }),
      );
    await Promise.all(
      workers.map(
        (worker) =>
          new Promise((res, rej) => {
            worker.once("message", res);
            worker.once("error", rej);
          }),
      ),
    );
    const results = await Promise.all(
      workers.map(
        (worker) =>
          new Promise((res, rej) => {
            worker.once("message", res);
            worker.once("error", rej);
            worker.postMessage("go");
          }),
      ),
    );
    assert.equal(results.filter((r) => r.booked).length, 1);
    assert.equal(results.filter((r) => r.error).length, 0);
    const check = new DatabaseSync(path);
    assert.equal(count(check, id), 1);
    check.close();
  } finally {
    await Promise.all(workers.map((w) => w.terminate()));
    rmSync(dir, { recursive: true, force: true });
  }
});
