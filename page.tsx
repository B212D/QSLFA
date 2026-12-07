import React from "react";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { designs } from "@/db/schema";
import { ensureDatabaseSeeded } from "@/db/seed";
import { eq, or } from "drizzle-orm";
import type { CanvasPage, DesignRecord } from "@/lib/types";
import { ShareViewClient } from "@/components/ShareViewClient";

export const dynamic = "force-dynamic";

export default async function SharePage(context: {
  params: Promise<{ id: string }>;
}) {
  await ensureDatabaseSeeded();
  const { id } = await context.params;

  const [found] = await db
    .select()
    .from(designs)
    .where(or(eq(designs.id, id), eq(designs.shareSlug, id)))
    .limit(1);

  if (!found || !found.isPublic) {
    notFound();
  }

  const design: DesignRecord = {
    ...found,
    pagesJson: found.pagesJson as CanvasPage[],
    createdAt: found.createdAt.toISOString(),
    updatedAt: found.updatedAt.toISOString(),
  };

  return <ShareViewClient design={design} />;
}
