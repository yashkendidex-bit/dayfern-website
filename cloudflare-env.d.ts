declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    DAYFERN_MODE?: "preview" | "live";
    BUCKET?: R2Bucket;
  }
}
