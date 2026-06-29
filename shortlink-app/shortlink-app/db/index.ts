import { drizzle } from "drizzle-orm/d1";
import * as schema from "./schema";

// This function returns a Drizzle instance bound to the D1 database.
// In Cloudflare Workers/Pages, the D1 binding is injected at runtime.
// In Next.js on Vercel with @cloudflare/next-on-pages or similar adapters,
// you access it via the request context. Here we expose a helper that
// accepts the D1 binding directly so every API route can call getDb(env.DB).
export function getDb(d1: D1Database) {
  return drizzle(d1, { schema });
}

// Type alias for convenience
export type Database = ReturnType<typeof getDb>;
