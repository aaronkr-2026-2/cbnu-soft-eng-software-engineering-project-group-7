// A single SQLite statement prevents a race between checking and reserving the final seat.
// The unique index in the initial migration independently prevents duplicate emails.
export const RESERVE_SEAT_SQL = `
INSERT INTO registrations (class_id, student_name, student_email)
SELECT id, ?2, ?3 FROM classes
WHERE id = ?1
  AND status = 'published'
  AND class_date || ' ' || start_time > strftime('%Y-%m-%d %H:%M','now','+9 hours')
  AND (SELECT count(*) FROM registrations WHERE class_id = classes.id) < capacity
ON CONFLICT(class_id, student_email) DO NOTHING
RETURNING id, class_id AS classId, student_name AS studentName,
          student_email AS studentEmail, created_at AS createdAt
`;
