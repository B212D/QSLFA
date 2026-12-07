import React from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { BRAND_INFO } from "@/lib/catalog";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#F4F5F7] flex flex-col items-center justify-center p-6 text-center">
      <BrandLogo size="lg" showSub />
      <h1 className="mt-8 text-3xl font-extrabold text-slate-900">
        Design introuvable (404)
      </h1>
      <p className="mt-2 text-sm text-slate-600 max-w-md">
        Ce design ou lien partagé n&apos;existe plus ou a été supprimé. Retournez à votre studio QSL Facile pour créer ou ouvrir vos projets.
      </p>
      <Link
        href="/"
        className="mt-6 px-5 py-2.5 rounded-xl bg-[#7D2AE8] hover:bg-[#6720C8] text-white text-sm font-extrabold shadow-md transition"
      >
        Retour à l&apos;accueil QSL Facile
      </Link>
      <p className="mt-8 text-xs text-slate-400">
        {BRAND_INFO.appName} — Créé par {BRAND_INFO.creator} • {BRAND_INFO.email}
      </p>
    </div>
  );
}
