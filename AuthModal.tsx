"use client";

import React, { useState } from "react";
import { X, Crown, LogOut, UserCheck } from "lucide-react";
import type { UserProfile } from "@/lib/types";
import { BrandLogo } from "./BrandLogo";

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  user: UserProfile | null;
  onUserChange: (u: UserProfile | null) => void;
}

export function AuthModal({ open, onClose, user, onUserChange }: AuthModalProps) {
  const [mode, setMode] = useState<"login" | "register">("register");
  const [name, setName] = useState("");
  const [callsign, setCallsign] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const payload =
        mode === "register"
          ? { action: "register", name, callsign, email, password }
          : { action: "login", email, password };
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Erreur d'authentification.");
      } else {
        onUserChange(data.user);
        onClose();
      }
    } catch {
      setError("Erreur réseau.");
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    setBusy(true);
    try {
      await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "logout" }),
      });
      onUserChange(null);
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-slate-100 text-slate-500"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-4">
          <BrandLogo size="md" showSub />
        </div>

        <div className="mb-5 p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-start gap-2">
          <Crown className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
          <span>
            <strong>Accès 100 % libre :</strong> le compte est entièrement optionnel. Toutes les fonctions Pro de QSL Facile sont déjà déverrouillées sans inscription.
          </span>
        </div>

        {user ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center text-white font-extrabold text-lg"
                style={{ backgroundColor: user.avatarColor }}
              >
                {user.name.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div className="font-bold text-slate-900 flex items-center gap-1.5">
                  {user.name}
                  <UserCheck className="w-4 h-4 text-emerald-600" />
                </div>
                {user.callsign && (
                  <div className="text-xs font-mono font-bold text-[#7D2AE8]">
                    Indicatif : {user.callsign}
                  </div>
                )}
                <div className="text-xs text-slate-500">{user.email}</div>
              </div>
            </div>
            <button
              onClick={handleLogout}
              disabled={busy}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-800 text-sm font-bold cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Se déconnecter
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl mb-4">
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setError(null);
                }}
                className={`py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                  mode === "register" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
                }`}
              >
                Créer un profil
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError(null);
                }}
                className={`py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                  mode === "login" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
                }`}
              >
                Connexion
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              {mode === "register" && (
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Nom / Prénom
                    </label>
                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Bruno"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#7D2AE8]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Indicatif Radio
                    </label>
                    <input
                      value={callsign}
                      onChange={(e) => setCallsign(e.target.value)}
                      placeholder="14SD006"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-[#7D2AE8]"
                    />
                  </div>
                </div>
              )}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Email
                </label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="operateur@exemple.fr"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#7D2AE8]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Mot de passe
                </label>
                <input
                  required
                  type="password"
                  minLength={mode === "register" ? 6 : 1}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#7D2AE8]"
                />
              </div>
              {error && (
                <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                  {error}
                </div>
              )}
              <button
                type="submit"
                disabled={busy}
                className="w-full py-2.5 rounded-xl bg-[#7D2AE8] hover:bg-[#6720C8] text-white font-bold text-sm transition cursor-pointer disabled:opacity-60"
              >
                {busy
                  ? "Chargement..."
                  : mode === "register"
                    ? "Créer mon profil gratuit"
                    : "Se connecter"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
