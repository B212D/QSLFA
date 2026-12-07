"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Home,
  FolderOpen,
  LayoutTemplate,
  Crown,
  Grid,
  Plus,
  Search,
  Star,
  Copy,
  Trash2,
  Mail,
  Radio,
  Sparkles,
  FileUp,
  Eraser,
  Maximize2,
  QrCode,
  BarChart3,
  PenTool,
  FileDown,
  Globe,
  Award,
  Camera,
  Smartphone,
  Presentation,
  Play,
  FileText,
  CreditCard,
  Sliders,
  X,
  Menu,
  Upload,
  Check,
  Eye,
  ExternalLink,
  FolderPlus,
  User,
  Edit3,
  Palette,
  Rocket,
  Wand2,
} from "lucide-react";
import type {
  BrandKitRecord,
  DesignRecord,
  FolderRecord,
  TemplateRecord,
  UserProfile,
} from "@/lib/types";
import {
  BRAND_INFO,
  DESIGN_FORMATS,
  GOOGLE_FONTS,
  TEMPLATE_CATEGORIES,
  type DesignFormatPreset,
} from "@/lib/catalog";
import { formatDimensions } from "@/lib/canvas-utils";
import { BrandLogo } from "./BrandLogo";
import { PageThumbnail } from "./PageThumbnail";
import { AboutContactModal } from "./AboutContactModal";
import { AuthModal } from "./AuthModal";

type NavTab = "home" | "projects" | "templates" | "brand" | "apps";

interface DashboardClientProps {
  initialDesigns: DesignRecord[];
  initialTemplates: TemplateRecord[];
  initialBrandKits: BrandKitRecord[];
  initialFolders: FolderRecord[];
  initialUser: UserProfile | null;
}

