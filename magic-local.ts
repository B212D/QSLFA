import { getLuminance } from "./canvas-utils";

/**
 * Types partagés de Magic Studio + générateurs locaux (utilisés sans clé Gemini
 * ou si gemini-4-neon est momentanément indisponible).
 */

export type MagicKind = "qsl" | "slogan" | "social" | "description" | "invitation";
export type MagicTone = "chaleureux" | "professionnel" | "fun" | "elegant" | "technique";
export type MagicMood = "radio" | "tech" | "luxe" | "nature" | "fun" | "minimal";

export interface MagicPalette {
  background: string;
  surface: string;
  primary: string;
  accent: string;
  text: string;
}

export interface MagicDesignSpec {
  headline: string;
  subheadline: string;
  body: string;
  badge: string;
  cta: string;
  palette: MagicPalette;
  headingFont: string;
  bodyFont: string;
  mood: MagicMood;
  gradient: boolean;
}

export const MAGIC_KIND_LABELS: Record<MagicKind, string> = {
  qsl: "Message de carte QSL / radio",
  slogan: "Slogan / accroche",
  social: "Publication réseaux sociaux",
  description: "Description produit / service",
  invitation: "Invitation / événement",
};

export const MAGIC_TONE_LABELS: Record<MagicTone, string> = {
  chaleureux: "Chaleureux",
  professionnel: "Professionnel",
  fun: "Fun & dynamique",
  elegant: "Élégant",
  technique: "Technique / DX",
};

export const MAGIC_MOODS: MagicMood[] = ["radio", "tech", "luxe", "nature", "fun", "minimal"];

export const MAGIC_LANGUAGES: { code: string; label: string }[] = [
  { code: "en", label: "Anglais" },
  { code: "es", label: "Espagnol" },
  { code: "de", label: "Allemand" },
  { code: "it", label: "Italien" },
  { code: "pt", label: "Portugais" },
  { code: "nl", label: "Néerlandais" },
  { code: "pl", label: "Polonais" },
  { code: "ru", label: "Russe" },
  { code: "ja", label: "Japonais" },
  { code: "zh", label: "Chinois simplifié" },
  { code: "ar", label: "Arabe" },
  { code: "fr", label: "Français" },
];

interface MoodPreset {
  palette: MagicPalette;
  headingFont: string;
  bodyFont: string;
  badge: string;
  subheadline: string;
  body: string;
  cta: string;
  gradient: boolean;
}

const MOOD_PRESETS: Record<MagicMood, MoodPreset> = {
  radio: {
    palette: { background: "#0B1120", surface: "#1E1B4B", primary: "#00C4CC", accent: "#F59E0B", text: "#FFFFFF" },
    headingFont: "Orbitron",
    bodyFont: "Space Mono",
    badge: "QSL • DX • 2026",
    subheadline: "Confirmation de contact radio • 73's & 51's",
    body: "Merci pour ce QSO ! Bonne propagation, amitiés radio et au plaisir de vous retrouver sur l'air.",
    cta: "PSE QSL • TNX QSL",
    gradient: true,
  },
  tech: {
    palette: { background: "#0D1216", surface: "#312E81", primary: "#7D2AE8", accent: "#00C4CC", text: "#FFFFFF" },
    headingFont: "Plus Jakarta Sans",
    bodyFont: "Inter",
    badge: "NOUVEAUTÉ 2026",
    subheadline: "Conçu avec QSL Facile",
    body: "Des visuels professionnels en quelques clics, sans limite et 100 % personnalisables.",
    cta: "Découvrir →",
    gradient: true,
  },
  luxe: {
    palette: { background: "#141414", surface: "#2A2216", primary: "#D4AF37", accent: "#F5E6B3", text: "#FFFFFF" },
    headingFont: "Cinzel",
    bodyFont: "Lora",
    badge: "ÉDITION LIMITÉE",
    subheadline: "Une création d'exception",
    body: "Un savoir-faire raffiné et des détails soignés pour un moment inoubliable.",
    cta: "Réserver",
    gradient: true,
  },
  nature: {
    palette: { background: "#0F241D", surface: "#14532D", primary: "#10B981", accent: "#FBBF24", text: "#ECFDF5" },
    headingFont: "Playfair Display",
    bodyFont: "Poppins",
    badge: "100 % NATUREL",
    subheadline: "Naturellement authentique",
    body: "Des produits authentiques, choisis avec soin, pour prendre le temps de vivre.",
    cta: "En savoir plus →",
    gradient: true,
  },
  fun: {
    palette: { background: "#1E102F", surface: "#4C1D95", primary: "#EC4899", accent: "#FDE047", text: "#FFFFFF" },
    headingFont: "Anton",
    bodyFont: "Montserrat",
    badge: "NOUVEAU",
    subheadline: "Le rendez-vous à ne pas manquer",
    body: "Ambiance, surprises et bonne humeur : préparez-vous pour un moment inoubliable !",
    cta: "J'en profite !",
    gradient: true,
  },
  minimal: {
    palette: { background: "#F7F3EC", surface: "#FFFFFF", primary: "#1F2937", accent: "#B45309", text: "#0F172A" },
    headingFont: "Montserrat",
    bodyFont: "Inter",
    badge: "ESSENTIEL",
    subheadline: "Simple. Clair. Efficace.",
    body: "L'essentiel, présenté avec clarté pour aller droit au but.",
    cta: "En savoir plus",
    gradient: false,
  },
};

