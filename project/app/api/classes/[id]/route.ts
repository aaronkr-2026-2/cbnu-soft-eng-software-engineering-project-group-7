import { and, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { classes, registrations } from "@/db/schema";
import { isValidId, validateClass, type ClassInput } from "@/lib/validation";
import { requireTeacher } from "@/lib/teacher-access";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireTeacher(request);
  if (denied) return denied;
  const { id } = await params;
  if (!isValidId(id)) return Response.json({ error: "Invalid class ID." }, { status: 400 });
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON." }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body))
    return Response.json({ error: "Invalid payload." }, { status: 400 });
  try {
    const db = getDb();
    const [current] = await db
      .select()
      .from(classes)
      .where(eq(classes.id, Number(id)))
      .limit(1);
    if (!current) return Response.json({ error: "Class not found." }, { status: 404 });
    const fields = ["title", "description", "level", "classDate", "startTime"] as const;
    if (
      fields.some((field) => body[field] !== undefined && typeof body[field] !== "string") ||
      (body.capacity !== undefined && typeof body.capacity !== "number")
    ) {
      return Response.json({ error: "Invalid field type." }, { status: 400 });
    }
    const value = (field: (typeof fields)[number]) =>
      typeof body[field] === "string" ? body[field].trim() : current[field];
    const payload: ClassInput = {
      title: value("title"),
      description: value("description"),
      level: value("level"),
      classDate: value("classDate"),
      startTime: value("startTime"),
      capacity: body.capacity === undefined ? current.capacity : Number(body.capacity),
      status: (body.status ?? current.status) as ClassInput["status"],
    };
    const error = validateClass(payload);
    if (error) return Response.json({ error }, { status: 400 });
    // This predicate checks capacity in the same atomic write, not in a prior read.
    const [updated] = await db
      .update(classes)
      .set({ ...payload, updatedAt: sql`CURRENT_TIMESTAMP` })
      .where(
        and(
          eq(classes.id, Number(id)),
          sql`(select count(*) from ${registrations} where ${registrations.classId} = ${classes.id}) <= ${payload.capacity}`,
        ),
      )
      .returning();
    if (!updated)
      return Response.json(
        { error: "Capacity cannot be lower than the existing registration count." },
        { status: 409 },
      );
    return Response.json({ class: updated }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Failed to update class", error);
    return Response.json({ error: "The class could not be updated." }, { status: 500 });
  }
}