function FormatIcon({ name, className = "w-5 h-5" }: { name: string; className?: string }) {
  switch (name) {
    case "radio":
    case "antenna":
      return <Radio className={className} />;
    case "globe":
      return <Globe className={className} />;
    case "award":
      return <Award className={className} />;
    case "instagram":
      return <Camera className={className} />;
    case "smartphone":
      return <Smartphone className={className} />;
    case "presentation":
      return <Presentation className={className} />;
    case "play":
      return <Play className={className} />;
    case "file-text":
      return <FileText className={className} />;
    case "credit-card":
      return <CreditCard className={className} />;
    case "pen-tool":
      return <PenTool className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}

export function DashboardClient({
  initialDesigns,
  initialTemplates,
  initialBrandKits,
  initialFolders,
  initialUser,
}: DashboardClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const paramTab = searchParams.get("tab") as NavTab | null;

  const [tab, setTab] = useState<NavTab>(
    paramTab && ["home", "projects", "templates", "brand", "apps"].includes(paramTab)
      ? paramTab
      : "home"
  );
  const [mobileNav, setMobileNav] = useState(false);
  const [search, setSearch] = useState("");
  const [tplCat, setTplCat] = useState("Tous");
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [starredOnly, setStarredOnly] = useState(false);

  const [designs, setDesigns] = useState<DesignRecord[]>(initialDesigns);
  const [templates] = useState<TemplateRecord[]>(initialTemplates);
  const [brandKits, setBrandKits] = useState<BrandKitRecord[]>(initialBrandKits);
  const [folders, setFolders] = useState<FolderRecord[]>(initialFolders);
  const [user, setUser] = useState<UserProfile | null>(initialUser);

  // Modals
  const [createOpen, setCreateOpen] = useState(false);
  const [customW, setCustomW] = useState(1400);
  const [customH, setCustomH] = useState(900);
  const [customUnit, setCustomUnit] = useState<"px" | "mm" | "cm" | "in">("mm");
  const [customTitle, setCustomTitle] = useState("Nouvelle Carte QSL");
  const [customBg, setCustomBg] = useState("#FFFFFF");
  const [creating, setCreating] = useState(false);

  const [previewTpl, setPreviewTpl] = useState<TemplateRecord | null>(null);
  const [previewPageIdx, setPreviewPageIdx] = useState(0);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

  // Inline rename & folders
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameVal, setRenameVal] = useState("");
  const [newFolderName, setNewFolderName] = useState("");
  const [addingFolder, setAddingFolder] = useState(false);

  // Brand Kit form
  const [newKitName, setNewKitName] = useState("");
  const [newKitDesc, setNewKitDesc] = useState("");
  const [newKitHeading, setNewKitHeading] = useState("Orbitron");
  const [newKitSub, setNewKitSub] = useState("Montserrat");
  const [newKitBody, setNewKitBody] = useState("Space Mono");
  const [newKitColors, setNewKitColors] = useState([
    { name: "Primaire", hex: "#00C4CC" },
    { name: "Fond", hex: "#0B1120" },
    { name: "Accent", hex: "#7D2AE8" },
    { name: "Or", hex: "#F59E0B" },
  ]);
  const [showNewKitForm, setShowNewKitForm] = useState(false);

  const [toast, setToast] = useState<string | null>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((c) => (c === msg ? null : c)), 2800);
  };

  // Filtered lists
  const filteredDesigns = useMemo(() => {
    const q = search.trim().toLowerCase();
    return designs.filter((d) => {
      if (tab === "projects") {
        if (starredOnly && !d.isStarred) return false;
        if (selectedFolder && d.folderId !== selectedFolder) return false;
      }
      if (!q) return true;
      return `${d.title} ${d.category}`.toLowerCase().includes(q);
    });
  }, [designs, search, tab, starredOnly, selectedFolder]);

  const filteredTemplates = useMemo(() => {
    const q = search.trim().toLowerCase();
    return templates.filter((t) => {
      if (tplCat !== "Tous" && t.category !== tplCat) return false;
      if (!q) return true;
      const hay = `${t.title} ${t.category} ${t.description} ${(t.tags ?? []).join(" ")}`.toLowerCase();
      return hay.includes(q);
    });
  }, [templates, search, tplCat]);

  // Actions
  const createFromFormat = async (fmt: DesignFormatPreset, query = "") => {
    setCreating(true);
    try {
      const res = await fetch("/api/designs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `${fmt.label} — Sans titre`,
          category: fmt.category,
          width: fmt.width,
          height: fmt.height,
          unit: fmt.unit,
          folderId: selectedFolder,
          background: fmt.category === "Carte QSL" ? "#0B1120" : "#FFFFFF",
        }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      router.push(`/editor/${data.design.id}${query}`);
    } catch {
      notify("Erreur lors de la création du design.");
      setCreating(false);
    }
  };

  const createCustomDesign = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/designs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: customTitle.trim() || "Design personnalisé",
          category: "Personnalisé",
          width: Math.max(100, Math.min(8000, Math.round(customW))),
          height: Math.max(100, Math.min(8000, Math.round(customH))),
          unit: customUnit,
          background: customBg,
          folderId: selectedFolder,
        }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      router.push(`/editor/${data.design.id}`);
    } catch {
      notify("Dimensions invalides ou erreur serveur.");
      setCreating(false);
    }
  };

  const applyStarterTemplate = async (tpl: TemplateRecord, query = "") => {
    setCreating(true);
    try {
      const res = await fetch("/api/designs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateId: tpl.id,
          title: tpl.title,
          folderId: selectedFolder,
        }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      router.push(`/editor/${data.design.id}${query}`);
    } catch {
      notify("Impossible de dupliquer ce modèle.");
      setCreating(false);
    }
  };

  const toggleStar = async (d: DesignRecord) => {
    const next = !d.isStarred;
    setDesigns((prev) => prev.map((x) => (x.id === d.id ? { ...x, isStarred: next } : x)));
    await fetch(`/api/designs/${d.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isStarred: next }),
    });
  };

  const commitRename = async (id: string) => {
    const trimmed = renameVal.trim();
    setRenamingId(null);
    if (!trimmed) return;
    setDesigns((prev) => prev.map((x) => (x.id === id ? { ...x, title: trimmed } : x)));
    await fetch(`/api/designs/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: trimmed }),
    });
    notify("Design renommé !");
  };

  const moveToFolder = async (designId: string, folderId: string | null) => {
    setDesigns((prev) =>
      prev.map((x) => (x.id === designId ? { ...x, folderId } : x))
    );
    await fetch(`/api/designs/${designId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ folderId }),
    });
    notify("Dossier mis à jour.");
  };

  const duplicateDesign = async (d: DesignRecord) => {
    const res = await fetch(`/api/designs/${d.id}/duplicate`, { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      setDesigns((prev) => [data.design, ...prev]);
      notify("Design dupliqué !");
    }
  };

  const deleteDesign = async (d: DesignRecord) => {
    const res = await fetch(`/api/designs/${d.id}`, { method: "DELETE" });
    if (res.ok) {
      setDesigns((prev) => prev.filter((x) => x.id !== d.id));
      notify("Design supprimé.");
    }
  };

  const importJsonProject = async (file: File | null) => {
    if (!file) return;
    try {
      const json = JSON.parse(await file.text());
      if (!Array.isArray(json.pages) || json.pages.length === 0) {
        notify("Fichier .qsl.json invalide.");
        return;
      }
      const res = await fetch("/api/designs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: json.title || file.name.replace(/\.json$/i, ""),
          category: "Importé",
          width: Number(json.width) || 1400,
          height: Number(json.height) || 900,
          unit: "px",
          pagesJson: json.pages,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        router.push(`/editor/${data.design.id}`);
      }
    } catch {
      notify("Impossible de lire ce fichier JSON.");
    }
  };

  const createFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    const palette = ["#00C4CC", "#7D2AE8", "#EC4899", "#F59E0B", "#10B981", "#3B82F6"];
    const res = await fetch("/api/folders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newFolderName.trim(),
        color: palette[folders.length % palette.length],
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setFolders((prev) => [...prev, data.folder]);
      setNewFolderName("");
      setAddingFolder(false);
      notify("Dossier créé !");
    }
  };

  const deleteFolder = async (id: string) => {
    const res = await fetch(`/api/folders?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setFolders((prev) => prev.filter((f) => f.id !== id));
      if (selectedFolder === id) setSelectedFolder(null);
      notify("Dossier supprimé.");
    }
  };

  // Brand Kit CRUD
  const createBrandKit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKitName.trim()) return;
    const res = await fetch("/api/brand-kits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newKitName.trim(),
        description: newKitDesc.trim(),
        colors: newKitColors,
        fonts: { heading: newKitHeading, subheading: newKitSub, body: newKitBody },
        logos: [],
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setBrandKits((prev) => [data.brandKit, ...prev]);
      setNewKitName("");
      setNewKitDesc("");
      setShowNewKitForm(false);
      notify("Kit d'identité visuelle créé !");
    }
  };

  const updateKitColors = async (
    kit: BrandKitRecord,
    colors: BrandKitRecord["colors"]
  ) => {
    setBrandKits((prev) => prev.map((k) => (k.id === kit.id ? { ...k, colors } : k)));
    await fetch(`/api/brand-kits/${kit.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ colors }),
    });
  };

  const uploadKitLogo = async (kit: BrandKitRecord, file: File | null) => {
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    fd.append("category", "logo");
    const up = await fetch("/api/assets", { method: "POST", body: fd });
    if (!up.ok) {
      notify("Erreur import logo.");
      return;
    }
    const { asset } = await up.json();
    const logos = [...(kit.logos ?? []), { id: asset.id, name: asset.name, url: asset.url }];
    setBrandKits((prev) => prev.map((k) => (k.id === kit.id ? { ...k, logos } : k)));
    await fetch(`/api/brand-kits/${kit.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ logos }),
    });
    notify("Logo ajouté au Kit de marque !");
  };

  const deleteBrandKit = async (id: string) => {
    const res = await fetch(`/api/brand-kits/${id}`, { method: "DELETE" });
    if (res.ok) {
      setBrandKits((prev) => prev.filter((k) => k.id !== id));
      notify("Kit supprimé.");
    }
  };

  const launchDemoWithTool = (toolQuery: string, preferDesignId?: string) => {
    const target =
      (preferDesignId && designs.find((d) => d.id === preferDesignId)) ||
      designs[0];
    if (target) {
      router.push(`/editor/${target.id}${toolQuery}`);
    } else if (templates[0]) {
      applyStarterTemplate(templates[0], toolQuery);
    } else {
      createFromFormat(DESIGN_FORMATS[0], toolQuery);
    }
  };

  const SidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200/90 w-[252px] shrink-0">
      <div className="p-4 pb-3 flex items-center justify-between">
        <button
          onClick={() => {
            setTab("home");
            setMobileNav(false);
          }}
          className="cursor-pointer text-left"
        >
          <BrandLogo size="md" showSub />
        </button>
        <button
          onClick={() => setMobileNav(false)}
          className="lg:hidden p-1.5 rounded-lg hover:bg-slate-100"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="px-4 pb-3">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-extrabold tracking-wide w-full justify-center">
          <Crown className="w-3 h-3 text-amber-500" />
          TOUT PRO DÉVERROUILLÉ • GRATUIT
        </div>
      </div>

      <div className="px-4 pb-4">
        <button
          onClick={() => {
            setCreateOpen(true);
            setMobileNav(false);
          }}
          className="w-full py-2.5 px-4 rounded-xl bg-[#7D2AE8] hover:bg-[#6720C8] text-white font-extrabold text-sm shadow-md shadow-purple-500/20 flex items-center justify-center gap-2 transition cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[2.6]" />
          Créer un design
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto studio-scroll px-3 space-y-1">
        {(
          [
            { id: "home", label: "Accueil", icon: Home },
            { id: "projects", label: "Projets", icon: FolderOpen, count: designs.length },
            { id: "templates", label: "Modèles", icon: LayoutTemplate, count: templates.length },
            { id: "brand", label: "Marque (Brand Kit)", icon: Crown, pro: true },
            { id: "apps", label: "Applis & Outils IA", icon: Grid, pro: true },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setTab(item.id);
                setSelectedFolder(null);
                setStarredOnly(false);
                setMobileNav(false);
              }}
              className={`w-full px-3 py-2.5 rounded-xl flex items-center gap-3 text-[13px] font-bold transition cursor-pointer ${
                active
                  ? "bg-[#7D2AE8]/10 text-[#6720C8]"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              <Icon
                className={`w-[18px] h-[18px] ${
                  active
                    ? "text-[#7D2AE8]"
                    : "pro" in item
                      ? "text-amber-500"
                      : "text-slate-500"
                }`}
              />
              <span className="flex-1 text-left truncate">{item.label}</span>
              {"count" in item && (
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                  {item.count}
                </span>
              )}
              {"pro" in item && (
                <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                  LIBRE
                </span>
              )}
            </button>
          );
        })}

        <Link
          href="/deployer"
          onClick={() => setMobileNav(false)}
          className="w-full px-3 py-2.5 rounded-xl flex items-center gap-3 text-[13px] font-bold text-slate-700 hover:bg-slate-100 transition"
        >
          <Rocket className="w-[18px] h-[18px] text-[#00A8B5]" />
          <span className="flex-1 text-left truncate">Déployer en ligne</span>
          <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded-full bg-cyan-100 text-cyan-800">
            NEON
          </span>
        </Link>

        {/* Folders section */}
        <div className="pt-5 pb-2 px-3 flex items-center justify-between">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
            Dossiers
          </span>
          <button
            onClick={() => setAddingFolder((v) => !v)}
            className="p-1 rounded hover:bg-slate-100 text-slate-500 cursor-pointer"
            title="Nouveau dossier"
          >
            <FolderPlus className="w-3.5 h-3.5" />
          </button>
        </div>

        {addingFolder && (
          <form onSubmit={createFolder} className="px-2 pb-2 flex gap-1">
            <input
              autoFocus
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="Nom du dossier..."
              className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#7D2AE8]"
            />
            <button
              type="submit"
              className="px-2 py-1.5 rounded-lg bg-[#7D2AE8] text-white text-xs font-bold cursor-pointer"
            >
              OK
            </button>
          </form>
        )}

        <button
          onClick={() => {
            setTab("projects");
            setStarredOnly(true);
            setSelectedFolder(null);
            setMobileNav(false);
          }}
          className={`w-full px-3 py-2 rounded-xl flex items-center gap-2.5 text-xs font-semibold cursor-pointer ${
            tab === "projects" && starredOnly
              ? "bg-amber-50 text-amber-800"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
          <span>Favoris</span>
        </button>

        {folders.map((fld) => (
          <div
            key={fld.id}
            className={`group flex items-center rounded-xl transition ${
              tab === "projects" && selectedFolder === fld.id
                ? "bg-slate-100 text-slate-900"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <button
              onClick={() => {
                setTab("projects");
                setSelectedFolder(fld.id);
                setStarredOnly(false);
                setMobileNav(false);
              }}
              className="flex-1 px-3 py-2 flex items-center gap-2.5 text-xs font-semibold text-left truncate cursor-pointer"
            >
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: fld.color }}
              />
              <span className="truncate">{fld.name}</span>
            </button>
            <button
              onClick={() => deleteFolder(fld.id)}
              className="opacity-0 group-hover:opacity-100 p-1.5 mr-1 rounded hover:bg-red-50 text-red-500 cursor-pointer"
              title="Supprimer dossier"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        ))}
      </nav>

      {/* Pinned Creator Attribution Card */}
      <div className="p-3 border-t border-slate-200 bg-slate-50/80">
        <div className="p-3 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1.5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl canva-gradient text-white flex items-center justify-center shrink-0">
              <Radio className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-extrabold text-slate-900 truncate">
                {BRAND_INFO.creator}
              </div>
              <div className="text-[10px] text-slate-500 truncate">
                {BRAND_INFO.division}
              </div>
            </div>
          </div>
          <a
            href={`mailto:${BRAND_INFO.email}?subject=QSL%20Facile`}
            className="flex items-center gap-1.5 text-[10px] font-mono text-[#6720C8] hover:underline truncate"
            title={BRAND_INFO.email}
          >
            <Mail className="w-3 h-3 shrink-0" />
            <span className="truncate">{BRAND_INFO.email}</span>
          </a>
          <button
            onClick={() => setAboutOpen(true)}
            className="w-full py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-[10px] font-bold transition cursor-pointer"
          >
            À propos & Contact
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F4F5F7] text-[#0D1216]">
      <input
        ref={importInputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={(e) => {
          importJsonProject(e.target.files?.[0] ?? null);
          e.target.value = "";
        }}
      />

      {/* Desktop persistent left rail */}
      <aside className="hidden lg:block sticky top-0 h-screen">{SidebarContent}</aside>

      {/* Mobile slide-over drawer */}
      {mobileNav && (
        <div
          className="fixed inset-0 z-50 bg-black/45 lg:hidden flex"
          onClick={() => setMobileNav(false)}
        >
          <div onClick={(e) => e.stopPropagation()} className="h-full">
            {SidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Global slim header */}
        <header className="sticky top-0 z-30 h-14 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileNav(true)}
              className="lg:hidden p-2 rounded-xl hover:bg-slate-100"
              aria-label="Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="lg:hidden">
              <BrandLogo size="sm" />
            </div>
            <div className="hidden lg:flex items-center gap-2 text-xs text-slate-500 font-semibold">
              <span>Studio QSL Facile</span>
              <span>•</span>
              <span className="text-emerald-700 font-bold">
                Édition complète — Zéro restriction
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/deployer"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-cyan-200 bg-cyan-50 hover:bg-cyan-100 text-xs font-bold text-[#007C85] whitespace-nowrap"
            >
              <Rocket className="w-3.5 h-3.5" />
              Déployer
            </Link>
            <button
              onClick={() => importInputRef.current?.click()}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer whitespace-nowrap"
            >
              <FileUp className="w-3.5 h-3.5 text-slate-500" />
              Importer .JSON
            </button>
            <button
              onClick={() => setAboutOpen(true)}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-purple-200 bg-purple-50 hover:bg-purple-100 text-xs font-bold text-[#6720C8] cursor-pointer whitespace-nowrap"
            >
              <Mail className="w-3.5 h-3.5" />
              Contact 14SD006
            </button>
            <button
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#7D2AE8] hover:bg-[#6720C8] text-white text-xs font-extrabold cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Créer
            </button>
            <button
              onClick={() => setAuthOpen(true)}
              className="inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full border border-slate-200 hover:bg-slate-50 cursor-pointer"
              title="Profil optionnel"
            >
              <span
                className="w-7 h-7 rounded-full text-white text-[11px] font-extrabold flex items-center justify-center"
                style={{ backgroundColor: user?.avatarColor ?? "#00C4CC" }}
              >
                {user ? user.name.slice(0, 2).toUpperCase() : <User className="w-3.5 h-3.5" />}
              </span>
              <span className="hidden xl:inline text-xs font-bold text-slate-700 max-w-[110px] truncate">
                {user ? user.callsign || user.name : "Profil libre"}
              </span>
            </button>
          </div>
        </header>

        {/* Loading overlay when launching editor */}
        {creating && (
          <div className="fixed inset-0 z-[120] bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center gap-3">
            <div className="w-12 h-12 rounded-2xl canva-gradient animate-pulse flex items-center justify-center text-white shadow-lg">
              <Sparkles className="w-6 h-6" />
            </div>
            <div className="text-sm font-extrabold text-slate-900">
              Ouverture du studio QSL Facile...
            </div>
          </div>
        )}

        {/* Toast */}
        {toast && (
          <div className="fixed bottom-6 right-6 z-[100] px-4 py-2.5 rounded-2xl bg-[#0D1216] text-white text-xs font-bold shadow-2xl flex items-center gap-2">
            <Check className="w-4 h-4 text-[#00C4CC]" />
            {toast}
          </div>
        )}

        <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-8 py-6 space-y-8">
          {/* ===================== HOME & TEMPLATES HERO ===================== */}
          {(tab === "home" || tab === "templates") && (
            <section className="canva-hero-gradient rounded-[28px] p-6 sm:p-10 text-white shadow-xl shadow-indigo-500/15 relative overflow-hidden">
              {/* Subtle ambient glow circles */}
              <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-white/10 blur-3xl pointer-events-none" />
              <div className="absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-cyan-200/15 blur-3xl pointer-events-none" />

              <div className="relative z-10 flex flex-col items-center text-center max-w-3xl mx-auto">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/15 border border-white/25 backdrop-blur-sm text-[11px] font-extrabold tracking-wide mb-3">
                  <Crown className="w-3.5 h-3.5 text-amber-300" />
                  QSL FACILE • TOUTES FONCTIONS CANVA PRO DÉVERROUILLÉES
                </span>
                <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                  {tab === "templates"
                    ? "Modèles QSL & Canva — 100 % gratuits"
                    : "Qu'allez-vous créer aujourd'hui ?"}
                </h1>
                <p className="mt-2 text-xs sm:text-sm text-white/90 font-medium">
                  Cartes QSL recto/verso 300 DPI, réseaux sociaux, présentations, logos, détourage photo IA, export PNG transparent, SVG & PDF — créé par{" "}
                  <strong>{BRAND_INFO.creator}</strong>.
                </p>

                {/* Canva Iconic Search Bar */}
                <div className="mt-6 w-full max-w-2xl relative">
                  <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Rechercher vos designs ou un modèle (QSL, 14SD006, Instagram, CV, Logo, Diplôme...)"
                    className="w-full pl-12 pr-24 py-3.5 rounded-2xl bg-white text-slate-900 text-sm font-medium shadow-lg placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-white/35"
                  />
                  {search && (
                    <button
                      onClick={() => setSearch("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold cursor-pointer"
                    >
                      Effacer
                    </button>
                  )}
                </div>

                {/* Quick Format Circle Strip (Canva Signature) */}
                {tab === "home" && (
                  <div className="mt-7 w-full flex items-start justify-start sm:justify-center gap-3 sm:gap-4 overflow-x-auto no-scrollbar pb-1">
                    {DESIGN_FORMATS.filter((f) => f.popular).map((fmt) => (
                      <button
                        key={fmt.id}
                        onClick={() => createFromFormat(fmt)}
                        className="group flex flex-col items-center gap-1.5 w-[72px] shrink-0 cursor-pointer"
                        title={`${fmt.label} (${fmt.displaySize})`}
                      >
                        <div className="w-12 h-12 rounded-full bg-white text-[#0D1216] shadow-md group-hover:scale-110 group-hover:shadow-lg transition flex items-center justify-center">
                          <span style={{ color: fmt.badgeColor }}>
                            <FormatIcon name={fmt.icon} className="w-5 h-5" />
                          </span>
                        </div>
                        <span className="text-[11px] font-bold text-white/95 leading-tight text-center group-hover:text-white">
                          {fmt.shortLabel}
                        </span>
                      </button>
                    ))}
                    <button
                      onClick={() => setCreateOpen(true)}
                      className="group flex flex-col items-center gap-1.5 w-[72px] shrink-0 cursor-pointer"
                    >
                      <div className="w-12 h-12 rounded-full bg-white/20 border border-white/40 text-white group-hover:bg-white/30 group-hover:scale-110 transition flex items-center justify-center">
                        <Sliders className="w-5 h-5" />
                      </div>
                      <span className="text-[11px] font-bold text-white/95 leading-tight text-center">
                        Sur mesure
                      </span>
                    </button>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* ===================== HOME: RECENT DESIGNS ===================== */}
          {tab === "home" && (
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
                    Vos designs récents
                  </h2>
                  <p className="text-xs text-slate-500">
                    Sauvegardés automatiquement dans votre espace PostgreSQL
                  </p>
                </div>
                <button
                  onClick={() => setTab("projects")}
                  className="text-xs font-bold text-[#7D2AE8] hover:underline cursor-pointer"
                >
                  Voir tous ({designs.length}) →
                </button>
              </div>

              {filteredDesigns.length === 0 ? (
                <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center">
                  <p className="text-sm font-bold text-slate-700">
                    Aucun design ne correspond à votre recherche.
                  </p>
                  <button
                    onClick={() => setCreateOpen(true)}
                    className="mt-3 px-4 py-2 rounded-xl bg-[#7D2AE8] text-white text-xs font-bold cursor-pointer"
                  >
                    + Créer un nouveau design
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {filteredDesigns.slice(0, 8).map((d) => (
                    <DesignCard
                      key={d.id}
                      d={d}
                      folders={folders}
                      renaming={renamingId === d.id}
                      renameVal={renameVal}
                      onStartRename={() => {
                        setRenamingId(d.id);
                        setRenameVal(d.title);
                      }}
                      onRenameChange={setRenameVal}
                      onCommitRename={() => commitRename(d.id)}
                      onToggleStar={() => toggleStar(d)}
                      onDuplicate={() => duplicateDesign(d)}
                      onDelete={() => deleteDesign(d)}
                      onMoveFolder={(fid) => moveToFolder(d.id, fid)}
                    />
                  ))}
                </div>
              )}
            </section>
          )}

          {/* ===================== HOME: UNLOCKED PRO SPOTLIGHT ===================== */}
          {tab === "home" && !search && (
            <section className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
              {[
                {
                  title: "Effaceur d'arrière-plan",
                  desc: "Détourage intelligent & Chroma Key",
                  icon: Eraser,
                  color: "from-cyan-500 to-blue-600",
                  action: () => launchDemoWithTool("?action=bg-remove", "dsn-demo-detourage"),
                },
                {
                  title: "Atelier Cartes QSL",
                  desc: "Recto/Verso, tableau QSO & indicatif",
                  icon: Radio,
                  color: "from-indigo-500 to-purple-600",
                  action: () => launchDemoWithTool("?tool=qsl", "dsn-14sd006-officielle"),
                },
                {
                  title: "Redimensionnement",
                  desc: "Adapte vos pages en 1 clic",
                  icon: Maximize2,
                  color: "from-purple-600 to-pink-600",
                  action: () => launchDemoWithTool("?action=resize"),
                },
                {
                  title: "Export Pro 300 DPI",
                  desc: "PNG transparent, SVG, PDF & coupe",
                  icon: FileDown,
                  color: "from-emerald-500 to-teal-600",
                  action: () => launchDemoWithTool("?action=export"),
                },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <button
                    key={card.title}
                    onClick={card.action}
                    className="group bg-white rounded-2xl p-4 border border-slate-200 hover:border-[#7D2AE8] hover:shadow-md transition text-left flex items-start gap-3 cursor-pointer"
                  >
                    <div
                      className={`w-10 h-10 rounded-xl bg-gradient-to-br ${card.color} text-white flex items-center justify-center shrink-0 group-hover:scale-105 transition`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-slate-900 flex items-center gap-1">
                        <span className="truncate">{card.title}</span>
                        <Crown className="w-3 h-3 text-amber-500 shrink-0" />
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                        {card.desc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </section>
          )}

          {/* ===================== HOME & TEMPLATES: GALLERY ===================== */}
          {(tab === "home" || tab === "templates") && (
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
                    Modèles prêts à personnaliser
                  </h2>
                  <p className="text-xs text-slate-500">
                    Cartes QSL officielles 14SD006 & modèles Canva Pro — cliquez pour modifier dans l&apos;éditeur
                  </p>
                </div>
              </div>

              {/* Category filter pills */}
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                {TEMPLATE_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setTplCat(cat)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                      tplCat === cat
                        ? "bg-[#0D1216] text-white shadow-sm"
                        : "bg-white border border-slate-200 text-slate-700 hover:border-slate-400"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {filteredTemplates.map((tpl) => (
                  <div
                    key={tpl.id}
                    className="group bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-lg hover:border-[#7D2AE8]/50 transition flex flex-col"
                  >
                    <div className="relative aspect-[16/10] bg-slate-100 overflow-hidden">
                      {tpl.pagesJson?.[0] && (
                        <PageThumbnail
                          page={tpl.pagesJson[0]}
                          width={tpl.width}
                          height={tpl.height}
                          className="w-full h-full p-2 bg-[#ECEEF2]"
                        />
                      )}
                      <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-600/95 text-white text-[9px] font-extrabold shadow">
                        <Crown className="w-2.5 h-2.5 text-amber-200" />
                        PRO • GRATUIT
                      </span>
                      {tpl.pagesJson.length > 1 && (
                        <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded-md bg-black/75 text-white text-[10px] font-bold">
                          {tpl.pagesJson.length} pages
                        </span>
                      )}
                      {/* Hover overlay */}
                      <div className="absolute inset-0 bg-slate-950/55 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2 p-3">
                        <button
                          onClick={() => applyStarterTemplate(tpl)}
                          className="px-3.5 py-2 rounded-xl bg-[#7D2AE8] hover:bg-[#6720C8] text-white text-xs font-extrabold shadow-lg cursor-pointer"
                        >
                          Personnaliser
                        </button>
                        <button
                          onClick={() => {
                            setPreviewTpl(tpl);
                            setPreviewPageIdx(0);
                          }}
                          className="p-2 rounded-xl bg-white/95 hover:bg-white text-slate-900 shadow cursor-pointer"
                          title="Aperçu"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="p-3.5 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="text-xs font-extrabold text-slate-900 line-clamp-1">
                          {tpl.title}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                          {tpl.description}
                        </div>
                      </div>
                      <div className="mt-2.5 flex items-center justify-between text-[10px] text-slate-500 font-semibold">
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                          {tpl.category}
                        </span>
                        <span className="font-mono">
                          {formatDimensions(tpl.width, tpl.height, tpl.unit)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ===================== PROJECTS TAB ===================== */}
          {tab === "projects" && (
            <section className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-extrabold text-slate-900">
                    {starredOnly
                      ? "Designs favoris ★"
                      : selectedFolder
                        ? folders.find((f) => f.id === selectedFolder)?.name ?? "Dossier"
                        : "Tous vos projets"}
                  </h1>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {filteredDesigns.length} création{filteredDesigns.length > 1 ? "s" : ""} enregistrée{filteredDesigns.length > 1 ? "s" : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Filtrer vos projets..."
                      className="pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#7D2AE8]"
                    />
                  </div>
                  <button
                    onClick={() => setCreateOpen(true)}
                    className="px-3.5 py-2 rounded-xl bg-[#7D2AE8] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Nouveau
                  </button>
                </div>
              </div>

              {/* Folder chips */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => {
                    setSelectedFolder(null);
                    setStarredOnly(false);
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                    !selectedFolder && !starredOnly
                      ? "bg-[#0D1216] text-white"
                      : "bg-white border border-slate-200 text-slate-700"
                  }`}
                >
                  Tous ({designs.length})
                </button>
                <button
                  onClick={() => {
                    setStarredOnly(true);
                    setSelectedFolder(null);
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${
                    starredOnly
                      ? "bg-amber-500 text-white"
                      : "bg-white border border-slate-200 text-slate-700"
                  }`}
                >
                  <Star className="w-3 h-3 fill-current" /> Favoris (
                  {designs.filter((d) => d.isStarred).length})
                </button>
                {folders.map((f) => (
                  <button
                    key={f.id}
                    onClick={() => {
                      setSelectedFolder(f.id);
                      setStarredOnly(false);
                    }}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                      selectedFolder === f.id
                        ? "bg-[#7D2AE8] text-white"
                        : "bg-white border border-slate-200 text-slate-700"
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{
                        backgroundColor: selectedFolder === f.id ? "#FFFFFF" : f.color,
                      }}
                    />
                    {f.name} ({designs.filter((d) => d.folderId === f.id).length})
                  </button>
                ))}
              </div>

              {filteredDesigns.length === 0 ? (
                <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center">
                  <FolderOpen className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                  <div className="text-sm font-bold text-slate-700">Ce dossier est vide</div>
                  <button
                    onClick={() => setCreateOpen(true)}
                    className="mt-3 px-4 py-2 rounded-xl bg-[#7D2AE8] text-white text-xs font-bold cursor-pointer"
                  >
                    Créer un design ici
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {filteredDesigns.map((d) => (
                    <DesignCard
                      key={d.id}
                      d={d}
                      folders={folders}
                      renaming={renamingId === d.id}
                      renameVal={renameVal}
                      onStartRename={() => {
                        setRenamingId(d.id);
                        setRenameVal(d.title);
                      }}
                      onRenameChange={setRenameVal}
                      onCommitRename={() => commitRename(d.id)}
                      onToggleStar={() => toggleStar(d)}
                      onDuplicate={() => duplicateDesign(d)}
                      onDelete={() => deleteDesign(d)}
                      onMoveFolder={(fid) => moveToFolder(d.id, fid)}
                    />
                  ))}
                </div>
              )}
            </section>
          )}

          {/* ===================== BRAND KIT TAB (PRO UNLOCKED) ===================== */}
          {tab === "brand" && (
            <section className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold mb-1.5">
                    <Crown className="w-3 h-3 text-amber-500" />
                    FONCTION CANVA PRO — 100 % DÉVERROUILLÉE & ILLIMITÉE
                  </div>
                  <h1 className="text-2xl font-extrabold text-slate-900">
                    Identités visuelles (Brand Kits)
                  </h1>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Enregistrez vos palettes, polices et logos pour les appliquer en 1 clic dans l&apos;éditeur QSL Facile.
                  </p>
                </div>
                <button
                  onClick={() => setShowNewKitForm((v) => !v)}
                  className="px-4 py-2.5 rounded-xl bg-[#7D2AE8] hover:bg-[#6720C8] text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Nouveau kit de marque
                </button>
              </div>

              {showNewKitForm && (
                <form
                  onSubmit={createBrandKit}
                  className="bg-white rounded-3xl border border-purple-200 p-6 shadow-sm space-y-4"
                >
                  <div className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                    <Palette className="w-4 h-4 text-[#7D2AE8]" />
                    Créer un nouveau kit de marque
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <label className="space-y-1">
                      <span className="font-bold text-slate-600">Nom du kit *</span>
                      <input
                        required
                        value={newKitName}
                        onChange={(e) => setNewKitName(e.target.value)}
                        placeholder="Ex: Radio Club Div. 14 / Ma Marque"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-bold text-slate-600">Description</span>
                      <input
                        value={newKitDesc}
                        onChange={(e) => setNewKitDesc(e.target.value)}
                        placeholder="Charte officielle cartes QSL et flyers"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200"
                      />
                    </label>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <label className="space-y-1">
                      <span className="font-bold text-slate-600">Police Titre</span>
                      <select
                        value={newKitHeading}
                        onChange={(e) => setNewKitHeading(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200"
                      >
                        {GOOGLE_FONTS.map((g) => (
                          <option key={g.name} value={g.name}>
                            {g.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="space-y-1">
                      <span className="font-bold text-slate-600">Police Sous-titre</span>
                      <select
                        value={newKitSub}
                        onChange={(e) => setNewKitSub(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200"
                      >
                        {GOOGLE_FONTS.map((g) => (
                          <option key={g.name} value={g.name}>
                            {g.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="space-y-1">
                      <span className="font-bold text-slate-600">Police Corps</span>
                      <select
                        value={newKitBody}
                        onChange={(e) => setNewKitBody(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200"
                      >
                        {GOOGLE_FONTS.map((g) => (
                          <option key={g.name} value={g.name}>
                            {g.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-600 mb-2">Couleurs</div>
                    <div className="flex flex-wrap items-center gap-3">
                      {newKitColors.map((col, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2 py-1"
                        >
                          <input
                            type="color"
                            value={col.hex}
                            onChange={(e) =>
                              setNewKitColors((prev) =>
                                prev.map((c, i) =>
                                  i === idx ? { ...c, hex: e.target.value } : c
                                )
                              )
                            }
                            className="w-7 h-7 rounded cursor-pointer"
                          />
                          <span className="text-[11px] font-mono font-bold text-slate-700">
                            {col.hex.toUpperCase()}
                          </span>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() =>
                          setNewKitColors((prev) => [
                            ...prev,
                            { name: `Couleur ${prev.length + 1}`, hex: "#EC4899" },
                          ])
                        }
                        className="px-3 py-2 rounded-xl border border-dashed border-slate-300 text-xs font-bold text-slate-600 cursor-pointer"
                      >
                        + Couleur
                      </button>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowNewKitForm(false)}
                      className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold cursor-pointer"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-[#7D2AE8] text-white text-xs font-extrabold cursor-pointer"
                    >
                      Enregistrer le kit
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {brandKits.map((kit) => (
                  <div
                    key={kit.id}
                    className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-extrabold text-base text-slate-900">{kit.name}</h3>
                        <p className="text-xs text-slate-500 mt-0.5">{kit.description}</p>
                      </div>
                      <button
                        onClick={() => deleteBrandKit(kit.id)}
                        className="p-2 rounded-xl hover:bg-red-50 text-red-500 cursor-pointer"
                        title="Supprimer ce kit"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Colors */}
                    <div>
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-2">
                        Palette de couleurs
                      </div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        {kit.colors.map((c, idx) => (
                          <div key={idx} className="group flex flex-col items-center gap-1">
                            <label className="relative w-12 h-12 rounded-2xl border border-slate-200 shadow-xs cursor-pointer overflow-hidden block">
                              <span
                                className="block w-full h-full"
                                style={{ backgroundColor: c.hex }}
                              />
                              <input
                                type="color"
                                value={c.hex}
                                onChange={(e) => {
                                  const next = kit.colors.map((x, i) =>
                                    i === idx ? { ...x, hex: e.target.value } : x
                                  );
                                  updateKitColors(kit, next);
                                }}
                                className="sr-only"
                              />
                            </label>
                            <span className="text-[10px] font-mono text-slate-500">
                              {c.hex.toUpperCase()}
                            </span>
                          </div>
                        ))}
                        <button
                          onClick={() =>
                            updateKitColors(kit, [
                              ...kit.colors,
                              { name: "Nouvelle", hex: "#10B981" },
                            ])
                          }
                          className="w-12 h-12 rounded-2xl border-2 border-dashed border-slate-300 hover:border-[#7D2AE8] text-slate-400 hover:text-[#7D2AE8] flex items-center justify-center mb-4 cursor-pointer"
                          title="Ajouter une couleur"
                        >
                          <Plus className="w-5 h-5" />
                        </button>
                      </div>
                    </div>

                    {/* Typography */}
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1.5">
                      <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                        Typographies
                      </div>
                      <div
                        className="text-xl font-extrabold text-slate-900"
                        style={{ fontFamily: `"${kit.fonts.heading}", sans-serif` }}
                      >
                        Titre : {kit.fonts.heading}
                      </div>
                      <div
                        className="text-sm font-bold text-slate-700"
                        style={{ fontFamily: `"${kit.fonts.subheading}", sans-serif` }}
                      >
                        Sous-titre : {kit.fonts.subheading}
                      </div>
                      <div
                        className="text-xs text-slate-600"
                        style={{ fontFamily: `"${kit.fonts.body}", sans-serif` }}
                      >
                        Corps de texte : {kit.fonts.body}
                      </div>
                    </div>

                    {/* Logos */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                          Logos ({kit.logos?.length ?? 0})
                        </span>
                        <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-bold text-slate-700 cursor-pointer">
                          <Upload className="w-3 h-3" /> Importer un logo
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp,image/svg+xml"
                            className="hidden"
                            onChange={(e) => {
                              uploadKitLogo(kit, e.target.files?.[0] ?? null);
                              e.target.value = "";
                            }}
                          />
                        </label>
                      </div>
                      {kit.logos && kit.logos.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {kit.logos.map((lg) => (
                            <div
                              key={lg.id}
                              className="w-16 h-16 rounded-xl checkerboard-bg border border-slate-200 p-1.5 flex items-center justify-center"
                            >
                              <img
                                src={lg.url}
                                alt={lg.name}
                                className="max-w-full max-h-full object-contain"
                              />
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-xs text-slate-400">
                          Aucun logo importé pour ce kit.
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ===================== APPS & PRO TOOLS TAB ===================== */}
          {tab === "apps" && (
            <section className="space-y-6">
              <div>
                <h1 className="text-2xl font-extrabold text-slate-900">
                  Applications & Outils Studio IA (Déverrouillés)
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  Toutes les applications et fonctionnalités Canva Pro intégrées nativement dans QSL Facile.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {[
                  {
                    title: "Magic Studio IA — gemini-4-neon",
                    desc: "Écriture magique, design magique et traduction magique de vos pages, propulsés par Gemini 4 Neon (Google). Mode local disponible sans clé.",
                    icon: Wand2,
                    grad: "from-[#4285F4] via-[#7D2AE8] to-[#EC4899]",
                    action: () => launchDemoWithTool("?tool=apps", "dsn-14sd006-officielle"),
                  },
                  {
                    title: "Effaceur d'arrière-plan Photo",
                    desc: "Détourage pixel par pixel (bords automatiques + Chroma Key) avec tolérance et lissage des contours.",
                    icon: Eraser,
                    grad: "from-cyan-500 to-blue-600",
                    action: () => launchDemoWithTool("?action=bg-remove", "dsn-demo-detourage"),
                  },
                  {
                    title: "Atelier QSL & Tableaux QSO",
                    desc: "Générateur de cartes QSL Recto/Verso 14×9 cm, grilles QSO éditables, tampons QSL 100%, cocarde Div. 14.",
                    icon: Radio,
                    grad: "from-[#00C4CC] to-[#7D2AE8]",
                    action: () => launchDemoWithTool("?tool=qsl", "dsn-14sd006-officielle"),
                  },
                  {
                    title: "Redimensionnement Magique",
                    desc: "Convertissez n'importe quel design vers un autre format (QSL, Instagram, Story, A4, 16:9) avec mise à l'échelle auto.",
                    icon: Maximize2,
                    grad: "from-purple-600 to-pink-600",
                    action: () => launchDemoWithTool("?action=resize"),
                  },
                  {
                    title: "Générateur de QR Code Vectoriel",
                    desc: "Créez des QR codes personnalisés (eQSL mailto, QRZ.com, site web, texte) avec couleurs au choix.",
                    icon: QrCode,
                    grad: "from-slate-800 to-slate-950",
                    action: () => launchDemoWithTool("?tool=apps"),
                  },
                  {
                    title: "Graphiques & Tableaux",
                    desc: "Diagrammes en barres, courbes, anneaux et camemberts entièrement éditables avec séries colorées.",
                    icon: BarChart3,
                    grad: "from-indigo-500 to-cyan-500",
                    action: () => launchDemoWithTool("?tool=elements", "dsn-deck-presentation"),
                  },
                  {
                    title: "Dessin à main levée SVG",
                    desc: "Stylo fin, marqueur et surligneur transparent convertis en calques vectoriels déplaçables.",
                    icon: PenTool,
                    grad: "from-rose-500 to-orange-500",
                    action: () => launchDemoWithTool("?tool=draw"),
                  },
                  {
                    title: "Export HD Print & Transparent",
                    desc: "PNG 1×/2×/3× (300 DPI), PNG transparent, JPG, SVG vectoriel, PDF multi-pages avec repères de coupe 3mm.",
                    icon: FileDown,
                    grad: "from-emerald-500 to-teal-600",
                    action: () => launchDemoWithTool("?action=export"),
                  },
                  {
                    title: "Mode Présentation Diaporama",
                    desc: "Animez vos éléments & pages et présentez vos créations en plein écran avec défilement automatique.",
                    icon: Play,
                    grad: "from-amber-500 to-red-500",
                    action: () => launchDemoWithTool("?action=present", "dsn-deck-presentation"),
                  },
                  {
                    title: "Écriture Magique & Palettes IA",
                    desc: "Suggestions de textes QSL/marketing et harmonisation automatique des couleurs en 1 clic.",
                    icon: Sparkles,
                    grad: "from-violet-600 to-fuchsia-600",
                    action: () => launchDemoWithTool("?tool=apps"),
                  },
                ].map((tool) => {
                  const Icon = tool.icon;
                  return (
                    <div
                      key={tool.title}
                      className="bg-white rounded-3xl border border-slate-200 p-5 flex flex-col justify-between hover:shadow-md transition"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <div
                            className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${tool.grad} text-white flex items-center justify-center`}
                          >
                            <Icon className="w-5 h-5" />
                          </div>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-extrabold">
                            <Crown className="w-3 h-3 text-amber-500" />
                            DÉVERROUILLÉ
                          </span>
                        </div>
                        <h3 className="font-extrabold text-sm text-slate-900">{tool.title}</h3>
                        <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{tool.desc}</p>
                      </div>
                      <button
                        onClick={tool.action}
                        className="mt-4 w-full py-2 rounded-xl bg-slate-900 hover:bg-[#7D2AE8] text-white text-xs font-bold transition cursor-pointer"
                      >
                        Ouvrir dans l&apos;éditeur →
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </main>

        {/* Clean Footer Attribution */}
        <footer className="mt-auto border-t border-slate-200 bg-white px-6 py-4">
          <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <strong className="text-slate-900">{BRAND_INFO.appName}</strong>
              <span>•</span>
              <span>
                Créé par <strong className="text-[#7D2AE8]">{BRAND_INFO.creator}</strong> ({BRAND_INFO.division})
              </span>
            </div>
            <div className="flex items-center gap-4">
              <a
                href={`mailto:${BRAND_INFO.email}?subject=QSL%20Facile`}
                className="inline-flex items-center gap-1.5 font-mono font-semibold text-slate-800 hover:text-[#7D2AE8]"
              >
                <Mail className="w-3.5 h-3.5 text-[#00A8B5]" />
                {BRAND_INFO.email}
              </a>
              <button
                onClick={() => setAboutOpen(true)}
                className="text-[#7D2AE8] font-bold hover:underline cursor-pointer"
              >
                Formulaire de contact
              </button>
            </div>
          </div>
        </footer>
      </div>

      {/* ===================== CREATE DESIGN MODAL ===================== */}
      {createOpen && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/55 backdrop-blur-sm p-4"
          onClick={() => setCreateOpen(false)}
        >
          <div
            className="w-full max-w-2xl max-h-[88vh] overflow-y-auto studio-scroll bg-white rounded-3xl shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="font-extrabold text-base text-slate-900">Créer un nouveau design</h2>
              <button
                onClick={() => setCreateOpen(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-3">
                  Formats prédéfinis (QSL & Canva)
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {DESIGN_FORMATS.map((fmt) => (
                    <button
                      key={fmt.id}
                      onClick={() => createFromFormat(fmt)}
                      className="p-3 rounded-2xl border border-slate-200 hover:border-[#7D2AE8] hover:bg-purple-50/40 text-left flex items-center gap-2.5 transition cursor-pointer"
                    >
                      <div
                        className="w-9 h-9 rounded-xl text-white flex items-center justify-center shrink-0"
                        style={{ background: fmt.gradient }}
                      >
                        <FormatIcon name={fmt.icon} className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 truncate">
                          {fmt.shortLabel}
                        </div>
                        <div className="text-[10px] font-mono text-slate-500 truncate">
                          {fmt.displaySize}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <form
                onSubmit={createCustomDesign}
                className="pt-5 border-t border-slate-200 space-y-3"
              >
                <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  Dimensions personnalisées
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <label className="space-y-1 sm:col-span-2">
                    <span className="font-bold text-slate-600">Titre</span>
                    <input
                      value={customTitle}
                      onChange={(e) => setCustomTitle(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    />
                  </label>
                  <div className="grid grid-cols-3 gap-2 sm:col-span-2">
                    <label className="space-y-1">
                      <span className="font-bold text-slate-600">Largeur (px)</span>
                      <input
                        type="number"
                        min={100}
                        max={8000}
                        value={customW}
                        onChange={(e) => setCustomW(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono font-bold"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-bold text-slate-600">Hauteur (px)</span>
                      <input
                        type="number"
                        min={100}
                        max={8000}
                        value={customH}
                        onChange={(e) => setCustomH(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono font-bold"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-bold text-slate-600">Unité</span>
                      <select
                        value={customUnit}
                        onChange={(e) =>
                          setCustomUnit(e.target.value as "px" | "mm" | "cm" | "in")
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-200"
                      >
                        <option value="px">px</option>
                        <option value="mm">mm</option>
                        <option value="cm">cm</option>
                        <option value="in">in</option>
                      </select>
                    </label>
                  </div>
                  <label className="flex items-center gap-2 font-bold text-slate-600">
                    <span>Couleur de fond :</span>
                    <input
                      type="color"
                      value={customBg}
                      onChange={(e) => setCustomBg(e.target.value)}
                      className="w-8 h-7 rounded cursor-pointer"
                    />
                  </label>
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#7D2AE8] hover:bg-[#6720C8] text-white font-extrabold text-sm cursor-pointer"
                >
                  Créer avec ces dimensions
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ===================== TEMPLATE PREVIEW MODAL ===================== */}
      {previewTpl && (
        <div
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
          onClick={() => setPreviewTpl(null)}
        >
          <div
            className="w-full max-w-3xl bg-white rounded-3xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
              <div>
                <h3 className="font-extrabold text-base text-slate-900">{previewTpl.title}</h3>
                <p className="text-xs text-slate-500">
                  {previewTpl.category} •{" "}
                  {formatDimensions(previewTpl.width, previewTpl.height, previewTpl.unit)} • par{" "}
                  {previewTpl.authorName}
                </p>
              </div>
              <button
                onClick={() => setPreviewTpl(null)}
                className="p-1.5 rounded-full hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 bg-[#EBECF0] flex flex-col items-center">
              <div className="w-full h-[360px]">
                <PageThumbnail
                  page={previewTpl.pagesJson[previewPageIdx] ?? previewTpl.pagesJson[0]}
                  width={previewTpl.width}
                  height={previewTpl.height}
                  className="w-full h-full"
                />
              </div>
              {previewTpl.pagesJson.length > 1 && (
                <div className="mt-4 flex items-center gap-2">
                  {previewTpl.pagesJson.map((pg, i) => (
                    <button
                      key={pg.id}
                      onClick={() => setPreviewPageIdx(i)}
                      className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer ${
                        i === previewPageIdx
                          ? "bg-[#7D2AE8] text-white"
                          : "bg-white text-slate-700 border border-slate-200"
                      }`}
                    >
                      {i + 1}. {pg.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="px-6 py-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-600 max-w-md">{previewTpl.description}</p>
              <button
                onClick={() => {
                  const t = previewTpl;
                  setPreviewTpl(null);
                  applyStarterTemplate(t);
                }}
                className="px-5 py-2.5 rounded-xl bg-[#7D2AE8] hover:bg-[#6720C8] text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                Personnaliser ce modèle (Gratuit)
              </button>
            </div>
          </div>
        </div>
      )}

      <AboutContactModal open={aboutOpen} onClose={() => setAboutOpen(false)} />
      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        user={user}
        onUserChange={setUser}
      />
    </div>
  );
}

function DesignCard({
  d,
  folders,
  renaming,
  renameVal,
  onStartRename,
  onRenameChange,
  onCommitRename,
  onToggleStar,
  onDuplicate,
  onDelete,
  onMoveFolder,
}: {
  d: DesignRecord;
  folders: FolderRecord[];
  renaming: boolean;
  renameVal: string;
  onStartRename: () => void;
  onRenameChange: (v: string) => void;
  onCommitRename: () => void;
  onToggleStar: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onMoveFolder: (fid: string | null) => void;
}) {
  return (
    <div className="group bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-lg hover:border-[#7D2AE8]/50 transition flex flex-col">
      <div className="relative aspect-[16/10] bg-[#ECEEF2] overflow-hidden">
        <Link href={`/editor/${d.id}`} className="block w-full h-full p-2">
          {d.pagesJson?.[0] ? (
            <PageThumbnail
              page={d.pagesJson[0]}
              width={d.width}
              height={d.height}
              className="w-full h-full"
            />
          ) : (
            <div className="w-full h-full bg-white rounded-lg" />
          )}
        </Link>

        <button
          onClick={onToggleStar}
          className={`absolute top-2.5 left-2.5 p-1.5 rounded-full backdrop-blur-sm shadow transition cursor-pointer ${
            d.isStarred
              ? "bg-amber-400 text-white"
              : "bg-white/85 text-slate-500 opacity-0 group-hover:opacity-100 hover:text-amber-500"
          }`}
          title="Favori"
        >
          <Star className={`w-3.5 h-3.5 ${d.isStarred ? "fill-current" : ""}`} />
        </button>

        <div className="absolute top-2.5 right-2.5 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
          <button
            onClick={onDuplicate}
            className="p-1.5 rounded-full bg-white/95 hover:bg-white text-slate-700 shadow cursor-pointer"
            title="Dupliquer"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
          <Link
            href={`/share/${d.shareSlug || d.id}`}
            target="_blank"
            className="p-1.5 rounded-full bg-white/95 hover:bg-white text-slate-700 shadow"
            title="Aperçu partagé"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <button
            onClick={onDelete}
            className="p-1.5 rounded-full bg-white/95 hover:bg-red-50 text-red-600 shadow cursor-pointer"
            title="Supprimer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>

        {(d.pagesJson?.length ?? 1) > 1 && (
          <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/70 text-white text-[9px] font-bold">
            {d.pagesJson.length} p.
          </span>
        )}
      </div>

      <div className="p-3.5 space-y-2">
        <div className="flex items-center gap-1.5">
          {renaming ? (
            <input
              autoFocus
              value={renameVal}
              onChange={(e) => onRenameChange(e.target.value)}
              onBlur={onCommitRename}
              onKeyDown={(e) => {
                if (e.key === "Enter") onCommitRename();
              }}
              className="flex-1 text-xs font-bold px-2 py-1 rounded border border-[#7D2AE8] focus:outline-none"
            />
          ) : (
            <>
              <Link
                href={`/editor/${d.id}`}
                className="flex-1 text-xs font-extrabold text-slate-900 hover:text-[#7D2AE8] truncate"
              >
                {d.title}
              </Link>
              <button
                onClick={onStartRename}
                className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-700 cursor-pointer"
                title="Renommer"
              >
                <Edit3 className="w-3 h-3" />
              </button>
            </>
          )}
        </div>
        <div className="flex items-center justify-between gap-2 text-[10px] text-slate-500">
          <span className="font-mono truncate">
            {formatDimensions(d.width, d.height, d.unit)}
          </span>
          <select
            value={d.folderId ?? ""}
            onChange={(e) => onMoveFolder(e.target.value || null)}
            className="text-[10px] bg-slate-50 border border-slate-200 rounded-md px-1.5 py-0.5 text-slate-600 max-w-[115px] cursor-pointer"
            title="Classer dans un dossier"
          >
            <option value="">Sans dossier</option>
            {folders.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
