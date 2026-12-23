import { validateClass, type ClassInput } from "@/lib/validation";
import { and, asc, desc, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { classes, registrations } from "@/db/schema";
import { requireTeacher } from "@/lib/teacher-access";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const teacherView = new URL(request.url).searchParams.get("view") === "teacher";
    if (teacherView) {
      const denied = await requireTeacher(request);
      if (denied) return denied;
    }
    const db = getDb();
    const query = db
      .select({
        id: classes.id,
        title: classes.title,
        description: classes.description,
        level: classes.level,
        classDate: classes.classDate,
        startTime: classes.startTime,
        capacity: classes.capacity,
        status: classes.status,
        registrationCount: sql<number>`count(${registrations.id})`,
      })
      .from(classes)
      .leftJoin(registrations, eq(registrations.classId, classes.id))
      .groupBy(classes.id)
      .orderBy(asc(classes.classDate), asc(classes.startTime), desc(classes.id));
    const rows = teacherView
      ? await query
      : await query.where(
          and(
            eq(classes.status, "published"),
            sql`${classes.classDate} || ' ' || ${classes.startTime} > strftime('%Y-%m-%d %H:%M','now','+9 hours')`,
          ),
        );
    return Response.json(
      {
        classes: rows.map((row) => ({
          ...row,
          registrationCount: Number(row.registrationCount),
          remainingSeats: Math.max(0, row.capacity - Number(row.registrationCount)),
        })),
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Failed to list classes", error);
    return Response.json({ error: "Classes are temporarily unavailable." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const denied = await requireTeacher(request);
  if (denied) return denied;
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON." }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body))
    return Response.json({ error: "Invalid payload." }, { status: 400 });
  const payload: ClassInput = {
    title: typeof body.title === "string" ? body.title.trim() : "",
    description: typeof body.description === "string" ? body.description.trim() : "",
    level: typeof body.level === "string" ? body.level.trim() : "All levels",
    classDate: typeof body.classDate === "string" ? body.classDate : "",
    startTime: typeof body.startTime === "string" ? body.startTime : "",
    capacity: typeof body.capacity === "number" ? body.capacity : NaN,
    status: (body.status ?? "draft") as ClassInput["status"],
  };
  const validation = validateClass(payload);
  if (validation || payload.status === "cancelled")
    return Response.json(
      { error: validation || "New classes must be draft or published." },
      { status: 400 },
    );
  try {
    const [created] = await getDb().insert(classes).values(payload).returning();
    return Response.json({ class: created }, { status: 201 });
  } catch (error) {
    console.error("Failed to create class", error);
    return Response.json({ error: "The class could not be created." }, { status: 500 });
  }
}
