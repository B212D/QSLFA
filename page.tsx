import React, { Suspense } from "react";
import { db } from "@/db";
import { brandKits, designs, folders, templates } from "@/db/schema";
import { ensureDatabaseSeeded } from "@/db/seed";
import { getCurrentUser } from "@/lib/auth";
import { asc, desc } from "drizzle-orm";
import type {
  BrandColor,
  BrandFonts,
  BrandKitRecord,
  BrandLogo,
  CanvasPage,
  DesignRecord,
  FolderRecord,
  TemplateRecord,
} from "@/lib/types";
import { DashboardClient } from "@/components/DashboardClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  await ensureDatabaseSeeded();

  const [rawDesigns, rawTemplates, rawBrandKits, rawFolders, user] =
    await Promise.all([
      db.select().from(designs).orderBy(desc(designs.updatedAt)),
      db
        .select()
        .from(templates)
        .orderBy(desc(templates.isFeatured), desc(templates.createdAt)),
      db.select().from(brandKits).orderBy(desc(brandKits.updatedAt)),
      db.select().from(folders).orderBy(asc(folders.createdAt)),
      getCurrentUser(),
    ]);

  const initialDesigns: DesignRecord[] = rawDesigns.map((d) => ({
    ...d,
    pagesJson: d.pagesJson as CanvasPage[],
    createdAt: d.createdAt.toISOString(),
    updatedAt: d.updatedAt.toISOString(),
  }));

  const initialTemplates: TemplateRecord[] = rawTemplates.map((t) => ({
    ...t,
    tags: (Array.isArray(t.tags) ? t.tags : []) as string[],
    pagesJson: t.pagesJson as CanvasPage[],
    createdAt: t.createdAt.toISOString(),
  }));

  const initialBrandKits: BrandKitRecord[] = rawBrandKits.map((bk) => ({
    ...bk,
    colors: bk.colors as BrandColor[],
    fonts: bk.fonts as BrandFonts,
    logos: (Array.isArray(bk.logos) ? bk.logos : []) as BrandLogo[],
    createdAt: bk.createdAt.toISOString(),
    updatedAt: bk.updatedAt.toISOString(),
  }));

  const initialFolders: FolderRecord[] = rawFolders.map((f) => ({
    id: f.id,
    name: f.name,
    color: f.color,
    createdAt: f.createdAt.toISOString(),
  }));

  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#F4F5F7] text-sm font-bold text-slate-600">
          Chargement de QSL Facile...
        </div>
      }
    >
      <DashboardClient
        initialDesigns={initialDesigns}
        initialTemplates={initialTemplates}
        initialBrandKits={initialBrandKits}
        initialFolders={initialFolders}
        initialUser={user}
      />
    </Suspense>
  );
}
