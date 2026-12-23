import * as M from "./model.mjs";
import { words, grammar, questions } from "./content.mjs";
const $ = (id) => document.getElementById(id),
  key = "klearn-hub-demo-v1";
let state;
try {
  state = JSON.parse(localStorage.getItem(key));
  if (!state || !Array.isArray(state.classes)) state = M.seededWorkspace();
} catch {
  state = M.seededWorkspace();
}
M.upgrade(state);
let role = "student",
  page = "Overview",
  search = "",
  level = "All",
  availability = "All",
  sort = "soonest",
  month = M.koreaDate().slice(0, 7),
  selectedDay = M.koreaDate(),
  flash = 0,
  reveal = false,
  handler = null;
const navs = {
  student: [
    "Overview",
    "Explore classes",
    "My classes",
    "Calendar",
    "Learning center",
    "TOPIK practice",
    "Assignments",
    "Announcements",
    "Profile",
  ],
  teacher: [
    "Overview",
    "Manage classes",
    "Students & attendance",
    "Calendar",
    "Assignments",
    "Gradebook",
    "Announcements",
    "Analytics",
  ],
};
function el(tag, text, cls) {
  const e = document.createElement(tag);
  if (text !== undefined) e.textContent = text;
  if (cls) e.className = cls;
  return e;
}
function append(parent, ...children) {
  parent.append(...children);
  return parent;
}
function btn(text, fn, cls = "", disabled = false) {
  const b = el("button", text, cls);
  b.type = "button";
  b.disabled = disabled;
  b.onclick = fn;
  return b;
}
function box(cls = "card") {
  return el("section", undefined, cls);
}
function note(text) {
  $("notice").textContent = text;
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
function change(fn, msg = "Saved.") {
  try {
    fn();
    const ok = save();
    render();
    note(msg + (ok ? "" : " Storage unavailable: session only."));
    return true;
  } catch (e) {
    note(e.message);
    return false;
  }
}
function go(p) {
  page = p;
  search = "";
  level = "All";
  availability = "All";
  sort = "soonest";
  document.body.classList.remove("nav-open");
  note("");
  render();
}
function open(title, fields, fn, submit = "Save") {
  handler = fn;
  $("modal-title").textContent = title;
  $("fields").replaceChildren(...fields);
  $("error").textContent = "";
  $("submit").hidden = !fn;
  $("submit").textContent = submit;
  $("modal").showModal();
}
function field(label, name, type = "text", value = "", options) {
  const l = el("label", label);
  let e;
  if (options) {
    e = el("select");
    for (const [v, t] of options) {
      const o = el("option", t);
      o.value = v;
      e.append(o);
    }
  } else {
    e = el(type === "textarea" ? "textarea" : "input");
    if (type !== "textarea") e.type = type;
  }
  e.name = name;
  e.value = value;
  e.required = name !== "description";
  l.append(e);
  return l;
}
function classForm(c) {
  open(
    c ? "Edit class" : "Create a class",
    [
      field("Class title", "title", "text", c?.title || ""),
      field("Level", "level", "text", c?.level || "Beginner", [
        ["Beginner", "Beginner"],
        ["Intermediate", "Intermediate"],
        ["Advanced", "Advanced"],
      ]),
      field("Description", "description", "textarea", c?.description || ""),
      field("Date", "date", "date", c?.date || M.koreaDate(1)),
      field("Start time (KST)", "time", "time", c?.time || "10:00"),
      field("Capacity (1–100)", "capacity", "number", c?.capacity || 6),
    ],
    (d) => {
      c ? M.editClass(state, c.id, d) : M.createClass(state, d);
      return c ? "Class updated." : "Draft created.";
    },
  );
}
function my() {
  return state.classes.filter((c) => M.enrolled(state, c.id));
}
function active() {
  return state.classes.filter(
    (c) => c.status === "published" && M.isUpcoming(c),
  );
}
function titleOf(id) {
  return state.classes.find((c) => c.id === id)?.title || "Unknown class";
}
function taskList() {
  return state.assignments.filter(
    (t) =>
      role === "teacher" ||
      my().some((c) => c.id === t.classId && c.status !== "cancelled"),
  );
}
function empty(text) {
  return el("p", text, "empty");
}
function section(title, subtitle) {
  return append(
    box("section-title"),
    el("h2", title),
    el("p", subtitle || "", "muted"),
  );
}
function grid(items) {
  return append(box("grid"), ...items);
}
function stats(items) {
  return grid(
    items.map(([n, t]) =>
      append(box("card stat"), el("small", t), el("strong", String(n))),
    ),
  );
}
function dateLabel(date) {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(date + "T12:00:00Z"));
}
function ics(c) {
  const stamp =
    new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const start =
    new Date(c.date + "T" + c.time + ":00+09:00")
      .toISOString()
      .replace(/[-:]/g, "")
      .split(".")[0] + "Z";
  const safe = c.title
    .replaceAll("\\", "\\\\")
    .replaceAll("\n", "\\n")
    .replaceAll(",", "\\,")
    .replaceAll(";", "\\;");
  const url = URL.createObjectURL(
    new Blob(
      [
        [
          "BEGIN:VCALENDAR",
          "VERSION:2.0",
          "PRODID:-//K-Learn Hub//EN",
          "BEGIN:VEVENT",
          "UID:class-" + c.id + "@klearn",
          "DTSTAMP:" + stamp,
          "DTSTART:" + start,
          "SUMMARY:" + safe,
          "END:VEVENT",
          "END:VCALENDAR",
          "",
        ].join("\r\n"),
      ],
      { type: "text/calendar;charset=utf-8" },
    ),
  );
  const a = el("a");
  a.href = url;
  a.download = "klearn-class-" + c.id + ".ics";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function classCard(c, teacher = false) {
  const a = box("card course-card"),
    booked = M.enrolled(state, c.id),
    seats = c.capacity - c.registrations.length,
    closed = !M.isUpcoming(c);
  const banner = append(
    box("course-banner " + c.level.toLowerCase()),
    el("strong", "한"),
    el("span", c.level, "tag"),
  );
  const status =
    c.status === "published"
      ? closed
        ? "Completed"
        : seats === 0
          ? "Class full"
          : seats <= 2
            ? "Few seats left"
            : "Open for booking"
      : c.status[0].toUpperCase() + c.status.slice(1);
  const content = append(
    box("course-content"),
    el("span", status, "state-tag " + (seats === 0 ? "full" : c.status)),
    el("h3", c.title),
    el("p", c.description || "Korean language class.", "muted"),
    el("p", dateLabel(c.date) + " · " + c.time + " KST", "course-meta"),
    append(
      box("seat-meta"),
      el("span", "Seats available"),
      el("strong", seats + " / " + c.capacity),
    ),
  );
  const progress = el("progress");
  progress.max = c.capacity;
  progress.value = c.registrations.length;
  progress.setAttribute("aria-label", "Enrollment");
  content.append(progress);
  const actions = box("actions");
  if (teacher) {
    actions.append(
      btn("Edit", () => classForm(c)),
      btn("Roster", () => roster(c)),
    );
    if (c.status === "draft")
      actions.append(
        btn(
          "Publish",
          () =>
            change(() => M.setStatus(state, c.id, "published"), "Published."),
          "primary",
          closed,
        ),
      );
    if (c.status === "published" && !closed)
      actions.append(
        btn("Cancel class", () => {
          if (confirm("Cancel this class?"))
            change(
              () => M.setStatus(state, c.id, "cancelled"),
              "Class cancelled.",
            );
        }),
      );
  } else {
    if (booked) {
      if (!closed && c.status === "published")
        actions.append(
          btn("Withdraw", () => {
            if (confirm("Withdraw from this class?"))
              change(
                () => M.withdraw(state, c.id, state.profile.email),
                "Registration removed.",
              );
          }),
        );
      if (c.status === "published")
        actions.append(btn("Calendar", () => ics(c)));
    } else
      actions.append(
        btn(
          seats === 0 ? "Full" : closed ? "Completed" : "Enroll now",
          () =>
            change(
              () => M.register(state, c.id, state.profile),
              "Enrollment confirmed.",
            ),
          "primary",
          c.status !== "published" || seats <= 0 || closed,
        ),
      );
    if (booked && c.status === "published")
      actions.append(
        btn("Review", () =>
          open(
            "Review class",
            [
              field(
                "Rating",
                "rating",
                "text",
                "5",
                [1, 2, 3, 4, 5].map((n) => [String(n), n + " / 5"]),
              ),
              field("Feedback", "feedback", "textarea"),
            ],
            (d) => {
              state.reviews = state.reviews.filter(
                (r) => !(r.classId === c.id && r.email === state.profile.email),
              );
              state.reviews.push({
                classId: c.id,
                email: state.profile.email,
                rating: Number(d.rating),
                feedback: d.feedback,
              });
              return "Review saved.";
            },
          ),
        ),
      );
  }
  content.append(actions);
  a.append(banner, content);
  return a;
}
function roster(c) {
  const rows = c.registrations.map((r) => el("p", r.name + " · " + r.email));
  open(
    "Roster · " + c.title,
    rows.length ? rows : [empty("No students yet.")],
    null,
  );
}
function classGrid(rows, teacher = false) {
  return rows.length
    ? grid(rows.map((c) => classCard(c, teacher)))
    : empty("No matching classes.");
}
function filterBar() {
  const bar = box("toolbar");
  const input = el("input");
  input.placeholder = "Search classes…";
  input.setAttribute("aria-label", "Search classes");
  input.value = search;
  input.oninput = () => {
    search = input.value;
    drawClasses();
  };
  const makeSelect = (label, options, value, change) => {
    const e = el("select");
    e.setAttribute("aria-label", label);
    for (const [v, t] of options) {
      const o = el("option", t);
      o.value = v;
      e.append(o);
    }
    e.value = value;
    e.onchange = () => {
      change(e.value);
      drawClasses();
    };
    return e;
  };
  bar.append(
    input,
    makeSelect(
      "Filter level",
      [
        ["All", "All levels"],
        ...["Beginner", "Intermediate", "Advanced"].map((l) => [l, l]),
      ],
      level,
      (v) => (level = v),
    ),
    makeSelect(
      "Filter availability",
      [
        ["All", role === "teacher" ? "All statuses" : "All availability"],
        ["open", "Seats available"],
        ...(role === "teacher"
          ? ["draft", "published", "cancelled"].map((v) => [
              v,
              v[0].toUpperCase() + v.slice(1),
            ])
          : [["full", "Full"]]),
      ],
      availability,
      (v) => (availability = v),
    ),
    makeSelect(
      "Sort classes",
      [
        ["soonest", "Soonest first"],
        ["title", "Title A–Z"],
        ["seats", "Most seats"],
      ],
      sort,
      (v) => (sort = v),
    ),
  );
  if (role === "teacher")
    bar.append(btn("+ Create class", () => classForm(), "primary"));
  return bar;
}
function drawClasses() {
  const rows = (role === "teacher" ? state.classes : active())
    .filter(
      (c) =>
        (level === "All" || c.level === level) &&
        `${c.title} ${c.description}`
          .toLowerCase()
          .includes(search.toLowerCase()) &&
        (availability === "All" ||
          (availability === "open"
            ? c.status === "published" &&
              M.isUpcoming(c) &&
              c.registrations.length < c.capacity
            : availability === "full"
              ? c.registrations.length === c.capacity
              : c.status === availability)),
    )
    .sort((a, b) =>
      sort === "title"
        ? a.title.localeCompare(b.title)
        : sort === "seats"
          ? b.capacity -
            b.registrations.length -
            (a.capacity - a.registrations.length)
          : (a.date + a.time).localeCompare(b.date + b.time),
    );
  $("class-results").replaceChildren(
    el("p", rows.length + " classes found", "muted"),
    classGrid(rows, role === "teacher"),
  );
}
function overview() {
  const root = box("stack");
  const heroText = append(
    box("hero-content"),
    el(
      "h2",
      role === "student"
        ? "안녕하세요, " + state.profile.name + "!"
        : "Teaching overview",
    ),
    el(
      "p",
      role === "student"
        ? "Find classes, practice Korean, and track your progress."
        : "Manage classes, students, and learning activities.",
    ),
    btn(
      role === "student" ? "Explore classes" : "Create a class",
      () => (role === "student" ? go("Explore classes") : classForm()),
      "primary",
    ),
  );
  root.append(
    append(
      box("hero"),
      heroText,
      append(
        box("hero-illustration"),
        el("span", "안녕"),
        el("span", "배우다"),
      ),
    ),
  );
  const results = state.results.filter((r) => r.email === state.profile.email);
  root.append(
    role === "student"
      ? stats([
          [my().length, "My classes"],
          [
            taskList().filter((t) => !t.submissions[state.profile.email])
              .length,
            "Pending assignments",
          ],
          [
            results.length
              ? Math.round(
                  results.reduce((a, r) => a + r.score, 0) / results.length,
                ) + "%"
              : "—",
            "Practice average",
          ],
          [state.saved.length, "Saved words"],
        ])
      : stats([
          [state.classes.length, "Total classes"],
          [active().length, "Upcoming classes"],
          [
            state.classes.reduce((a, c) => a + c.registrations.length, 0),
            "Enrollments",
          ],
          [state.assignments.length, "Assignments"],
        ]),
  );
  root.append(
    section(role === "student" ? "Your classes" : "Upcoming classes"),
    classGrid(role === "student" ? my() : active(), role === "teacher"),
  );
  root.append(section("Latest announcements"), announcements(false));
  return root;
}
function calendar() {
  const rows = (
    role === "teacher"
      ? state.classes.filter((c) => c.status !== "cancelled")
      : my()
  )
    .slice()
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const d = new Date(month + "-01T00:00:00Z"),
    year = d.getUTCFullYear(),
    m = d.getUTCMonth(),
    offset = (d.getUTCDay() + 6) % 7,
    days = new Date(Date.UTC(year, m + 1, 0)).getUTCDate();
  const shift = (delta) => {
    month = new Date(Date.UTC(year, m + delta, 1)).toISOString().slice(0, 7);
    selectedDay = month + "-01";
    render();
  };
  const grid = box("month-grid");
  for (const day of ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"])
    grid.append(el("span", day));
  for (let i = 0; i < offset; i++) grid.append(el("span", ""));
  for (let i = 1; i <= days; i++) {
    const day = month + "-" + String(i).padStart(2, "0"),
      count = rows.filter((c) => c.date === day).length;
    const b = btn(String(i), () => {
      selectedDay = day;
      render();
    });
    b.setAttribute("aria-pressed", String(day === selectedDay));
    b.setAttribute("aria-label", day + ", " + count + " classes");
    if (count)
      b.append(el("small", count + " class" + (count === 1 ? "" : "es")));
    grid.append(b);
  }
  const cal = append(
    box("card"),
    append(
      box("month-head"),
      el(
        "h2",
        new Intl.DateTimeFormat("en-US", {
          month: "long",
          year: "numeric",
          timeZone: "UTC",
        }).format(d),
      ),
      append(
        box("actions"),
        btn("‹", () => shift(-1)),
        btn("›", () => shift(1)),
      ),
    ),
    grid,
  );
  cal
    .querySelectorAll("button")[0]
    .setAttribute("aria-label", "Previous month");
  cal.querySelectorAll("button")[1].setAttribute("aria-label", "Next month");
  const entries = box("card");
  entries.append(el("h2", dateLabel(selectedDay)));
  const list = rows.filter((c) => c.date === selectedDay);
  for (const c of list)
    entries.append(
      append(
        box("day-entry"),
        el("h3", c.title),
        el("p", c.time + " KST · " + c.level + " · " + c.status),
        btn("Add to calendar", () => ics(c)),
      ),
    );
  if (!list.length) entries.append(empty("No scheduled classes."));
  return append(box("month-layout"), cal, entries);
}
function learning() {
  const root = box("stack");
  const w = words[flash];
  const card = append(
    box("flash"),
    el("small", `FLASHCARD ${flash + 1} / ${words.length}`),
    el("h2", w[0]),
    el("p", reveal ? `${w[1]} · ${w[2]}` : "Recall the meaning, then reveal."),
    el("p", reveal ? w[3] : ""),
    append(
      box("actions"),
      btn("Previous", () => {
        flash = (flash + words.length - 1) % words.length;
        reveal = false;
        render();
      }),
      btn(
        reveal ? "Hide answer" : "Reveal answer",
        () => {
          reveal = !reveal;
          render();
        },
        "primary",
      ),
      btn("Next", () => {
        flash = (flash + 1) % words.length;
        reveal = false;
        render();
      }),
      btn(state.saved.includes(w[0]) ? "Remove saved" : "Save word", () =>
        change(() => {
          state.saved = state.saved.includes(w[0])
            ? state.saved.filter((x) => x !== w[0])
            : [...state.saved, w[0]];
        }),
      ),
    ),
  );
  root.append(
    card,
    section("Vocabulary notebook", "English and Vietnamese meanings"),
    grid(
      words
        .filter((x) => state.saved.includes(x[0]))
        .map((x) =>
          append(
            box(),
            el("h3", x[0]),
            el("p", x[1] + " · " + x[2]),
            btn("Remove", () =>
              change(() => {
                state.saved = state.saved.filter((k) => k !== x[0]);
              }),
            ),
          ),
        ),
    ),
  );
  if (!state.saved.length)
    root.append(empty("Save a flashcard to start your notebook."));
  root.append(
    section("Grammar essentials"),
    grid(
      grammar.map((g) =>
        append(
          box(),
          el("h3", g[0]),
          el("p", g[1]),
          el("strong", g[2]),
          el("p", g[3], "muted"),
        ),
      ),
    ),
  );
  return root;
}
function quiz() {
  const form = el("form");
  form.className = "stack";
  questions.forEach((q, i) => {
    const f = el("fieldset");
    f.className = "card";
    f.append(el("legend", `${i + 1}. ${q.question}`));
    q.options.forEach((o, j) => {
      const l = el("label", undefined, "choice"),
        r = el("input");
      r.type = "radio";
      r.name = "q" + i;
      r.value = j;
      r.required = true;
      l.append(r, el("span", o));
      f.append(l);
    });
    form.append(f);
  });
  const submit = el("button", "Submit practice", "primary");
  form.append(submit);
  form.onsubmit = (e) => {
    e.preventDefault();
    const data = new FormData(form);
    try {
      const answers = questions.map((_, i) => Number(data.get("q" + i)));
      const r = M.recordQuiz(state, answers, questions);
      save();
      render();
      open(
        `Practice result · ${r.score}%`,
        questions.map((q, i) =>
          append(
            box(),
            el("strong", q.question),
            el(
              "p",
              `${answers[i] === q.answer ? "Correct" : "Incorrect"} · Answer: ${q.options[q.answer]}`,
            ),
          ),
        ),
        null,
      );
    } catch (err) {
      note(err.message);
    }
  };
  return append(
    box("stack"),
    section(
      "TOPIK-style practice",
      "Original beginner practice questions; not an official TOPIK exam.",
    ),
    form,
    section("Your recent scores"),
    ...state.results
      .filter((r) => r.email === state.profile.email)
      .slice(-5)
      .reverse()
      .map((r) => el("p", `${r.date.slice(0, 10)} · ${r.score}%`)),
  );
}
function assignment() {
  const root = box("stack");
  if (role === "teacher")
    root.append(
      btn(
        "+ Create assignment",
        () => {
          const cs = state.classes.filter((c) => c.status !== "cancelled");
          if (!cs.length) return note("Create a class first.");
          open(
            "Create auto-graded assignment",
            [
              field(
                "Class",
                "classId",
                "text",
                String(cs[0].id),
                cs.map((c) => [String(c.id), c.title]),
              ),
              field("Title", "title"),
              field("Question", "question", "textarea"),
              field("Choice 1", "a"),
              field("Choice 2", "b"),
              field("Choice 3", "c"),
              field("Correct answer", "answer", "text", "0", [
                ["0", "1"],
                ["1", "2"],
                ["2", "3"],
              ]),
            ],
            (d) => {
              M.addTask(state, Number(d.classId), d);
              return "Assignment created.";
            },
          );
        },
        "primary",
      ),
    );
  for (const t of taskList()) {
    const a = append(
      box(),
      el("small", titleOf(t.classId), "tag"),
      el("h3", t.title),
      el("p", t.question),
    );
    if (role === "teacher")
      a.append(el("p", `${Object.keys(t.submissions).length} submissions`));
    else if (t.submissions[state.profile.email])
      a.append(
        el(
          "strong",
          `Submitted · ${t.submissions[state.profile.email].score}%`,
        ),
      );
    else
      a.append(
        btn(
          "Start assignment",
          () =>
            open(
              t.title,
              [
                field(
                  t.question,
                  "choice",
                  "text",
                  "0",
                  t.options.map((o, i) => [String(i), o]),
                ),
              ],
              (d) =>
                `Submitted · Score ${M.submitTask(state, t.id, Number(d.choice)).score}%`,
              "Submit",
            ),
          "primary",
        ),
      );
    root.append(a);
  }
  if (!taskList().length) root.append(empty("No assignments yet."));
  return root;
}
function downloadCsv() {
  const rows = [
    ["Class", "Name", "Email", "Attendance"],
    ...state.classes.flatMap((c) =>
      c.registrations.map((r) => [
        c.title,
        r.name,
        r.email,
        state.attendance[`${c.id}:${r.email}`] || "Not marked",
      ]),
    ),
  ];
  const quote = (v) =>
    '"' +
    String(v)
      .replace(/^(?:[\s]*[=+@-]|[\t\r\n])/, "'$&")
      .replaceAll('"', '""') +
    '"';
  const url = URL.createObjectURL(
    new Blob(["\ufeff" + rows.map((r) => r.map(quote).join(",")).join("\n")], {
      type: "text/csv;charset=utf-8",
    }),
  );
  const a = el("a");
  a.href = url;
  a.download = "klearn-roster.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function attendance() {
  const root = append(
    box("stack"),
    btn("Export roster CSV", downloadCsv, "primary"),
  );
  for (const c of state.classes) {
    const a = append(box(), el("h3", c.title));
    for (const r of c.registrations) {
      const row = append(
        box("schedule"),
        el("strong", r.name),
        el("small", r.email),
      );
      const s = el("select");
      s.setAttribute("aria-label", `Attendance for ${r.name}`);
      for (const v of ["Not marked", "Present", "Absent", "Late"]) {
        const o = el("option", v);
        o.value = v;
        o.disabled = v === "Not marked";
        s.append(o);
      }
      s.value = state.attendance[`${c.id}:${r.email}`] || "Not marked";
      s.onchange = () =>
        change(
          () => M.markAttendance(state, c.id, r.email, s.value),
          "Attendance saved.",
        );
      row.append(s);
      a.append(row);
    }
    if (!c.registrations.length) a.append(empty("No enrolled students."));
    root.append(a);
  }
  return root;
}
function gradebook() {
  return append(
    box("stack"),
    section("Gradebook", "Auto-graded assignment results"),
    ...state.assignments.map((t) =>
      append(
        box(),
        el("h3", t.title),
        el("p", titleOf(t.classId)),
        ...Object.entries(t.submissions).map(([email, r]) =>
          el("p", `${email} · ${r.score}%`),
        ),
        ...(Object.keys(t.submissions).length
          ? []
          : [empty("No submissions yet.")]),
      ),
    ),
  );
}
function announcements(edit = true) {
  const root = box("stack");
  if (role === "teacher" && edit)
    root.append(
      btn(
        "+ Post announcement",
        () => {
          const cs = state.classes;
          if (!cs.length) return note("Create a class first.");
          open(
            "New announcement",
            [
              field(
                "Class",
                "classId",
                "text",
                String(cs[0].id),
                cs.map((c) => [String(c.id), c.title]),
              ),
              field("Message", "text", "textarea"),
            ],
            (d) => {
              if (!d.text.trim()) throw Error("Enter a message.");
              state.announcements.push({
                classId: Number(d.classId),
                text: d.text.trim(),
              });
              return "Announcement posted.";
            },
          );
        },
        "primary",
      ),
    );
  const rows = state.announcements.filter(
    (a) => role === "teacher" || my().some((c) => c.id === a.classId),
  );
  root.append(
    ...rows
      .slice()
      .reverse()
      .map((a) =>
        append(box(), el("small", titleOf(a.classId), "tag"), el("p", a.text)),
      ),
  );
  if (!rows.length) root.append(empty("No announcements."));
  return root;
}
function analytics() {
  const root = box("stack");
  root.append(
    section("Enrollment analytics"),
    ...state.classes.map((c) => {
      const p = el("progress");
      p.max = c.capacity;
      p.value = c.registrations.length;
      return append(
        box(),
        el("h3", c.title),
        el(
          "p",
          `${c.registrations.length}/${c.capacity} seats · ${Math.round((c.registrations.length / c.capacity) * 100)}%`,
        ),
        p,
      );
    }),
  );
  root.append(
    section("Student feedback"),
    ...state.reviews.map((r) =>
      append(
        box(),
        el("h3", titleOf(r.classId)),
        el("strong", `${r.rating}/5`),
        el("p", r.feedback),
      ),
    ),
  );
  if (!state.reviews.length) root.append(empty("No reviews yet."));
  return root;
}
function profile() {
  return append(
    box(),
    el("h2", state.profile.name),
    el("p", state.profile.email),
    el(
      "p",
      "Demo profile: email stays fixed to preserve enrollment and grades.",
      "muted",
    ),
    btn(
      "Edit display name",
      () =>
        open(
          "Edit profile",
          [field("Display name", "name", "text", state.profile.name)],
          (d) => {
            const n = d.name.trim();
            if (n.length < 2 || n.length > 100)
              throw Error("Enter 2–100 characters.");
            state.profile.name = n;
            for (const c of state.classes)
              for (const r of c.registrations)
                if (r.email === state.profile.email) r.name = n;
            return "Profile updated.";
          },
        ),
      "primary",
    ),
  );
}
function render() {
  for (const r of ["student", "teacher"])
    $(r).setAttribute("aria-pressed", String(role === r));
  $("heading").textContent = page;
  $("breadcrumb-page").textContent = page;
  $("role-crumb").textContent = role === "teacher" ? "Teacher" : "Student";
  $("role-name").textContent =
    role === "teacher" ? "Teacher workspace" : "Student workspace";
  $("today-label").textContent = dateLabel(M.koreaDate()) + " · KST";
  $("page-subtitle").textContent =
    {
      Overview:
        role === "teacher"
          ? "Stay on top of classes and student activity."
          : "Your learning progress and next classes.",
      "Explore classes": "Choose a class by level and availability.",
      "Manage classes": "Create, publish and update your classes.",
      "My classes": "Manage your enrollments and upcoming sessions.",
      Calendar: "View your classes by date. All times are KST.",
      "Learning center": "Practice vocabulary, review grammar and save words.",
      "TOPIK practice":
        "Check your understanding with original practice questions.",
      Assignments: "Manage class assignments and submissions.",
      "Students & attendance": "View learner rosters and record attendance.",
      Gradebook: "Review scored submissions.",
      Announcements: "Class updates and reminders.",
      Analytics: "Enrollment and student feedback.",
      Profile: "Manage your local demonstration profile.",
    }[page] || "";
  $("side-avatar").textContent = role === "teacher" ? "T" : "S";
  $("avatar").textContent =
    role === "teacher" ? "T" : state.profile.name.slice(0, 2).toUpperCase();
  $("nav").replaceChildren(
    ...navs[role].map((p, i) => {
      const b = btn(
        ["◫", "▤", "▣", "◷", "✎", "◇", "✓", "◉", "○"][i] + "  " + p,
        () => go(p),
        p === page ? "selected" : "",
      );
      if (p === page) b.setAttribute("aria-current", "page");
      return b;
    }),
  );
  let body;
  switch (page) {
    case "Overview":
      body = overview();
      break;
    case "Explore classes":
    case "Manage classes":
      body = append(box("stack"), filterBar(), el("div"));
      body.lastChild.id = "class-results";
      break;
    case "My classes":
      body = classGrid(my());
      break;
    case "Calendar":
      body = calendar();
      break;
    case "Learning center":
      body = learning();
      break;
    case "TOPIK practice":
      body = quiz();
      break;
    case "Assignments":
      body = assignment();
      break;
    case "Students & attendance":
      body = attendance();
      break;
    case "Gradebook":
      body = gradebook();
      break;
    case "Announcements":
      body = announcements();
      break;
    case "Analytics":
      body = analytics();
      break;
    case "Profile":
      body = profile();
      break;
  }
  $("content").replaceChildren(body);
  if ($("class-results")) drawClasses();
}
$("form").onsubmit = (e) => {
  e.preventDefault();
  if (!handler) return;
  try {
    const msg = handler(Object.fromEntries(new FormData(e.currentTarget)));
    const ok = save();
    $("modal").close();
    render();
    note(msg + (ok ? "" : " Storage unavailable."));
  } catch (err) {
    $("error").textContent = err.message;
  }
};
$("close").onclick = () => $("modal").close();
for (const r of ["student", "teacher"])
  $(r).onclick = () => {
    role = r;
    go("Overview");
  };
$("reset").onclick = () => {
  if (confirm("Reset all local demo data?")) {
    state = M.seededWorkspace();
    save();
    go("Overview");
    note("Demo reset.");
  }
};
$("theme").onclick = () => {
  document.documentElement.classList.toggle("dark");
  try {
    localStorage.setItem(
      "klearn-theme",
      document.documentElement.classList.contains("dark") ? "dark" : "light",
    );
  } catch {}
};
$("open-nav").onclick = () => document.body.classList.add("nav-open");
$("close-nav").onclick = $("nav-backdrop").onclick = () =>
  document.body.classList.remove("nav-open");
try {
  if (localStorage.getItem("klearn-theme") === "dark")
    document.documentElement.classList.add("dark");
} catch {}
render();
