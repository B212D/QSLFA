import "dotenv/config";
import { db } from "./index";
import {
  assets,
  brandKits,
  comments,
  designs,
  folders,
  templates,
} from "./schema";
import {
  SEED_BRAND_KITS,
  SEED_DESIGNS,
  SEED_FOLDERS,
  SEED_STOCK_ASSETS,
  SEED_TEMPLATES,
} from "@/lib/seed-templates";
import { count } from "drizzle-orm";
import { bootstrapSchema } from "./bootstrap";

let seedPromise: Promise<void> | null = null;

export async function runSeed(force = false) {
  // Base vierge (ex. nouveau projet Neon) : création automatique des tables.
  await bootstrapSchema();

  if (!force) {
    const [{ value: tplCount }] = await db.select({ value: count() }).from(templates);
    if (Number(tplCount) >= SEED_TEMPLATES.length) {
      return;
    }
  }

  for (const tpl of SEED_TEMPLATES) {
    await db
      .insert(templates)
      .values({
        id: tpl.id,
        title: tpl.title,
        description: tpl.description,
        category: tpl.category,
        tags: tpl.tags,
        width: tpl.width,
        height: tpl.height,
        unit: tpl.unit,
        pagesJson: tpl.pagesJson,
        thumbnail: tpl.thumbnail,
        authorName: tpl.authorName,
        isFeatured: tpl.isFeatured,
        isProUnlocked: true,
      })
      .onConflictDoNothing({ target: templates.id });
  }

  for (const fld of SEED_FOLDERS) {
    await db
      .insert(folders)
      .values({
        id: fld.id,
        name: fld.name,
        color: fld.color,
      })
      .onConflictDoNothing({ target: folders.id });
  }

  for (const bk of SEED_BRAND_KITS) {
    await db
      .insert(brandKits)
      .values({
        id: bk.id,
        name: bk.name,
        description: bk.description,
        colors: bk.colors,
        fonts: bk.fonts,
        logos: bk.logos,
      })
      .onConflictDoNothing({ target: brandKits.id });
  }

  for (const asset of SEED_STOCK_ASSETS) {
    await db
      .insert(assets)
      .values({
        id: asset.id,
        name: asset.name,
        mimeType: asset.mimeType,
        sizeBytes: asset.sizeBytes,
        url: asset.url,
        width: asset.width,
        height: asset.height,
        category: asset.category,
      })
      .onConflictDoNothing({ target: assets.id });
  }

  const [{ value: designCount }] = await db.select({ value: count() }).from(designs);
  if (Number(designCount) === 0 || force) {
    for (const d of SEED_DESIGNS) {
      await db
        .insert(designs)
        .values({
          id: d.id,
          folderId: d.folderId,
          title: d.title,
          category: d.category,
          width: d.width,
          height: d.height,
          unit: d.unit,
          pagesJson: d.pagesJson,
          thumbnail: d.thumbnail,
          isStarred: d.isStarred,
          isPublic: true,
          shareSlug: d.shareSlug,
        })
        .onConflictDoNothing({ target: designs.id });
    }

    await db
      .insert(comments)
      .values({
        id: "cmt-welcome-1",
        designId: "dsn-14sd006-officielle",
        authorName: "14SD006 Bruno",
        content:
          "Bienvenue sur QSL Facile ! Double-cliquez sur l'indicatif ou le tableau QSO (page 2 Verso) pour personnaliser votre carte. 73's !",
        pageIndex: 0,
        resolved: false,
      })
      .onConflictDoNothing({ target: comments.id });
  }
}

export async function ensureDatabaseSeeded() {
  if (!seedPromise) {
    seedPromise = runSeed(false).catch((err) => {
      seedPromise = null;
      console.error("Auto-seed error:", err);
    });
  }
  await seedPromise;
}

if (typeof process !== "undefined" && process.argv[1]?.endsWith("seed.ts")) {
  import("dotenv/config")
    .then(() => runSeed(true))
    .then(() => {
      console.log("QSL Facile database seeded successfully.");
      process.exit(0);
    })
    .catch((err) => {
      console.error("Seed failed:", err);
      process.exit(1);
    });
}
