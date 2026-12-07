"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Play,
  Mail,
  Sparkles,
} from "lucide-react";
import type { DesignRecord } from "@/lib/types";
import { BRAND_INFO } from "@/lib/catalog";
import { formatDimensions } from "@/lib/canvas-utils";
import { exportDesign } from "@/lib/export-engine";
import { BrandLogo } from "./BrandLogo";
import { PageThumbnail } from "./PageThumbnail";
import { PresentationModal } from "./editor/EditorModals";

export function ShareViewClient({ design }: { design: DesignRecord }) {
  const router = useRouter();
  const [idx, setIdx] = useState(0);
  const [presentOpen, setPresentOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const pages = design.pagesJson ?? [];
  const page = pages[idx] ?? pages[0];

  const handleDuplicate = async () => {
    setBusy(true);
    try {
      const res = await fetch(`/api/designs/${design.id}/duplicate`, {
        method: "POST",
      });
      if (res.ok) {
        const data = await res.json();
        router.push(`/editor/${data.design.id}`);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadPng = async () => {
    await exportDesign(pages, design.width, design.height, design.title, {
      format: "png",
      scale: 2,
      transparent: false,
      quality: 0.95,
      pageIndices: [idx],
      cropMarks: false,
      filename: design.title,
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0D1216] text-white">
      <header className="h-14 canva-gradient px-4 sm:px-6 flex items-center justify-between gap-3">
        <Link href="/">
          <BrandLogo size="sm" light />
        </Link>
        <div className="hidden sm:block text-center min-w-0">
          <div className="text-xs font-extrabold truncate">{design.title}</div>
          <div className="text-[10px] text-white/80 font-mono">
            {formatDimensions(design.width, design.height, design.unit)} • {pages.length} page
            {pages.length > 1 ? "s" : ""}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setPresentOpen(true)}
            className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" /> Présenter
          </button>
          <button
            onClick={handleDownloadPng}
            className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> PNG HD
          </button>
          <button
            onClick={handleDuplicate}
            disabled={busy}
            className="px-3.5 py-1.5 rounded-lg bg-white text-[#0D1216] hover:bg-slate-100 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
          >
            {busy ? <Sparkles className="w-3.5 h-3.5 animate-spin" /> : <Copy className="w-3.5 h-3.5" />}
            Utiliser dans QSL Facile
          </button>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-4 sm:p-8 gap-5">
        <div className="w-full max-w-5xl h-[68vh] flex items-center justify-center">
          {page && (
            <PageThumbnail
              page={page}
              width={design.width}
              height={design.height}
              className="w-full h-full"
            />
          )}
        </div>

        {pages.length > 1 && (
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIdx((i) => Math.max(0, i - 1))}
              disabled={idx === 0}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-30 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {pages.map((p, i) => (
              <button
                key={p.id}
                onClick={() => setIdx(i)}
                className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer ${
                  i === idx ? "bg-[#00C4CC] text-slate-950" : "bg-white/10 text-white/80"
                }`}
              >
                {i + 1}. {p.name}
              </button>
            ))}
            <button
              onClick={() => setIdx((i) => Math.min(pages.length - 1, i + 1))}
              disabled={idx === pages.length - 1}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-30 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </main>

      <footer className="py-3 px-6 border-t border-white/10 text-center text-xs text-white/65 flex flex-wrap items-center justify-center gap-3">
        <span>
          Conçu avec <strong className="text-white">{BRAND_INFO.appName}</strong> — Créé par{" "}
          <strong className="text-cyan-300">{BRAND_INFO.creator}</strong>
        </span>
        <a
          href={`mailto:${BRAND_INFO.email}`}
          className="inline-flex items-center gap-1 font-mono text-white/85 hover:text-cyan-300"
        >
          <Mail className="w-3.5 h-3.5" />
          {BRAND_INFO.email}
        </a>
      </footer>

      {presentOpen && (
        <PresentationModal
          open={presentOpen}
          onClose={() => setPresentOpen(false)}
          pages={pages}
          width={design.width}
          height={design.height}
          initialIndex={idx}
          title={design.title}
        />
      )}
    </div>
  );
}
