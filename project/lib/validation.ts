export function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const date = new Date(`${value}T00:00:00Z`);

  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function isValidTime(value: string): boolean {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return false;
  return true;
}

export function isValidId(value: string): boolean {
  if (!/^[1-9]\d*$/.test(value)) return false;
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0;
}

export function isValidText(value: string, min: number, max: number): boolean {
  return value.trim().length >= min && value.trim().length <= max;
}

export const levels = [
  "All levels",
  "Beginner",
  "Intermediate",
  "Advanced",
  "TOPIK I",
  "TOPIK II",
] as const;
export type ClassStatus = "draft" | "published" | "cancelled";
export type ClassInput = {
  title: string;
  description: string;
  level: string;
  classDate: string;
  startTime: string;
  capacity: number;
  status: ClassStatus;
};

export function koreaNow(): string {
  return new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 16).replace("T", " ");
}
export function isUpcoming(item: Pick<ClassInput, "classDate" | "startTime">) {
  return `${item.classDate} ${item.startTime}` > koreaNow();
}
export function validateClass(input: ClassInput): string | null {
  if (!isValidText(input.title, 3, 100)) return "Title must contain 3–100 characters.";
  if (!isValidText(input.description, 0, 1000))
    return "Description must not exceed 1000 characters.";
  if (!isValidText(input.level, 1, 40)) return "Level must contain 1–40 characters.";
  if (!isValidDate(input.classDate)) return "Enter a valid class date.";
  if (!isValidTime(input.startTime)) return "Enter a valid start time.";
  if (!Number.isInteger(input.capacity) || input.capacity < 1 || input.capacity > 100)
    return "Capacity must be a whole number from 1 to 100.";
  if (!["draft", "published", "cancelled"].includes(input.status)) return "Invalid class status.";
  if (input.status === "published" && !isUpcoming(input))
    return "Published classes must start in the future (KST).";
  return null;
}
export function validateRegistration(name: string, email: string): string | null {
  if (!isValidText(name, 2, 100)) return "Enter a name (2–100 characters).";
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return "Enter a valid email address.";
  return null;
}
