import { isUpcoming, validateClass, validateRegistration, type ClassInput } from "./validation";

export type ClassItem = ClassInput & {
  id: number;
  registrationCount: number;
  remainingSeats: number;
};
export type Registration = {
  id: number;
  classId: number;
  studentName: string;
  studentEmail: string;
  createdAt: string;
};
export type Booking = {
  id: number;
  classId: number;
  title: string;
  classDate: string;
  startTime: string;
};
type DemoState = { classes: (ClassInput & { id: number })[]; registrations: Registration[] };
const STORAGE = "klearn-demo-v2";
const BOOKING_STORAGE = "klearn-bookings-v2";
export const demoDate = (offset: number) =>
  new Date(Date.now() + (9 + offset * 24) * 3600_000).toISOString().slice(0, 10);

function seed(): DemoState {
  const definitions: [string, string, string, number, string, number, number][] = [
    [
      "Everyday Korean Conversation",
      "Practice introductions, ordering food, and practical phrases for daily life in Korea.",
      "Beginner",
      1,
      "10:00",
      12,
      5,
    ],
    [
      "TOPIK I Preparation",
      "Build reading and listening confidence with guided exam-style exercises.",
      "TOPIK I",
      2,
      "14:00",
      10,
      8,
    ],
    [
      "Korean Grammar in Context",
      "Use essential sentence patterns naturally in conversations and short written tasks.",
      "Intermediate",
      3,
      "16:30",
      16,
      7,
    ],
    [
      "Hangul & Pronunciation",
      "Master Korean vowels, consonants, and sound changes through speaking practice.",
      "Beginner",
      4,
      "11:00",
      8,
      8,
    ],
    [
      "Academic Korean Writing",
      "Develop structured paragraphs and formal expressions for university life.",
      "Advanced",
      6,
      "15:00",
      12,
      3,
    ],
    [
      "TOPIK II Reading Lab",
      "Explore longer reading passages and build vocabulary for the TOPIK II exam.",
      "TOPIK II",
      8,
      "13:00",
      14,
      4,
    ],
  ];
  const classes = definitions.map(
    ([title, description, level, offset, startTime, capacity], i) => ({
      id: i + 1,
      title,
      description,
      level,
      classDate: demoDate(offset),
      startTime,
      capacity,
      status: "published" as const,
    }),
  );
  const registrations: Registration[] = [];
  for (const [i, definition] of definitions.entries()) {
    for (let n = 0; n < definition[6]; n++) {
      registrations.push({
        id: registrations.length + 1,
        classId: i + 1,
        studentName: `Sample learner ${n + 1}`,
        studentEmail: `learner${i + 1}.${n + 1}@example.invalid`,
        createdAt: new Date().toISOString(),
      });
    }
  }
  return {
    classes: [
      ...classes,
      {
        id: 7,
        title: "Korean Culture Workshop",
        description: "Explore etiquette and everyday culture.",
        level: "All levels",
        classDate: demoDate(10),
        startTime: "14:00",
        capacity: 15,
        status: "draft",
      },
    ],
    registrations,
  };
}
function readDemo(): DemoState {
  const raw = localStorage.getItem(STORAGE);
  if (raw) {
    try {
      return JSON.parse(raw) as DemoState;
    } catch {
      /* Recover corrupt sample data. */
    }
  }
  const data = seed();
  localStorage.setItem(STORAGE, JSON.stringify(data));
  return data;
}
function saveDemo(data: DemoState) {
  localStorage.setItem(STORAGE, JSON.stringify(data));
}
function withCounts(item: DemoState["classes"][number], data: DemoState): ClassItem {
  const registrationCount = data.registrations.filter((entry) => entry.classId === item.id).length;
  return {
    ...item,
    registrationCount,
    remainingSeats: Math.max(0, item.capacity - registrationCount),
  };
}
export function getBookings(demo: boolean): Booking[] {
  try {
    return JSON.parse(
      localStorage.getItem(BOOKING_STORAGE + (demo ? "-demo" : "-live")) || "[]",
    ) as Booking[];
  } catch {
    return [];
  }
}
export function recordBooking(demo: boolean, booking: Booking) {
  const items = getBookings(demo).filter((item) => item.id !== booking.id);
  localStorage.setItem(
    BOOKING_STORAGE + (demo ? "-demo" : "-live"),
    JSON.stringify([...items, booking]),
  );
}
export function resetDemo() {
  localStorage.removeItem(STORAGE);
  localStorage.removeItem(BOOKING_STORAGE + "-demo");
}
async function request<T>(path: string, method = "GET", body?: unknown, key?: string): Promise<T> {
  const response = await fetch(path, {
    method,
    headers: {
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(key ? { Authorization: `Bearer ${key}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(12000),
    cache: "no-store",
  });
  const data = (await response.json()) as { error?: string };
  if (!response.ok) throw new Error(data.error || "Request failed.");
  return data as T;
}
export function createService(demo: boolean) {
  return {
    async list(teacher: boolean, key?: string): Promise<ClassItem[]> {
      if (!demo)
        return (
          await request<{ classes: ClassItem[] }>(
            `/api/classes${teacher ? "?view=teacher" : ""}`,
            "GET",
            undefined,
            key,
          )
        ).classes;
      const data = readDemo();
      return data.classes
        .filter((item) => teacher || (item.status === "published" && isUpcoming(item)))
        .map((item) => withCounts(item, data));
    },
    async save(payload: ClassInput, id?: number, key?: string) {
      const error = validateClass(payload);
      if (error) throw new Error(error);
      if (!demo)
        return request(
          id ? `/api/classes/${id}` : "/api/classes",
          id ? "PATCH" : "POST",
          payload,
          key,
        );
      const data = readDemo();
      const current = data.classes.find((item) => item.id === id);
      if (id && !current) throw new Error("Class not found.");
      if (current && withCounts(current, data).registrationCount > payload.capacity)
        throw new Error("Capacity cannot be below existing registrations.");
      if (current) Object.assign(current, payload);
      else
        data.classes.push({
          ...payload,
          id: Math.max(0, ...data.classes.map((item) => item.id)) + 1,
        });
      saveDemo(data);
    },
    async register(item: ClassItem, name: string, email: string): Promise<Booking> {
      name = name.trim();
      email = email.trim().toLowerCase();
      const error = validateRegistration(name, email);
      if (error) throw new Error(error);
      if (!demo) {
        const result = await request<{ registration: Registration }>(
          `/api/classes/${item.id}/registrations`,
          "POST",
          { name, email },
        );
        return {
          id: result.registration.id,
          classId: item.id,
          title: item.title,
          classDate: item.classDate,
          startTime: item.startTime,
        };
      }
      const data = readDemo();
      const current = data.classes.find((entry) => entry.id === item.id);
      if (!current || current.status !== "published" || !isUpcoming(current))
        throw new Error("This class is not accepting registrations.");
      if (
        data.registrations.some(
          (entry) => entry.classId === item.id && entry.studentEmail === email,
        )
      )
        throw new Error("This email is already registered.");
      if (withCounts(current, data).remainingSeats === 0) throw new Error("This class is full.");
      const id = Math.max(0, ...data.registrations.map((entry) => entry.id)) + 1;
      data.registrations.push({
        id,
        classId: item.id,
        studentName: name,
        studentEmail: email,
        createdAt: new Date().toISOString(),
      });
      saveDemo(data);
      return {
        id,
        classId: item.id,
        title: current.title,
        classDate: current.classDate,
        startTime: current.startTime,
      };
    },
    async roster(id: number, key?: string): Promise<Registration[]> {
      if (!demo)
        return (
          await request<{ registrations: Registration[] }>(
            `/api/classes/${id}/registrations`,
            "GET",
            undefined,
            key,
          )
        ).registrations;
      return readDemo().registrations.filter((entry) => entry.classId === id);
    },
  };
}
export function csvCell(value: string | number) {
  const raw = String(value);
  const safe = /^[\s]*[=+@-]/.test(raw) || /^[\t\r\n]/.test(raw) ? "'" + raw : raw;
  return '"' + safe.replaceAll('"', '""') + '"';
}
export function downloadText(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function exportRoster(title: string, registrations: Registration[]) {
  downloadText(
    `${title.replace(/[^a-z0-9-]+/gi, "-")}-roster.csv`,
    "\ufeff" +
      [
        ["Name", "Email", "Registered at"],
        ...registrations.map((entry) => [entry.studentName, entry.studentEmail, entry.createdAt]),
      ]
        .map((row) => row.map(csvCell).join(","))
        .join("\r\n"),
    "text/csv;charset=utf-8",
  );
}
export function addToCalendar(
  item: Pick<ClassInput, "title" | "classDate" | "startTime"> & { id?: number; classId?: number },
) {
  const escape = (s: string) =>
    s
      .replaceAll("\\", "\\\\")
      .replaceAll("\n", "\\n")
      .replaceAll(",", "\\,")
      .replaceAll(";", "\\;");
  const start =
    new Date(`${item.classDate}T${item.startTime}:00+09:00`)
      .toISOString()
      .replace(/[-:]/g, "")
      .split(".")[0] + "Z";
  const stamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  downloadText(
    "k-learn-class.ics",
    [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//K-Learn Hub//EN",
      "BEGIN:VEVENT",
      `UID:klearn-${item.classId || item.id || start}@klearn`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${start}`,
      `SUMMARY:${escape(item.title)}`,
      "END:VEVENT",
      "END:VCALENDAR",
      "",
    ].join("\r\n"),
    "text/calendar;charset=utf-8",
  );
}
