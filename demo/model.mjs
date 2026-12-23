export function koreaDate(offset = 0) {
  return new Date(Date.now() + (9 + 24 * offset) * 3600000)
    .toISOString()
    .slice(0, 10);
}
export function isUpcoming(c) {
  return (
    c.date + " " + c.time >
    new Date(Date.now() + 9 * 3600000)
      .toISOString()
      .slice(0, 16)
      .replace("T", " ")
  );
}
export const statuses = ["draft", "published", "cancelled"];
export function createClass(state, input) {
  const title = String(input.title ?? "").trim(),
    description = String(input.description ?? "").trim(),
    level = String(input.level ?? "").trim();
  const date = String(input.date ?? ""),
    time = String(input.time ?? ""),
    capacity = Number(input.capacity);
  if (
    title.length < 3 ||
    title.length > 100 ||
    description.length > 1000 ||
    !level ||
    level.length > 50
  )
    throw Error("Check title, level and description.");
  const d = new Date(date + "T00:00:00Z");
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    !Number.isFinite(+d) ||
    d.toISOString().slice(0, 10) !== date ||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)
  )
    throw Error("Enter a valid date and time.");
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 100)
    throw Error("Capacity must be 1–100.");
  const item = {
    id: state.nextId++,
    title,
    description,
    level,
    date,
    time,
    capacity,
    status: "draft",
    registrations: [],
  };
  state.classes.push(item);
  return item;
}
export function setStatus(state, id, status) {
  const c = state.classes.find((c) => c.id === id);
  if (!c || !statuses.includes(status)) throw Error("Invalid class or status.");
  if (status === "published" && !isUpcoming(c))
    throw Error("Choose a future class date and time (KST).");
  c.status = status;
}
export function register(state, id, input) {
  const c = state.classes.find((c) => c.id === id);
  const name = String(input.name ?? "").trim(),
    email = String(input.email ?? "")
      .trim()
      .toLowerCase();
  if (
    name.length < 2 ||
    name.length > 100 ||
    email.length > 254 ||
    !/^\S+@example\.com$/.test(email)
  )
    throw Error("Use a fictional name and an @example.com email.");
  if (!c || c.status !== "published" || !isUpcoming(c))
    throw Error("Class is not open.");
  if (c.registrations.some((r) => r.email === email))
    throw Error("Already registered.");
  if (c.registrations.length >= c.capacity) throw Error("Class is full.");
  const r = { name, email };
  c.registrations.push(r);
  return r;
}
export function seed() {
  const state = { nextId: 1, classes: [] };
  let offset = 2;
  for (const [title, level, time, capacity, description] of [
    [
      "Everyday Korean",
      "Beginner",
      "10:00",
      6,
      "Practice everyday introductions and conversation.",
    ],
    [
      "TOPIK Writing Workshop",
      "Intermediate",
      "14:00",
      3,
      "Develop structured answers and writing confidence.",
    ],
    [
      "Campus Korean",
      "Beginner",
      "16:00",
      1,
      "Useful expressions for campus life.",
    ],
  ]) {
    const c = createClass(state, {
      title,
      level,
      time,
      capacity,
      date: koreaDate(offset++),
      description,
    });
    setStatus(state, c.id, "published");
  }
  return state;
}

export const demoStudent = { name: "Minh Nguyen", email: "minh@example.com" };
export function upgrade(s) {
  s.profile ??= { ...demoStudent };
  s.assignments ??= [];
  s.attendance ??= {};
  s.results ??= [];
  s.saved ??= [];
  s.announcements ??= [];
  s.reviews ??= [];
  s.nextTask ??= 1;
  return s;
}
export function editClass(s, id, input) {
  const c = s.classes.find((x) => x.id === id);
  if (!c) throw Error("Class not found");
  const tmp = { classes: [], nextId: 1 };
  const v = createClass(tmp, input);
  if (v.capacity < c.registrations.length)
    throw Error("Capacity cannot be below enrollment.");
  if (c.status === "published" && !isUpcoming(v))
    throw Error("Published classes must start in the future (KST).");
  for (const k of ["title", "description", "level", "date", "time", "capacity"])
    c[k] = v[k];
}
export function withdraw(s, id, email) {
  const c = s.classes.find((x) => x.id === id);
  if (!c) throw Error("Class not found");
  c.registrations = c.registrations.filter((r) => r.email !== email);
}
export function enrolled(s, id, email = s.profile.email) {
  return !!s.classes.find(
    (c) => c.id === id && c.registrations.some((r) => r.email === email),
  );
}
export function addTask(s, id, input) {
  const c = s.classes.find((x) => x.id === id);
  if (!c || c.status === "cancelled") throw Error("Select an active class.");
  const title = String(input.title || "").trim(),
    question = String(input.question || "").trim();
  const options = [input.a, input.b, input.c].map((x) =>
    String(x || "").trim(),
  );
  const answer = Number(input.answer);
  if (
    !title ||
    !question ||
    options.some((x) => !x) ||
    new Set(options).size !== 3 ||
    !Number.isInteger(answer) ||
    answer < 0 ||
    answer > 2
  )
    throw Error(
      "Enter a title, question, three distinct choices and answer 1–3.",
    );
  const t = {
    id: s.nextTask++,
    classId: id,
    title,
    question,
    options,
    answer,
    submissions: {},
  };
  s.assignments.push(t);
  return t;
}
export function submitTask(s, id, choice) {
  const t = s.assignments.find((x) => x.id === id);
  if (
    !t ||
    !enrolled(s, t.classId) ||
    s.classes.find((c) => c.id === t.classId).status === "cancelled"
  )
    throw Error("Enroll in an active class first.");
  if (!Number.isInteger(choice) || choice < 0 || choice >= t.options.length)
    throw Error("Select an answer.");
  if (Object.hasOwn(t.submissions, s.profile.email))
    throw Error("Already submitted.");
  return (t.submissions[s.profile.email] = {
    score: choice === t.answer ? 100 : 0,
    choice,
    date: new Date().toISOString(),
  });
}
export function markAttendance(s, id, email, value) {
  if (!enrolled(s, id, email)) throw Error("Student not enrolled.");
  if (!["Present", "Absent", "Late"].includes(value))
    throw Error("Invalid attendance.");
  s.attendance[`${id}:${email}`] = value;
}
export function recordQuiz(s, answers, questions) {
  if (
    !questions.length ||
    answers.length !== questions.length ||
    answers.some(
      (a, i) =>
        !Number.isInteger(a) || a < 0 || a >= questions[i].options.length,
    )
  )
    throw Error("Answer every question.");
  const score = Math.round(
    (100 * questions.filter((q, i) => q.answer === answers[i]).length) /
      questions.length,
  );
  const r = { email: s.profile.email, score, date: new Date().toISOString() };
  s.results.push(r);
  return r;
}
export function seededWorkspace() {
  const s = upgrade(seed());
  register(s, s.classes[0].id, s.profile);
  register(s, s.classes[0].id, { name: "Jin Park", email: "jin@example.com" });
  addTask(s, s.classes[0].id, {
    title: "Greetings check",
    question: "Which expression means hello?",
    a: "감사합니다",
    b: "안녕하세요",
    c: "미안합니다",
    answer: 1,
  });
  s.announcements.push({
    classId: s.classes[0].id,
    text: "Welcome! Bring a notebook and practice your introduction.",
  });
  return s;
}
