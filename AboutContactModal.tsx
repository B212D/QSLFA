"use client";

import React, { useState } from "react";
import {
  X,
  Mail,
  Copy,
  Check,
  Radio,
  Crown,
  Send,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import { BRAND_INFO } from "@/lib/catalog";
import { BrandLogo } from "./BrandLogo";

interface AboutContactModalProps {
  open: boolean;
  onClose: () => void;
}

const UNLOCKED_PRO_FEATURES = [
  "Export PNG Haute Définition (1×, 2×, 3× / 300 DPI)",
  "Export PNG Arrière-plan Transparent",
  "Export SVG Vectoriel éditable",
  "Export PDF Multi-pages & PDF Impression (repères de coupe 3mm)",
  "Suppression d'arrière-plan photo (Détourage intelligent & Chroma Key)",
  "Redimensionnement Magique multi-formats (QSL, A4, Insta, Story, 16:9)",
  "Identité Visuelle (Brand Kit) illimitée (couleurs, polices, logos)",
  "Générateur de cartes QSL Recto/Verso & Tableaux QSO éditables",
  "Générateur de QR Code & Graphiques vectoriels (Barres, Courbe, Anneau)",
  "Studio Photo complet (12 filtres, réglages fins, masques & cadres)",
  "Effets de texte avancés (Néon, Ombre, Écho, Creux, Décalé, Courbé)",
  "Dessin à main levée (Stylo, Marqueur, Surligneur)",
  "Magic Studio IA propulsé par Gemini 4 Neon (gemini-4-neon) : écriture, design & traduction magiques",
  "Prêt à déployer : Neon (PostgreSQL serverless) + Vercel ou Docker",
  "Animations & Mode Présentation Diaporama plein écran",
  "Calques, groupement, alignement, aimantation & règles mm/px",
  "Partage par lien public, commentaires & dossiers illimités",
];

export function AboutContactModal({ open, onClose }: AboutContactModalProps) {
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState("");
  const [callsign, setCallsign] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("Question / Retour QSL Facile");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(BRAND_INFO.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, callsign, email, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Erreur lors de l'envoi.");
      } else {
        setSent(true);
        setName("");
        setCallsign("");
        setEmail("");
        setMessage("");
      }
    } catch {
      setError("Impossible de contacter le serveur.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto studio-scroll bg-white rounded-3xl shadow-2xl border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header gradient */}
        <div className="canva-hero-gradient p-6 sm:p-8 text-white relative rounded-t-3xl">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/15 hover:bg-white/25 text-white transition"
            aria-label="Fermer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <BrandLogo size="lg" light />
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-400/20 border border-emerald-200/40 text-emerald-50 text-xs font-bold tracking-wide">
              <Crown className="w-3.5 h-3.5 text-amber-300" />
              100 % PRO DÉVERROUILLÉ
            </span>
          </div>

          <p className="mt-4 text-white/95 text-sm sm:text-base max-w-2xl leading-relaxed">
            {BRAND_INFO.tagline}. Conçu avec passion pour la communauté radioamateur, DX et tous les créateurs visuels — sans abonnement, sans filigrane et sans aucune limite.
          </p>

          {/* Creator direct contact card */}
          <div className="mt-5 flex flex-wrap items-center gap-3 bg-slate-950/30 backdrop-blur-md border border-white/20 rounded-2xl p-4">
            <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
              <Radio className="w-6 h-6 text-cyan-200" />
            </div>
            <div className="flex-1 min-w-[200px]">
              <div className="text-xs uppercase tracking-widest text-cyan-200 font-bold">
                Créateur & Opérateur Radio
              </div>
              <div className="text-lg font-extrabold text-white">
                {BRAND_INFO.creator}{" "}
                <span className="text-sm font-medium text-white/80">
                  • {BRAND_INFO.division}
                </span>
              </div>
              <div className="text-sm text-white/90 flex items-center gap-1.5 mt-0.5 font-mono">
                <Mail className="w-3.5 h-3.5 text-cyan-200" />
                {BRAND_INFO.email}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={copyEmail}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? "Copié !" : "Copier email"}
              </button>
              <a
                href={`mailto:${BRAND_INFO.email}?subject=QSL%20Facile%20-%20Contact`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-[#0D1216] hover:bg-slate-100 text-xs font-bold transition"
              >
                Écrire <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Unlocked Pro Features list */}
          <div>
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#7D2AE8] flex items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4" />
              Toutes les fonctions déverrouillées
            </h3>
            <ul className="space-y-2">
              {UNLOCKED_PRO_FEATURES.map((feat) => (
                <li key={feat} className="flex items-start gap-2 text-xs text-slate-700 leading-snug">
                  <span className="mt-0.5 w-4 h-4 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </span>
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Form saved in DB */}
          <div>
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-900 flex items-center gap-2 mb-3">
              <Mail className="w-4 h-4 text-[#00A8B5]" />
              Envoyer un message à 14SD006 Bruno
            </h3>

            {sent ? (
              <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900">
                <div className="font-bold text-sm flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-600" />
                  Message enregistré avec succès !
                </div>
                <p className="text-xs text-emerald-800 mt-1.5 leading-relaxed">
                  Merci pour votre message (73&apos;s !). Vous pouvez également écrire directement à{" "}
                  <a className="underline font-semibold" href={`mailto:${BRAND_INFO.email}`}>
                    {BRAND_INFO.email}
                  </a>
                  .
                </p>
                <button
                  onClick={() => setSent(false)}
                  className="mt-3 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 cursor-pointer"
                >
                  Envoyer un autre message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Nom / Prénom *
                    </label>
                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ex: Jean-Luc"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#7D2AE8]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Indicatif (optionnel)
                    </label>
                    <input
                      value={callsign}
                      onChange={(e) => setCallsign(e.target.value)}
                      placeholder="Ex: 14SD123"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-[#7D2AE8]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Votre email *
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="votre@email.fr"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#7D2AE8]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Objet *
                  </label>
                  <input
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#7D2AE8]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Message *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Demande de carte QSL personnalisée, suggestion, 73's..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#7D2AE8]"
                  />
                </div>
                {error && (
                  <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                    {error}
                  </div>
                )}
                <button
                  type="submit"
                  disabled={sending}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#7D2AE8] hover:bg-[#6720C8] text-white font-bold text-sm transition disabled:opacity-60 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  {sending ? "Envoi en cours..." : "Envoyer le message"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
