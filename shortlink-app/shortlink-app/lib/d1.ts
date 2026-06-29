/**
 * Cloudflare D1 binding helper for Next.js on Vercel.
 *
 * When deploying with @opennextjs/cloudflare or Cloudflare Pages, the D1 binding
 * is available via `process.env.DB` (typed as D1Database) at runtime.
 *
 * For local development, use `wrangler dev` or set up a local D1 via:
 *   npx wrangler d1 execute <DB_NAME> --local --file=./drizzle/0000_init.sql
 *
 * This module provides a single helper so every API route imports from one place.
 */

import { getDb } from "@/db";
import type { Database } from "@/db";

declare global {
  // Augment the process namespace so TypeScript knows about the D1 binding
  // injected by the Cloudflare runtime.
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace NodeJS {
    interface ProcessEnv {
      DB: D1Database;
    }
  }
}

export function getDatabase(): Database {
  const binding = (process.env as unknown as Record<string, unknown>).DB as
    | D1Database
    | undefined;

  if (!binding) {
    throw new Error(
      "D1 database binding not found. " +
        "Make sure the DB binding is configured in wrangler.toml / Cloudflare Pages, " +
        "or that you are running via `wrangler dev`."
    );
  }

  return getDb(binding);
}
