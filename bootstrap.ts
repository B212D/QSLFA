import { sql } from "drizzle-orm";
import { db } from "./index";

/**
 * Création automatique et idempotente du schéma PostgreSQL au premier lancement.
 * Permet de déployer sur une base Neon vierge sans lancer de migration à la main.
 * Les noms de contraintes sont identiques à ceux générés par drizzle-kit, afin
 * qu'un `drizzle-kit push` ultérieur ne détecte aucune différence.
 */

export const REQUIRED_TABLES = [
  "users",
  "sessions",
  "folders",
  "designs",
  "templates",
  "brand_kits",
  "assets",
  "comments",
  "contact_messages",
] as const;

const SCHEMA_STATEMENTS: string[] = [
  `CREATE TABLE IF NOT EXISTS "users" (
    "id" text PRIMARY KEY NOT NULL,
    "email" text NOT NULL,
    "name" text NOT NULL,
    "callsign" text DEFAULT '' NOT NULL,
    "password_hash" text NOT NULL,
    "avatar_color" text DEFAULT '#7D2AE8' NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL,
    CONSTRAINT "users_email_unique" UNIQUE("email")
  )`,
  `CREATE TABLE IF NOT EXISTS "sessions" (
    "id" text PRIMARY KEY NOT NULL,
    "user_id" text NOT NULL,
    "token_hash" text NOT NULL,
    "expires_at" timestamp NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL,
    CONSTRAINT "sessions_token_hash_unique" UNIQUE("token_hash"),
    CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE cascade ON UPDATE no action
  )`,
  `CREATE TABLE IF NOT EXISTS "folders" (
    "id" text PRIMARY KEY NOT NULL,
    "user_id" text,
    "name" text NOT NULL,
    "color" text DEFAULT '#7D2AE8' NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL,
    CONSTRAINT "folders_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE set null ON UPDATE no action
  )`,
  `CREATE TABLE IF NOT EXISTS "designs" (
    "id" text PRIMARY KEY NOT NULL,
    "user_id" text,
    "folder_id" text,
    "title" text NOT NULL,
    "category" text DEFAULT 'Carte QSL' NOT NULL,
    "width" integer DEFAULT 1400 NOT NULL,
    "height" integer DEFAULT 900 NOT NULL,
    "unit" text DEFAULT 'mm' NOT NULL,
    "pages_json" jsonb NOT NULL,
    "thumbnail" text,
    "is_starred" boolean DEFAULT false NOT NULL,
    "is_public" boolean DEFAULT true NOT NULL,
    "share_slug" text,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL,
    CONSTRAINT "designs_share_slug_unique" UNIQUE("share_slug"),
    CONSTRAINT "designs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE set null ON UPDATE no action,
    CONSTRAINT "designs_folder_id_folders_id_fk" FOREIGN KEY ("folder_id") REFERENCES "folders"("id") ON DELETE set null ON UPDATE no action
  )`,
  `CREATE TABLE IF NOT EXISTS "templates" (
    "id" text PRIMARY KEY NOT NULL,
    "title" text NOT NULL,
    "description" text DEFAULT '' NOT NULL,
    "category" text NOT NULL,
    "tags" jsonb DEFAULT '[]'::jsonb NOT NULL,
    "width" integer NOT NULL,
    "height" integer NOT NULL,
    "unit" text DEFAULT 'px' NOT NULL,
    "pages_json" jsonb NOT NULL,
    "thumbnail" text,
    "author_name" text DEFAULT '14SD006 Bruno' NOT NULL,
    "is_featured" boolean DEFAULT false NOT NULL,
    "is_pro_unlocked" boolean DEFAULT true NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS "brand_kits" (
    "id" text PRIMARY KEY NOT NULL,
    "user_id" text,
    "name" text NOT NULL,
    "description" text DEFAULT '' NOT NULL,
    "colors" jsonb NOT NULL,
    "fonts" jsonb NOT NULL,
    "logos" jsonb DEFAULT '[]'::jsonb NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL,
    CONSTRAINT "brand_kits_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE set null ON UPDATE no action
  )`,
  `CREATE TABLE IF NOT EXISTS "assets" (
    "id" text PRIMARY KEY NOT NULL,
    "user_id" text,
    "name" text NOT NULL,
    "mime_type" text NOT NULL,
    "size_bytes" integer DEFAULT 0 NOT NULL,
    "url" text NOT NULL,
    "file_data" text,
    "width" integer,
    "height" integer,
    "category" text DEFAULT 'upload' NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL,
    CONSTRAINT "assets_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE set null ON UPDATE no action
  )`,
  `CREATE TABLE IF NOT EXISTS "comments" (
    "id" text PRIMARY KEY NOT NULL,
    "design_id" text NOT NULL,
    "author_name" text NOT NULL,
    "content" text NOT NULL,
    "page_index" integer DEFAULT 0 NOT NULL,
    "resolved" boolean DEFAULT false NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL,
    CONSTRAINT "comments_design_id_designs_id_fk" FOREIGN KEY ("design_id") REFERENCES "designs"("id") ON DELETE cascade ON UPDATE no action
  )`,
  `CREATE TABLE IF NOT EXISTS "contact_messages" (
    "id" text PRIMARY KEY NOT NULL,
    "name" text NOT NULL,
    "callsign" text DEFAULT '' NOT NULL,
    "email" text NOT NULL,
    "subject" text NOT NULL,
    "message" text NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL
  )`,
];