const CALLSIGN_RE = /\b\d{1,3}[A-Z]{1,3}\d{1,4}(?:\/[A-Z0-9]{1,4})?\b/i;

const STOP_WORDS = new Set([
  "pour", "avec", "dans", "une", "des", "les", "mon", "mes", "ma", "notre", "nos",
  "votre", "vos", "sur", "aux", "par", "ambiance", "style", "fond", "un", "le", "la",
  "de", "du", "et", "en", "the", "and", "for", "with",
]);

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function detectMood(brief: string): MagicMood {
  const p = brief.toLowerCase();
  if (/qsl|qso|radio|dx|antenne|14sd|cibi|\bcb\b|onde|fr[ée]quence|sota|indicatif|eqsl/.test(p) || CALLSIGN_RE.test(brief)) {
    return "radio";
  }
  if (/luxe|mariage|[ée]l[ée]gan|gala|prestige|dipl[ôo]me|award|certificat/.test(p)) return "luxe";
  if (/caf[ée]|nature|bio|jardin|montagne|alpes|for[êe]t|plage|vert|[ée]colo/.test(p)) return "nature";
  if (/f[êe]te|anniv|party|soir[ée]e|fun|enfant|promo|soldes|concert|festival/.test(p)) return "fun";
  if (/minimal|sobre|simple|[ée]pur[ée]|\bcv\b|business|corporate|professionnel/.test(p)) return "minimal";
  return "tech";
}

