declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    KLEARN_TEACHER_KEY?: string;
    BUCKET?: R2Bucket;
  }
}
