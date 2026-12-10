import { isValidDate, isValidTime, isValidText } from "@/lib/validation";
import { asc, desc, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { classes, registrations } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const teacherView = new URL(request.url).searchParams.get("view") === "teacher";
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

    const rows = teacherView ? await query : await query.where(eq(classes.status, "published"));
    return Response.json({
      classes: rows.map((row) => ({
        ...row,
        registrationCount: Number(row.registrationCount),
        remainingSeats: Math.max(0, row.capacity - Number(row.registrationCount)),
      })),
    });
  } catch (error) {
    console.error("Failed to list classes", error);
    return Response.json({ error: "Classes are temporarily unavailable." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body || typeof body !== "object" || Array.isArray(body)) return Response.json({ error: "Invalid payload." }, { status: 400 });
    const payload = {
      title: String(body.title ?? "").trim(),
      description: String(body.description ?? "").trim(),
      level: String(body.level ?? "All levels").trim() || "All levels",
      classDate: String(body.classDate ?? "").trim(),
      startTime: String(body.startTime ?? "").trim(),
      capacity: Number(body.capacity),
      status: body.status === "published" ? ("published" as const) : ("draft" as const),
    };
    if (!isValidText(payload.title, 3, 100)) {
      return Response.json(
        { error: "Title must contain between 3 and 100 characters." },
        { status: 400 },
      );
    }

    if (!isValidText(payload.level, 1, 50)) return Response.json({ error: "Invalid level." }, { status: 400 });
    if (!isValidDate(payload.classDate)) {
      return Response.json({ error: "Please enter a valid class date." }, { status: 400 });
    }

    if (!isValidTime(payload.startTime)) {
      return Response.json({ error: "Please enter a valid start time (HH:mm)." }, { status: 400 });
    }

    if (!isValidText(payload.description, 0, 1000)) {
      return Response.json(
        { error: "Description must not exceed 1000 characters." },
        { status: 400 },
      );
    }
    if (!Number.isInteger(payload.capacity) || payload.capacity < 1 || payload.capacity > 100) {
      return Response.json(
        { error: "Capacity must be a whole number between 1 and 100." },
        { status: 400 },
      );
    }
    const [created] = await getDb().insert(classes).values(payload).returning();
    return Response.json({ class: created }, { status: 201 });
  } catch (error) {
    console.error("Failed to create class", error);
    return Response.json({ error: "The class could not be created." }, { status: 500 });
  }
}
