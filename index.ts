import { drizzle } from "drizzle-orm/node-postgres";
import { Pool, type PoolConfig } from "pg";
import * as schema from "./schema";

/**
 * Connexion PostgreSQL de QSL Facile.
 * Compatible : PostgreSQL local, Docker, Neon (PostgreSQL serverless — recommandé
 * avec Vercel) ou tout PostgreSQL distant. Voir DEPLOIEMENT.md.
 */

export type DatabaseProvider = "neon" | "local" | "remote" | "none";

const databaseUrl = process.env.DATABASE_URL?.trim() || undefined;

export function detectDatabaseProvider(
  url: string | undefined = databaseUrl
): DatabaseProvider {
  if (!url) return "none";
  if (/\.neon\.tech|\.neon\.build/i.test(url)) return "neon";
  if (/@(localhost|127\.0\.0\.1|\[::1\]|db|postgres)(:\d+)?\//i.test(url)) return "local";
  return "remote";
}

export const databaseProvider: DatabaseProvider = detectDatabaseProvider();

if (!databaseUrl) {
  // On ne bloque pas le build (Vercel, Docker) : l'erreur apparaîtra à la première requête.
  console.warn(
    "[QSL Facile] DATABASE_URL est absente : ajoutez la chaîne de connexion PostgreSQL / Neon (voir DEPLOIEMENT.md)."
  );
}

const isServerless = Boolean(
  process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.NETLIFY
);

function buildPoolConfig(): PoolConfig {
  const config: PoolConfig = {
    connectionString: databaseUrl,
    max: Number(process.env.PG_POOL_MAX) || (isServerless ? 5 : 10),
    idleTimeoutMillis: 20000,
    connectionTimeoutMillis: 15000,
  };

  const hasSslMode = databaseUrl ? /[?&]sslmode=/i.test(databaseUrl) : false;
  if (process.env.DATABASE_SSL === "true") {
    config.ssl = { rejectUnauthorized: false };
  } else if (databaseProvider === "neon" && !hasSslMode) {
    // Neon impose TLS : on l'active même si ?sslmode=require a été oublié.
    config.ssl = true;
  }
  return config;
}

function createPool(): Pool {
  const instance = new Pool(buildPoolConfig());
  // Neon met en veille les bases inactives et ferme les connexions : sans ce
  // gestionnaire, une erreur sur un client inactif ferait planter le serveur.
  instance.on("error", (err) => {
    console.error("[QSL Facile] Connexion PostgreSQL interrompue :", err.message);
  });
  return instance;
}

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
};

export const pool = globalForDb.__arenaNextJsPostgresqlPool ?? createPool();

if (process.env.NODE_ENV !== "production") {
  globalForDb.__arenaNextJsPostgresqlPool = pool;
}

export const db = drizzle(pool, { schema });
