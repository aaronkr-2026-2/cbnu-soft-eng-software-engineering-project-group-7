import { env } from "cloudflare:workers";

/** Single-operator MVP: production must set a strong secret via Wrangler. */
export async function requireTeacher(request: Request): Promise<Response | null> {
  const expected = env.KLEARN_TEACHER_KEY;
  if (!expected || expected.length < 16) {
    return Response.json({ error: "Teacher access is not configured." }, { status: 503 });
  }
  const supplied = request.headers.get("Authorization");
  if (!supplied?.startsWith("Bearer ") || supplied.length > 1024) {
    return Response.json({ error: "Teacher access required." }, { status: 401 });
  }
  const encoder = new TextEncoder();
  const [a, b] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(supplied.slice(7))),
    crypto.subtle.digest("SHA-256", encoder.encode(expected)),
  ]);
  const left = new Uint8Array(a),
    right = new Uint8Array(b);
  let difference = 0;
  for (let i = 0; i < left.length; i++) difference |= left[i] ^ right[i];
  return difference
    ? Response.json({ error: "Invalid teacher access key." }, { status: 401 })
    : null;
}
