-- Keep seat allocation atomic at the database write boundary.
CREATE TRIGGER IF NOT EXISTS registration_guard BEFORE INSERT ON registrations
BEGIN
  SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM classes WHERE id = NEW.class_id AND status = 'published') THEN RAISE(ABORT, 'class_not_open') END;
  SELECT CASE WHEN (SELECT COUNT(*) FROM registrations WHERE class_id = NEW.class_id) >= (SELECT capacity FROM classes WHERE id = NEW.class_id) THEN RAISE(ABORT, 'class_full') END;
END;