export function localDesignSpec(prompt: string): MagicDesignSpec {
  const brief = prompt.replace(/["“”«»]/g, "").replace(/\s+/g, " ").trim();
  const mood = detectMood(brief);
  const preset = MOOD_PRESETS[mood];
  const callsign = brief.match(CALLSIGN_RE)?.[0]?.toUpperCase();
  const keywords = brief
    .split(" ")
    .map((word) => word.replace(/[.,;:!?()]/g, ""))
    .filter((word) => word.length > 1 && !STOP_WORDS.has(word.toLowerCase()));
  const headline =
    (callsign ?? keywords.slice(0, 3).map(capitalize).join(" ")).slice(0, 28) || "QSL Facile";

  return {
    headline,
    subheadline: preset.subheadline,
    body: preset.body,
    badge: preset.badge,
    cta: preset.cta,
    palette: { ...preset.palette },
    headingFont: preset.headingFont,
    bodyFont: preset.bodyFont,
    mood,
    gradient: preset.gradient,
  };
}

export function localWriteSuggestions(
  topic: string,
  kind: MagicKind,
  tone: MagicTone,
  count: number
): string[] {
  const subject = topic.replace(/\s+/g, " ").trim() || "QSL Facile";
  const Subject = capitalize(subject);
  const bank: Record<MagicKind, string[]> = {
    qsl: [
      `${Subject} — merci pour ce superbe QSO ! 73's & 51's depuis la France.`,
      `Confirmation de contact radio : ${subject}. Bonne propagation et au plaisir sur l'air !`,
      `${Subject} • QSL 100 % • PSE QSL / TNX QSL via eQSL : bruno312design@gmail.com`,
      `Un grand merci pour ce contact DX — ${subject}. Amitiés radio et 73's !`,
      `${Subject} : signal reçu 5/9, modulation parfaite. 73's de toute la station !`,
    ],
    slogan: [
      `${Subject}, tout simplement.`,
      `${Subject} : l'essentiel, en mieux.`,
      `Osez ${subject}.`,
      `${Subject} — conçu pour marquer les esprits.`,
      `Avec ${subject}, chaque détail compte.`,
    ],
    social: [
      `✨ Nouveau : ${subject} ! Dites-nous en commentaire ce que vous en pensez.`,
      `On vous présente ${subject} — enregistrez ce post pour ne rien manquer 📌`,
      `${Subject} : les coulisses de notre dernière création 🎨`,
      `Votre avis compte ! ${Subject}, plutôt oui ou plutôt non ?`,
    ],
    description: [
      `${Subject} allie qualité, simplicité et style pour un résultat professionnel.`,
      `Découvrez ${subject} : pensé pour vous faire gagner du temps au quotidien.`,
      `${Subject} — une finition soignée et des détails qui font la différence.`,
      `Avec ${subject}, profitez d'une expérience fluide, fiable et élégante.`,
    ],
    invitation: [
      `Vous êtes invité(e) : ${subject} ! Rejoignez-nous pour un moment inoubliable.`,
      `Réservez la date : ${subject}. Entrée libre, bonne humeur garantie !`,
      `${Subject} — on compte sur votre présence ! Infos et inscriptions en message privé.`,
      `Save the date : ${subject}. Plus d'infos très bientôt.`,
    ],
  };

  const list = bank[kind];
  const seed = Array.from(subject).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const total = Math.min(Math.max(1, count), list.length);
  const results: string[] = [];
  for (let i = 0; i < total; i++) {
    let line = list[(seed + i) % list.length];
    if (tone === "fun" && !line.includes("🎉") && !line.includes("✨")) line = `${line} 🎉`;
    if (tone === "professionnel" || tone === "elegant") line = line.replace(/\s*!/g, ".").replace(/\.\./g, ".");
    if (tone === "technique" && kind === "qsl") line = `${line} • RST 5/9`;
    results.push(line);
  }
  return results;
}

const HEX_RE = /^#[0-9a-fA-F]{6}$/;

/** Valide et complète la réponse JSON du modèle (couleurs, polices, longueurs, contraste). */
export function sanitizeDesignSpec(
  input: unknown,
  fallback: MagicDesignSpec,
  allowedFonts: string[]
): MagicDesignSpec {
  const src = (typeof input === "object" && input !== null ? input : {}) as Record<string, unknown>;
  const paletteSrc = (
    typeof src.palette === "object" && src.palette !== null ? src.palette : {}
  ) as Record<string, unknown>;

  const text = (value: unknown, max: number, fb: string) =>
    typeof value === "string" && value.trim() ? value.trim().replace(/\s+/g, " ").slice(0, max) : fb;
  const hex = (value: unknown, fb: string) =>
    typeof value === "string" && HEX_RE.test(value.trim()) ? value.trim().toUpperCase() : fb;
  const font = (value: unknown, fb: string) =>
    typeof value === "string" && allowedFonts.includes(value.trim()) ? value.trim() : fb;
  const moodRaw = typeof src.mood === "string" ? src.mood.trim().toLowerCase() : "";
  const mood = (MAGIC_MOODS as string[]).includes(moodRaw) ? (moodRaw as MagicMood) : fallback.mood;

  const spec: MagicDesignSpec = {
    headline: text(src.headline, 40, fallback.headline),
    subheadline: text(src.subheadline, 90, fallback.subheadline),
    body: text(src.body, 200, fallback.body),
    badge: text(src.badge, 32, fallback.badge).toUpperCase(),
    cta: typeof src.cta === "string" ? src.cta.trim().replace(/\s+/g, " ").slice(0, 36) : fallback.cta,
    palette: {
      background: hex(paletteSrc.background, fallback.palette.background),
      surface: hex(paletteSrc.surface, fallback.palette.surface),
      primary: hex(paletteSrc.primary, fallback.palette.primary),
      accent: hex(paletteSrc.accent, fallback.palette.accent),
      text: hex(paletteSrc.text, fallback.palette.text),
    },
    headingFont: font(src.headingFont, fallback.headingFont),
    bodyFont: font(src.bodyFont, fallback.bodyFont),
    mood,
    gradient: typeof src.gradient === "boolean" ? src.gradient : fallback.gradient,
  };

  const bgLum = getLuminance(spec.palette.background);
  if (Math.abs(getLuminance(spec.palette.text) - bgLum) < 0.45) {
    spec.palette.text = bgLum < 0.5 ? "#FFFFFF" : "#0F172A";
  }
  return spec;
}
