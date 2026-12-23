-- Preserve historical registrations when capacity is edited.
CREATE TRIGGER IF NOT EXISTS capacity_update_guard
BEFORE UPDATE OF capacity ON classes
WHEN NEW.capacity < (SELECT count(*) FROM registrations WHERE class_id = OLD.id)
BEGIN
  SELECT RAISE(ABORT, 'capacity_below_enrollment');
END;
