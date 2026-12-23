import { asc, eq } from "drizzle-orm";
import { getD1, getDb } from "@/db";
import { classes, registrations } from "@/db/schema";
import { RESERVE_SEAT_SQL } from "@/lib/booking-sql";
import { isValidId, isUpcoming, validateRegistration } from "@/lib/validation";
import { requireTeacher } from "@/lib/teacher-access";

export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireTeacher(request);
  if (denied) return denied;
  const { id } = await params;
  if (!isValidId(id)) return Response.json({ error: "Invalid class ID." }, { status: 400 });
  try {
    const db = getDb();
    const [current] = await db
      .select({ id: classes.id })
      .from(classes)
      .where(eq(classes.id, Number(id)))
      .limit(1);
    if (!current) return Response.json({ error: "Class not found." }, { status: 404 });
    const rows = await db
      .select()
      .from(registrations)
      .where(eq(registrations.classId, Number(id)))
      .orderBy(asc(registrations.createdAt), asc(registrations.id));
    return Response.json({ registrations: rows }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Failed to load roster", error);
    return Response.json(
      { error: "The class roster is temporarily unavailable." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isValidId(id)) return Response.json({ error: "Invalid class ID." }, { status: 400 });
  let body: { name?: unknown; email?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON." }, { status: 400 });
  }
  const studentName = typeof body?.name === "string" ? body.name.trim() : "";
  const studentEmail = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const validation = validateRegistration(studentName, studentEmail);
  if (validation) return Response.json({ error: validation }, { status: 400 });
  try {
    const classId = Number(id);
    const db = getDb();
    const [item] = await db.select().from(classes).where(eq(classes.id, classId)).limit(1);
    if (!item) return Response.json({ error: "Class not found." }, { status: 404 });
    if (item.status !== "published" || !isUpcoming(item))
      return Response.json(
        { error: "This class is not accepting registrations." },
        { status: 409 },
      );
    const row = await getD1()
      .prepare(RESERVE_SEAT_SQL)
      .bind(classId, studentName, studentEmail)
      .first();
    if (!row) {
      const duplicate = await getD1()
        .prepare("SELECT id FROM registrations WHERE class_id = ? AND student_email = ?")
        .bind(classId, studentEmail)
        .first();
      return Response.json(
        {
          error: duplicate
            ? "This email is already registered."
            : "This class is full or no longer open.",
        },
        { status: 409 },
      );
    }
    return Response.json({ registration: row, classTitle: item.title }, { status: 201 });
  } catch (error) {
    // Never log registration payloads / student details.
    console.error("Failed to register student", error instanceof Error ? error.name : "unknown");
    return Response.json({ error: "Registration could not be completed." }, { status: 500 });
  }
}