// Codes PostgreSQL tolérés en cas de création concurrente (plusieurs instances serverless).
const IGNORABLE_PG_CODES = new Set(["42P07", "42710", "23505"]);

export interface SchemaStatus {
  tables: number;
  required: number;
  ready: boolean;
}

async function countExistingTables(): Promise<number> {
  const result = await db.execute(sql`
    SELECT count(*)::int AS total
    FROM information_schema.tables
    WHERE table_schema = current_schema()
      AND table_name IN (${sql.join(
        REQUIRED_TABLES.map((name) => sql`${name}`),
        sql`, `
      )})
  `);
  const row = (result.rows?.[0] ?? {}) as { total?: number | string };
  return Number(row.total ?? 0);
}

function pgErrorCode(err: unknown): string | undefined {
  const direct = (err as { code?: unknown })?.code;
  if (typeof direct === "string") return direct;
  const nested = (err as { cause?: { code?: unknown } })?.cause?.code;
  return typeof nested === "string" ? nested : undefined;
}

async function runBootstrap(): Promise<SchemaStatus> {
  const existing = await countExistingTables();
  if (existing >= REQUIRED_TABLES.length) {
    return { tables: existing, required: REQUIRED_TABLES.length, ready: true };
  }

  for (const statement of SCHEMA_STATEMENTS) {
    try {
      await db.execute(sql.raw(statement));
    } catch (err) {
      const code = pgErrorCode(err);
      if (!code || !IGNORABLE_PG_CODES.has(code)) throw err;
    }
  }

  const tables = await countExistingTables();
  console.log(
    `[QSL Facile] Schéma PostgreSQL initialisé automatiquement (${tables}/${REQUIRED_TABLES.length} tables).`
  );
  return { tables, required: REQUIRED_TABLES.length, ready: tables >= REQUIRED_TABLES.length };
}

let bootstrapPromise: Promise<SchemaStatus> | null = null;

export function bootstrapSchema(): Promise<SchemaStatus> {
  if (!bootstrapPromise) {
    bootstrapPromise = runBootstrap().catch((err) => {
      bootstrapPromise = null;
      throw err;
    });
  }
  return bootstrapPromise;
}

export async function getSchemaStatus(): Promise<SchemaStatus> {
  const tables = await countExistingTables();
  return { tables, required: REQUIRED_TABLES.length, ready: tables >= REQUIRED_TABLES.length };
}
