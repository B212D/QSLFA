import type { AnimationKind, ImageFilters, ShapeKind } from "./types";

export const BRAND_INFO = {
  appName: "QSL Facile",
  creator: "14SD006 Bruno",
  callsign: "14SD006",
  operator: "Bruno",
  division: "Division 14 — France",
  email: "bruno312design@gmail.com",
  tagline:
    "Studio de création graphique complet style Canva — 100 % des fonctionnalités Pro déverrouillées & gratuites",
  version: "Édition Pro Intégrale Déverrouillée",
};

export interface DesignFormatPreset {
  id: string;
  label: string;
  shortLabel: string;
  category: string;
  width: number;
  height: number;
  unit: "px" | "mm" | "cm" | "in";
  displaySize: string;
  badgeColor: string;
  gradient: string;
  icon: string;
  popular?: boolean;
}

export const DESIGN_FORMATS: DesignFormatPreset[] = [
  {
    id: "qsl-eu",
    label: "Carte QSL (14×9 cm)",
    shortLabel: "Carte QSL",
    category: "Carte QSL",
    width: 1400,
    height: 900,
    unit: "mm",
    displaySize: "140 × 90 mm",
    badgeColor: "#00C4CC",
    gradient: "linear-gradient(135deg, #00C4CC 0%, #7D2AE8 100%)",
    icon: "radio",
    popular: true,
  },
  {
    id: "qsl-us",
    label: "Carte QSL US / DX",
    shortLabel: "QSL DX",
    category: "Carte QSL",
    width: 1650,
    height: 1050,
    unit: "in",
    displaySize: "5.5 × 3.5 in",
    badgeColor: "#5E35B1",
    gradient: "linear-gradient(135deg, #4338CA 0%, #06B6D4 100%)",
    icon: "globe",
  },
  {
    id: "qrz-banner",
    label: "Bannière QRZ / Station",
    shortLabel: "Bannière DX",
    category: "Carte QSL",
    width: 1200,
    height: 400,
    unit: "px",
    displaySize: "1200 × 400 px",
    badgeColor: "#0EA5E9",
    gradient: "linear-gradient(135deg, #0284C7 0%, #6366F1 100%)",
    icon: "antenna",
    popular: true,
  },
  {
    id: "diplome-dx",
    label: "Diplôme / Award DX",
    shortLabel: "Diplôme",
    category: "Certificat",
    width: 1600,
    height: 1130,
    unit: "mm",
    displaySize: "297 × 210 mm",
    badgeColor: "#D97706",
    gradient: "linear-gradient(135deg, #F59E0B 0%, #B45309 100%)",
    icon: "award",
  },
  {
    id: "instagram-post",
    label: "Post Instagram",
    shortLabel: "Instagram",
    category: "Réseaux sociaux",
    width: 1080,
    height: 1080,
    unit: "px",
    displaySize: "1080 × 1080 px",
    badgeColor: "#EC4899",
    gradient: "linear-gradient(135deg, #F43F5E 0%, #EC4899 50%, #A855F7 100%)",
    icon: "instagram",
    popular: true,
  },
  {
    id: "story-reel",
    label: "Story / Reel / TikTok",
    shortLabel: "Story 9:16",
    category: "Réseaux sociaux",
    width: 1080,
    height: 1920,
    unit: "px",
    displaySize: "1080 × 1920 px",
    badgeColor: "#E11D48",
    gradient: "linear-gradient(135deg, #FF512F 0%, #DD2476 100%)",
    icon: "smartphone",
    popular: true,
  },
  {
    id: "presentation",
    label: "Présentation 16:9",
    shortLabel: "Présentation",
    category: "Présentation",
    width: 1920,
    height: 1080,
    unit: "px",
    displaySize: "1920 × 1080 px",
    badgeColor: "#F97316",
    gradient: "linear-gradient(135deg, #FB923C 0%, #F43F5E 100%)",
    icon: "presentation",
    popular: true,
  },
  {
    id: "youtube-thumb",
    label: "Miniature YouTube",
    shortLabel: "YouTube",
    category: "Vidéo",
    width: 1280,
    height: 720,
    unit: "px",
    displaySize: "1280 × 720 px",
    badgeColor: "#EF4444",
    gradient: "linear-gradient(135deg, #EF4444 0%, #B91C1C 100%)",
    icon: "play",
    popular: true,
  },
  {
    id: "poster-a4",
    label: "Affiche / Document A4",
    shortLabel: "Affiche A4",
    category: "Impression",
    width: 1240,
    height: 1754,
    unit: "mm",
    displaySize: "210 × 297 mm",
    badgeColor: "#10B981",
    gradient: "linear-gradient(135deg, #10B981 0%, #0D9488 100%)",
    icon: "file-text",
    popular: true,
  },
  {
    id: "logo",
    label: "Logo / Écusson",
    shortLabel: "Logo",
    category: "Logo",
    width: 1000,
    height: 1000,
    unit: "px",
    displaySize: "1000 × 1000 px",
    badgeColor: "#8B5CF6",
    gradient: "linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)",
    icon: "sparkles",
    popular: true,
  },
  {
    id: "business-card",
    label: "Carte de visite",
    shortLabel: "Carte visite",
    category: "Impression",
    width: 1050,
    height: 600,
    unit: "mm",
    displaySize: "85 × 55 mm",
    badgeColor: "#3B82F6",
    gradient: "linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%)",
    icon: "credit-card",
    popular: true,
  },
  {
    id: "flyer",
    label: "Flyer A5",
    shortLabel: "Flyer",
    category: "Impression",
    width: 1050,
    height: 1485,
    unit: "mm",
    displaySize: "148 × 210 mm",
    badgeColor: "#14B8A6",
    gradient: "linear-gradient(135deg, #14B8A6 0%, #0EA5E9 100%)",
    icon: "layout",
  },
  {
    id: "facebook-cover",
    label: "Couverture Facebook",
    shortLabel: "Facebook",
    category: "Réseaux sociaux",
    width: 1640,
    height: 624,
    unit: "px",
    displaySize: "1640 × 624 px",
    badgeColor: "#2563EB",
    gradient: "linear-gradient(135deg, #2563EB 0%, #0284C7 100%)",
    icon: "image",
  },
  {
    id: "linkedin-banner",
    label: "Bannière LinkedIn",
    shortLabel: "LinkedIn",
    category: "Réseaux sociaux",
    width: 1584,
    height: 396,
    unit: "px",
    displaySize: "1584 × 396 px",
    badgeColor: "#0369A1",
    gradient: "linear-gradient(135deg, #0369A1 0%, #1E3A8A 100%)",
    icon: "briefcase",
  },
  {
    id: "whiteboard",
    label: "Tableau blanc",
    shortLabel: "Tableau blanc",
    category: "Tableau blanc",
    width: 1920,
    height: 1280,
    unit: "px",
    displaySize: "1920 × 1280 px",
    badgeColor: "#06B6D4",
    gradient: "linear-gradient(135deg, #06B6D4 0%, #10B981 100%)",
    icon: "pen-tool",
  },
  {
    id: "cv-resume",
    label: "CV Moderne",
    shortLabel: "CV",
    category: "Document",
    width: 1240,
    height: 1754,
    unit: "mm",
    displaySize: "210 × 297 mm",
    badgeColor: "#6366F1",
    gradient: "linear-gradient(135deg, #6366F1 0%, #7D2AE8 100%)",
    icon: "user",
  },
];

export const TEMPLATE_CATEGORIES = [
  "Tous",
  "Carte QSL",
  "Réseaux sociaux",
  "Présentation",
  "Impression",
  "Vidéo",
  "Logo",
  "Certificat",
  "Document",
];

export const GOOGLE_FONTS = [
  { name: "Plus Jakarta Sans", label: "Plus Jakarta Sans", style: "Moderne" },
  { name: "Montserrat", label: "Montserrat", style: "Géométrique" },
  { name: "Poppins", label: "Poppins", style: "Sans-serif" },
  { name: "Inter", label: "Inter", style: "Épuré" },
  { name: "Roboto", label: "Roboto", style: "Classique" },
  { name: "Bebas Neue", label: "Bebas Neue", style: "Affiche / DX" },
  { name: "Anton", label: "Anton", style: "Impact" },
  { name: "Oswald", label: "Oswald", style: "Condensé" },
  { name: "Orbitron", label: "Orbitron", style: "Radio / Tech" },
  { name: "Righteous", label: "Righteous", style: "Rétro" },
  { name: "Playfair Display", label: "Playfair Display", style: "Éditorial" },
  { name: "Cinzel", label: "Cinzel", style: "Diplôme / Luxe" },
  { name: "Lora", label: "Lora", style: "Serif" },
  { name: "Pacifico", label: "Pacifico", style: "Script" },
  { name: "Dancing Script", label: "Dancing Script", style: "Calligraphie" },
  { name: "Caveat", label: "Caveat", style: "Manuscrit" },
  { name: "Space Mono", label: "Space Mono", style: "Code / QSO" },
  { name: "JetBrains Mono", label: "JetBrains Mono", style: "Monospace" },
];

export interface FontPairing {
  id: string;
  name: string;
  heading: string;
  headingFont: string;
  headingSize: number;
  headingColor: string;
  sub: string;
  subFont: string;
  subSize: number;
  subColor: string;
  bg: string;
}

export const FONT_PAIRINGS: FontPairing[] = [
  {
    id: "qsl-dx",
    name: "Indicatif DX",
    heading: "14SD006",
    headingFont: "Orbitron",
    headingSize: 58,
    headingColor: "#00F0FF",
    sub: "OPÉRATEUR BRUNO • FRANCE DIV. 14",
    subFont: "Space Mono",
    subSize: 18,
    subColor: "#E2E8F0",
    bg: "linear-gradient(135deg,#0B1120,#1E1B4B)",
  },
  {
    id: "qsl-vintage",
    name: "QSL Rétro",
    heading: "73's & 51's",
    headingFont: "Pacifico",
    headingSize: 56,
    headingColor: "#F59E0B",
    sub: "MERCI POUR CE CONTACT RADIO",
    subFont: "Oswald",
    subSize: 20,
    subColor: "#FEF3C7",
    bg: "linear-gradient(135deg,#292524,#44403C)",
  },
  {
    id: "impact-yt",
    name: "Impact Studio",
    heading: "SUPER OFFRE",
    headingFont: "Anton",
    headingSize: 64,
    headingColor: "#FFFFFF",
    sub: "TOUT EST DÉVERROUILLÉ",
    subFont: "Montserrat",
    subSize: 20,
    subColor: "#FDE047",
    bg: "linear-gradient(135deg,#7D2AE8,#EC4899)",
  },
  {
    id: "luxe-serif",
    name: "Éditorial Luxe",
    heading: "Collection",
    headingFont: "Playfair Display",
    headingSize: 56,
    headingColor: "#1F2937",
    sub: "ÉDITION LIMITÉE • PARIS",
    subFont: "Montserrat",
    subSize: 16,
    subColor: "#6B7280",
    bg: "#F8F5F0",
  },
  {
    id: "diplome-gold",
    name: "Certificat Or",
    heading: "DIPLÔME DX",
    headingFont: "Cinzel",
    headingSize: 52,
    headingColor: "#D97706",
    sub: "DÉCERNÉ AVEC FÉLICITATIONS",
    subFont: "Lora",
    subSize: 18,
    subColor: "#1E293B",
    bg: "#FFFBEB",
  },
  {
    id: "neon-cyber",
    name: "Néon Fréquence",
    heading: "27.555 MHz",
    headingFont: "Bebas Neue",
    headingSize: 68,
    headingColor: "#38BDF8",
    sub: "USB INTERNATIONAL CALL",
    subFont: "JetBrains Mono",
    subSize: 18,
    subColor: "#C084FC",
    bg: "#090D1F",
  },
  {
    id: "hand-cafe",
    name: "Artisanal",
    heading: "Bonjour !",
    headingFont: "Dancing Script",
    headingSize: 62,
    headingColor: "#78350F",
    sub: "CAFÉ TORRÉFIÉ SUR PLACE",
    subFont: "Poppins",
    subSize: 17,
    subColor: "#92400E",
    bg: "#FEF7ED",
  },
  {
    id: "modern-clean",
    name: "Moderne Tech",
    heading: "QSL Facile",
    headingFont: "Plus Jakarta Sans",
    headingSize: 54,
    headingColor: "#0D1216",
    sub: "DESIGN RAPIDE & ILLIMITÉ",
    subFont: "Inter",
    subSize: 18,
    subColor: "#7D2AE8",
    bg: "#F3E8FF",
  },
];

export const PHOTO_FILTERS: {
  id: string;
  label: string;
  values: Partial<ImageFilters>;
}[] = [
  { id: "none", label: "Aucun", values: { brightness: 100, contrast: 100, saturate: 100, grayscale: 0, sepia: 0, hueRotate: 0, blur: 0, invert: 0 } },
  { id: "vivid", label: "Éclatant", values: { brightness: 108, contrast: 118, saturate: 145, sepia: 0, grayscale: 0, hueRotate: 0 } },
  { id: "festive", label: "Festif", values: { brightness: 112, contrast: 110, saturate: 135, sepia: 12, hueRotate: -6 } },
  { id: "retro", label: "Rétro DX", values: { brightness: 104, contrast: 96, saturate: 82, sepia: 38, grayscale: 0, hueRotate: -8 } },
  { id: "cinema", label: "Cinéma", values: { brightness: 94, contrast: 128, saturate: 92, sepia: 10, hueRotate: -10 } },
  { id: "nordic", label: "Nordique", values: { brightness: 106, contrast: 104, saturate: 72, sepia: 0, hueRotate: 14 } },
  { id: "solar", label: "Solaire", values: { brightness: 116, contrast: 112, saturate: 132, sepia: 25, hueRotate: 8 } },
  { id: "bw", label: "Noir & Blanc", values: { brightness: 104, contrast: 122, saturate: 0, grayscale: 100, sepia: 0 } },
  { id: "noir", label: "Film Noir", values: { brightness: 90, contrast: 155, saturate: 0, grayscale: 100, sepia: 0 } },
  { id: "neon", label: "Néon", values: { brightness: 108, contrast: 130, saturate: 175, hueRotate: 24, sepia: 0 } },
  { id: "pastel", label: "Pastel", values: { brightness: 118, contrast: 84, saturate: 88, sepia: 10 } },
  { id: "emerald", label: "Émeraude", values: { brightness: 98, contrast: 115, saturate: 118, hueRotate: 65, sepia: 8 } },
];

export const GRADIENT_PRESETS: { name: string; value: string }[] = [
  { name: "Canva Signature", value: "linear-gradient(135deg, #00C4CC 0%, #5B43F1 52%, #7D2AE8 100%)" },
  { name: "Nuit DX Spatiale", value: "linear-gradient(135deg, #060B1E 0%, #172554 55%, #3B0764 100%)" },
  { name: "Aurore Boréale", value: "linear-gradient(135deg, #0F172A 0%, #0D9488 55%, #8B5CF6 100%)" },
  { name: "Coucher de soleil", value: "linear-gradient(135deg, #F97316 0%, #EC4899 55%, #7D2AE8 100%)" },
  { name: "France Div. 14", value: "linear-gradient(110deg, #0F2B6B 0%, #1D4ED8 38%, #F8FAFC 50%, #DC2626 100%)" },
  { name: "Or Royal", value: "linear-gradient(135deg, #1C1917 0%, #78350F 50%, #F59E0B 100%)" },
  { name: "Océan Cyan", value: "linear-gradient(135deg, #06B6D4 0%, #3B82F6 100%)" },
  { name: "Corail Doux", value: "linear-gradient(135deg, #FF9A9E 0%, #FECFEF 100%)" },
  { name: "Lavande Brume", value: "linear-gradient(135deg, #E0C3FC 0%, #8EC5FC 100%)" },
  { name: "Menthe Fraîche", value: "linear-gradient(135deg, #D4FC79 0%, #96E6A1 100%)" },
  { name: "Crème Solaire", value: "linear-gradient(135deg, #F6D365 0%, #FDA085 100%)" },
  { name: "Cyber Magenta", value: "linear-gradient(135deg, #111827 0%, #6D28D9 50%, #F43F5E 100%)" },
  { name: "Émeraude Profond", value: "linear-gradient(135deg, #022C22 0%, #047857 60%, #10B981 100%)" },
  { name: "Anthracite Pro", value: "linear-gradient(135deg, #0D1216 0%, #1E293B 60%, #334155 100%)" },
  { name: "Sable Minimal", value: "linear-gradient(135deg, #FDFCFB 0%, #E2D1C3 100%)" },
  { name: "Indigo Électrique", value: "linear-gradient(135deg, #312E81 0%, #4F46E5 50%, #06B6D4 100%)" },
  { name: "Fraise Néon", value: "linear-gradient(135deg, #FF0844 0%, #FFB199 100%)" },
  { name: "Radial Halo", value: "radial-gradient(circle at 30% 25%, #7D2AE8 0%, #1E1B4B 48%, #070A16 100%)" },
];

export const COLOR_PALETTES: {
  id: string;
  name: string;
  bg: string;
  colors: string[];
}[] = [
  { id: "canva", name: "QSL Facile Signature", bg: "#0D1216", colors: ["#00C4CC", "#5B43F1", "#7D2AE8", "#FFFFFF", "#F4F5F7"] },
  { id: "sd14", name: "14SD Sugar Delta", bg: "#0B1120", colors: ["#0EA5E9", "#F59E0B", "#EF4444", "#F8FAFC", "#1E293B"] },
  { id: "sunset", name: "Sunset Propagation", bg: "#1E102F", colors: ["#FF6B6B", "#F59E0B", "#EC4899", "#FDE68A", "#FFFFFF"] },
  { id: "luxe", name: "Luxe Or & Obsidienne", bg: "#141414", colors: ["#D4AF37", "#F5E6B3", "#A16207", "#FFFFFF", "#262626"] },
  { id: "editorial", name: "Éditorial Crème", bg: "#F7F3EC", colors: ["#1F2937", "#B45309", "#D97706", "#78716C", "#FFFFFF"] },
  { id: "cyber", name: "Cyber Ondes", bg: "#060818", colors: ["#00F5D4", "#00BBF9", "#9B5DE5", "#F15BB5", "#FEE440"] },
  { id: "ocean", name: "Atlantique DX", bg: "#071E2E", colors: ["#0284C7", "#38BDF8", "#7DD3FC", "#E0F2FE", "#F97316"] },
  { id: "pastel", name: "Pastel Douceur", bg: "#FFF5F7", colors: ["#F472B6", "#A78BFA", "#34D399", "#60A5FA", "#374151"] },
  { id: "vintage", name: "Shack Vintage 70s", bg: "#2B2118", colors: ["#E07A5F", "#F2CC8F", "#81B29A", "#F4F1DE", "#3D405B"] },
  { id: "forest", name: "SOTA Alpin", bg: "#0F241D", colors: ["#10B981", "#6EE7B7", "#FBBF24", "#ECFDF5", "#1F3B31"] },
];

export const SHAPE_CATALOG: {
  kind: ShapeKind;
  label: string;
  defaultW: number;
  defaultH: number;
  defaultFill: string;
  category: string;
}[] = [
  { kind: "rect", label: "Rectangle", defaultW: 260, defaultH: 180, defaultFill: "#7D2AE8", category: "Basiques" },
  { kind: "rounded-rect", label: "Arrondi", defaultW: 260, defaultH: 180, defaultFill: "#00C4CC", category: "Basiques" },
  { kind: "pill", label: "Pilule", defaultW: 280, defaultH: 76, defaultFill: "#5B43F1", category: "Basiques" },
  { kind: "circle", label: "Cercle", defaultW: 200, defaultH: 200, defaultFill: "#EC4899", category: "Basiques" },
  { kind: "triangle", label: "Triangle", defaultW: 220, defaultH: 200, defaultFill: "#F59E0B", category: "Basiques" },
  { kind: "diamond", label: "Losange", defaultW: 200, defaultH: 200, defaultFill: "#0EA5E9", category: "Basiques" },
  { kind: "pentagon", label: "Pentagone", defaultW: 200, defaultH: 200, defaultFill: "#10B981", category: "Polygones" },
  { kind: "hexagon", label: "Hexagone", defaultW: 220, defaultH: 200, defaultFill: "#6366F1", category: "Polygones" },
  { kind: "octagon", label: "Octogone", defaultW: 200, defaultH: 200, defaultFill: "#14B8A6", category: "Polygones" },
  { kind: "star-5", label: "Étoile 5", defaultW: 200, defaultH: 200, defaultFill: "#F59E0B", category: "Étoiles & Badges" },
  { kind: "star-6", label: "Étoile 6", defaultW: 200, defaultH: 200, defaultFill: "#8B5CF6", category: "Étoiles & Badges" },
  { kind: "star-8", label: "Étoile 8", defaultW: 200, defaultH: 200, defaultFill: "#EF4444", category: "Étoiles & Badges" },
  { kind: "badge", label: "Sceau Badge", defaultW: 210, defaultH: 210, defaultFill: "#D97706", category: "Étoiles & Badges" },
  { kind: "shield", label: "Écusson / Bouclier", defaultW: 190, defaultH: 220, defaultFill: "#1D4ED8", category: "Étoiles & Badges" },
  { kind: "ribbon", label: "Ruban", defaultW: 340, defaultH: 90, defaultFill: "#DC2626", category: "Étoiles & Badges" },
  { kind: "arrow-right", label: "Flèche", defaultW: 260, defaultH: 110, defaultFill: "#00C4CC", category: "Flèches & Bulles" },
  { kind: "arrow-double", label: "Double flèche", defaultW: 280, defaultH: 100, defaultFill: "#7D2AE8", category: "Flèches & Bulles" },
  { kind: "bubble", label: "Bulle texte", defaultW: 260, defaultH: 190, defaultFill: "#FFFFFF", category: "Flèches & Bulles" },
  { kind: "heart", label: "Cœur", defaultW: 200, defaultH: 185, defaultFill: "#F43F5E", category: "Décoration" },
  { kind: "arch", label: "Arche", defaultW: 200, defaultH: 260, defaultFill: "#A855F7", category: "Décoration" },
  { kind: "lightning", label: "Éclair RF", defaultW: 150, defaultH: 220, defaultFill: "#FACC15", category: "Décoration" },
];

export interface VectorGraphicItem {
  id: string;
  label: string;
  category: "Radio & QSL" | "Design & Stickers" | "Flèches & Séparateurs";
  viewBox: string;
  defaultColor: string;
  accentColor?: string;
  markup: string;
}

export const VECTOR_GRAPHICS: VectorGraphicItem[] = [
  {
    id: "yagi-antenna",
    label: "Antenne Yagi DX",
    category: "Radio & QSL",
    viewBox: "0 0 100 100",
    defaultColor: "#00C4CC",
    markup:
      '<path d="M50 88V18M20 34H80M28 24H72M34 15H66M14 45H86M36 88H64M42 88L50 62L58 88" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="50" cy="12" r="4" fill="currentColor"/>',
  },
  {
    id: "radio-tower",
    label: "Pylône & Ondes",
    category: "Radio & QSL",
    viewBox: "0 0 100 100",
    defaultColor: "#38BDF8",
    markup:
      '<path d="M32 90L50 38L68 90M39 70H61M44 54H56" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="50" cy="34" r="6" fill="currentColor"/><path d="M33 22a22 22 0 0 0 0 24M67 22a22 22 0 0 1 0 24M21 12a36 36 0 0 0 0 44M79 12a36 36 0 0 1 0 44" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" fill="none"/>',
  },
  {
    id: "dx-globe",
    label: "Globe Monde DX",
    category: "Radio & QSL",
    viewBox: "0 0 100 100",
    defaultColor: "#00C4CC",
    markup:
      '<circle cx="50" cy="50" r="38" stroke="currentColor" stroke-width="4.5" fill="none"/><ellipse cx="50" cy="50" rx="18" ry="38" stroke="currentColor" stroke-width="3.5" fill="none"/><path d="M12 50H88M18 30H82M18 70H82" stroke="currentColor" stroke-width="3.5" fill="none"/><path d="M22 26C42 6 66 8 84 28" stroke="currentColor" stroke-width="3" stroke-dasharray="4 4" fill="none"/>',
  },
  {
    id: "radio-mic",
    label: "Micro Radio",
    category: "Radio & QSL",
    viewBox: "0 0 100 100",
    defaultColor: "#F59E0B",
    markup:
      '<rect x="34" y="14" width="32" height="44" rx="16" stroke="currentColor" stroke-width="5" fill="none"/><path d="M34 30H66M34 40H66M22 46a28 28 0 0 0 56 0M50 74V90M32 90H68" stroke="currentColor" stroke-width="5" stroke-linecap="round" fill="none"/>',
  },
  {
    id: "signal-meter",
    label: "S-Mètre 5/9+",
    category: "Radio & QSL",
    viewBox: "0 0 100 100",
    defaultColor: "#10B981",
    markup:
      '<rect x="10" y="20" width="80" height="60" rx="10" stroke="currentColor" stroke-width="5" fill="none"/><path d="M22 62a28 28 0 0 1 56 0" stroke="currentColor" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M50 66L69 41" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="66" r="5" fill="currentColor"/>',
  },
  {
    id: "sine-wave",
    label: "Onde Fréquence",
    category: "Radio & QSL",
    viewBox: "0 0 120 60",
    defaultColor: "#7D2AE8",
    markup:
      '<path d="M4 30Q18 4 32 30T60 30T88 30T116 30" stroke="currentColor" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M4 30H116" stroke="currentColor" stroke-width="1.5" stroke-dasharray="4 4" opacity="0.5"/>',
  },
  {
    id: "satellite-dx",
    label: "Satellite QO-100",
    category: "Radio & QSL",
    viewBox: "0 0 100 100",
    defaultColor: "#60A5FA",
    markup:
      '<rect x="40" y="40" width="20" height="20" rx="3" transform="rotate(45 50 50)" stroke="currentColor" stroke-width="4.5" fill="none"/><rect x="12" y="16" width="24" height="14" rx="2" transform="rotate(45 24 23)" stroke="currentColor" stroke-width="4" fill="none"/><rect x="64" y="70" width="24" height="14" rx="2" transform="rotate(45 76 77)" stroke="currentColor" stroke-width="4" fill="none"/><path d="M32 32L42 42M58 58L68 68M35 65a18 18 0 0 1-14 14M44 74a28 28 0 0 1-22 20" stroke="currentColor" stroke-width="4" stroke-linecap="round" fill="none"/>',
  },
  {
    id: "compass-rose",
    label: "Boussole Azimut",
    category: "Radio & QSL",
    viewBox: "0 0 100 100",
    defaultColor: "#F59E0B",
    markup:
      '<circle cx="50" cy="50" r="38" stroke="currentColor" stroke-width="4" fill="none"/><polygon points="50,16 58,48 50,42 42,48" fill="currentColor"/><polygon points="50,84 58,52 50,58 42,52" stroke="currentColor" stroke-width="3" fill="none"/><path d="M12 50H22M78 50H88" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
  },
  {
    id: "headphones-op",
    label: "Casque Opérateur",
    category: "Radio & QSL",
    viewBox: "0 0 100 100",
    defaultColor: "#C084FC",
    markup:
      '<path d="M18 54V48a32 32 0 0 1 64 0v6" stroke="currentColor" stroke-width="6" stroke-linecap="round" fill="none"/><rect x="12" y="50" width="16" height="28" rx="8" fill="currentColor"/><rect x="72" y="50" width="16" height="28" rx="8" fill="currentColor"/><path d="M80 76c0 10-12 14-26 14" stroke="currentColor" stroke-width="4" stroke-linecap="round" fill="none"/>',
  },
  {
    id: "qsl-stamp",
    label: "Tampon QSL OK",
    category: "Radio & QSL",
    viewBox: "0 0 160 70",
    defaultColor: "#10B981",
    markup:
      '<rect x="5" y="5" width="150" height="60" rx="10" stroke="currentColor" stroke-width="5" stroke-dasharray="10 4" fill="none"/><rect x="13" y="13" width="134" height="44" rx="6" stroke="currentColor" stroke-width="2" fill="none"/><text x="80" y="43" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="800" font-size="22" letter-spacing="3" fill="currentColor">QSL 100%</text>',
  },
  {
    id: "france-flag-badge",
    label: "Cocarde Div. 14",
    category: "Radio & QSL",
    viewBox: "0 0 100 100",
    defaultColor: "#1D4ED8",
    markup:
      '<circle cx="50" cy="50" r="44" fill="#DC2626"/><circle cx="50" cy="50" r="30" fill="#FFFFFF"/><circle cx="50" cy="50" r="16" fill="#1D4ED8"/>',
  },
  {
    id: "morse-bars",
    label: "Code Morse CQ",
    category: "Radio & QSL",
    viewBox: "0 0 180 40",
    defaultColor: "#FACC15",
    markup:
      '<rect x="4" y="14" width="24" height="12" rx="6" fill="currentColor"/><circle cx="40" cy="20" r="6" fill="currentColor"/><rect x="54" y="14" width="24" height="12" rx="6" fill="currentColor"/><circle cx="90" cy="20" r="6" fill="currentColor"/><rect x="112" y="14" width="22" height="12" rx="6" fill="currentColor"/><rect x="140" y="14" width="22" height="12" rx="6" fill="currentColor"/><circle cx="172" cy="20" r="6" fill="currentColor"/>',
  },
  {
    id: "sparkles-pro",
    label: "Étoiles Magiques",
    category: "Design & Stickers",
    viewBox: "0 0 100 100",
    defaultColor: "#F59E0B",
    markup:
      '<path d="M50 8L58 38L88 46L58 54L50 84L42 54L12 46L42 38Z" fill="currentColor"/><path d="M82 12L85 21L94 24L85 27L82 36L79 27L70 24L79 21Z" fill="currentColor" opacity="0.8"/><path d="M20 70L22 77L29 79L22 81L20 88L18 81L11 79L18 77Z" fill="currentColor" opacity="0.8"/>',
  },
  {
    id: "crown-unlocked",
    label: "Couronne Pro",
    category: "Design & Stickers",
    viewBox: "0 0 100 80",
    defaultColor: "#F59E0B",
    markup:
      '<path d="M12 62L6 22L30 40L50 12L70 40L94 22L88 62Z" fill="currentColor"/><rect x="12" y="66" width="76" height="8" rx="4" fill="currentColor"/>',
  },
  {
    id: "trophy-award",
    label: "Trophée Award",
    category: "Design & Stickers",
    viewBox: "0 0 100 100",
    defaultColor: "#D97706",
    markup:
      '<path d="M28 16H72V40a22 22 0 0 1-44 0V16Z" stroke="currentColor" stroke-width="5" fill="none"/><path d="M28 24H14a10 10 0 0 0 10 18h4M72 24h14a10 10 0 0 1-10 18h-4M50 62V82M32 82H68" stroke="currentColor" stroke-width="5" stroke-linecap="round" fill="none"/>',
  },
  {
    id: "laurel-wreath",
    label: "Couronne Laurier",
    category: "Design & Stickers",
    viewBox: "0 0 120 100",
    defaultColor: "#D4AF37",
    markup:
      '<path d="M36 86C16 74 10 46 24 20M84 86C104 74 110 46 96 20" stroke="currentColor" stroke-width="4" stroke-linecap="round" fill="none"/><circle cx="17" cy="54" r="6" fill="currentColor"/><circle cx="18" cy="36" r="5.5" fill="currentColor"/><circle cx="24" cy="70" r="6" fill="currentColor"/><circle cx="103" cy="54" r="6" fill="currentColor"/><circle cx="102" cy="36" r="5.5" fill="currentColor"/><circle cx="96" cy="70" r="6" fill="currentColor"/><path d="M60 12L63 21L72 21L65 26L68 35L60 29L52 35L55 26L48 21L57 21Z" fill="currentColor"/>',
  },
  {
    id: "check-verified",
    label: "Badge Vérifié",
    category: "Design & Stickers",
    viewBox: "0 0 100 100",
    defaultColor: "#00C4CC",
    markup:
      '<circle cx="50" cy="50" r="40" fill="currentColor"/><path d="M31 51L44 64L69 36" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
  },
  {
    id: "dots-grid",
    label: "Grille Points Déco",
    category: "Design & Stickers",
    viewBox: "0 0 100 100",
    defaultColor: "#7D2AE8",
    markup:
      '<g fill="currentColor"><circle cx="14" cy="14" r="4"/><circle cx="38" cy="14" r="4"/><circle cx="62" cy="14" r="4"/><circle cx="86" cy="14" r="4"/><circle cx="14" cy="38" r="4"/><circle cx="38" cy="38" r="4"/><circle cx="62" cy="38" r="4"/><circle cx="86" cy="38" r="4"/><circle cx="14" cy="62" r="4"/><circle cx="38" cy="62" r="4"/><circle cx="62" cy="62" r="4"/><circle cx="86" cy="62" r="4"/><circle cx="14" cy="86" r="4"/><circle cx="38" cy="86" r="4"/><circle cx="62" cy="86" r="4"/><circle cx="86" cy="86" r="4"/></g>',
  },
  {
    id: "organic-blob",
    label: "Forme Organique",
    category: "Design & Stickers",
    viewBox: "0 0 200 200",
    defaultColor: "#A855F7",
    markup:
      '<path d="M148 34C178 58 190 106 168 142C146 178 90 192 52 170C14 148 6 92 26 54C46 16 118 10 148 34Z" fill="currentColor"/>',
  },
  {
    id: "divider-ornate",
    label: "Séparateur Luxe",
    category: "Flèches & Séparateurs",
    viewBox: "0 0 240 24",
    defaultColor: "#D4AF37",
    markup:
      '<line x1="6" y1="12" x2="96" y2="12" stroke="currentColor" stroke-width="2.5"/><polygon points="120,3 130,12 120,21 110,12" fill="currentColor"/><line x1="144" y1="12" x2="234" y2="12" stroke="currentColor" stroke-width="2.5"/>',
  },
  {
    id: "curved-arrow",
    label: "Flèche Courbe",
    category: "Flèches & Séparateurs",
    viewBox: "0 0 120 80",
    defaultColor: "#EC4899",
    markup:
      '<path d="M14 62C28 16 74 12 104 38" stroke="currentColor" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M84 40L106 40L100 18" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
  },
  {
    id: "corner-frame",
    label: "Cadre Viseur DX",
    category: "Flèches & Séparateurs",
    viewBox: "0 0 200 120",
    defaultColor: "#00C4CC",
    markup:
      '<path d="M6 28V6H28M172 6H194V28M6 92V114H28M172 114H194V92" stroke="currentColor" stroke-width="5" stroke-linecap="round" fill="none"/>',
  },
];

export const STOCK_PHOTOS = [
  {
    id: "stock-dx-sunset",
    name: "Antenne Yagi Coucher de Soleil",
    url: "/images/qsl-dx-sunset.jpg",
    category: "Radio & QSL",
    width: 1400,
    height: 900,
  },
  {
    id: "stock-earth-orbit",
    name: "Terre depuis l'Orbite — Europe",
    url: "/images/qsl-earth-orbit.jpg",
    category: "Radio & QSL",
    width: 1400,
    height: 900,
  },
  {
    id: "stock-vintage-shack",
    name: "Station Shack Radio Rétro",
    url: "/images/qsl-vintage-shack.jpg",
    category: "Radio & QSL",
    width: 1400,
    height: 900,
  },
  {
    id: "stock-alps-portable",
    name: "Expédition DX Alpes (SOTA)",
    url: "/images/qsl-alps-portable.jpg",
    category: "Radio & QSL",
    width: 1400,
    height: 900,
  },
  {
    id: "stock-paris-aerial",
    name: "Paris & France Heure Dorée",
    url: "/images/template-paris-aerial.jpg",
    category: "Paysages",
    width: 1400,
    height: 900,
  },
  {
    id: "stock-abstract-neon",
    name: "Vagues 3D Néon Iridescent",
    url: "/images/template-abstract-neon.jpg",
    category: "Abstrait",
    width: 1400,
    height: 900,
  },
  {
    id: "stock-coffee-art",
    name: "Café Latte Artisanal",
    url: "/images/template-coffee-art.jpg",
    category: "Lifestyle",
    width: 1200,
    height: 1200,
  },
  {
    id: "stock-product-sneaker",
    name: "Sneaker Studio (Test Détourage)",
    url: "/images/template-product-sneaker.jpg",
    category: "Produit",
    width: 1200,
    height: 1200,
  },
];

export const ANIMATION_PRESETS: {
  id: AnimationKind;
  label: string;
  description: string;
}[] = [
  { id: "none", label: "Aucune", description: "Affichage statique" },
  { id: "fade", label: "Fondu", description: "Apparition en douceur" },
  { id: "rise", label: "Montée", description: "Glisse vers le haut" },
  { id: "pan-left", label: "Panorama ←", description: "Entre depuis la droite" },
  { id: "pan-right", label: "Panorama →", description: "Entre depuis la gauche" },
  { id: "zoom", label: "Zoom", description: "Agrandissement progressif" },
  { id: "pop", label: "Pop", description: "Éclat dynamique" },
  { id: "bounce", label: "Rebond", description: "Entrée élastique" },
  { id: "float", label: "Flottement", description: "Lévitation continue" },
  { id: "pulse", label: "Pulsation", description: "Battement subtil" },
  { id: "spin-slow", label: "Rotation", description: "Tourne lentement" },
];

export const AI_TEXT_SUGGESTIONS: {
  category: string;
  prompts: string[];
}[] = [
  {
    category: "Radio & QSL",
    prompts: [
      "14SD006 Bruno — Confirmation QSO 100% • 73's & 51's chaleureux depuis la France !",
      "Merci pour cet excellent contact DX sur 27.555 MHz USB ! Au plaisir de vous retrouver sur les ondes.",
      "Station 14SD006 • Division 14 France • PSE / TNX QSL Direct ou eQSL : bruno312design@gmail.com",
      "Activation Spéciale SOTA / Portable — Sommets des Alpes Françaises • Équipement QRP",
      "Bonne propagation, amitiés radioamateur & 73's de toute la station Sugar Delta 14SD006 !",
    ],
  },
  {
    category: "Marketing & Promo",
    prompts: [
      "Découvrez la nouvelle collection Printemps — Édition Limitée & Design Exclusif",
      "Offre Spéciale -30 % ce week-end uniquement • Créez sans aucune limite",
      "100 % Déverrouillé. Zéro abonnement. Toute la puissance créative en un clic.",
      "Transformez vos idées en visuels mémorables en moins de 2 minutes.",
    ],
  },
  {
    category: "Réseaux sociaux",
    prompts: [
      "Nouveau post ! Dites-nous en commentaire votre design préféré ✨",
      "5 astuces pro pour réussir vos cartes QSL et impression 300 DPI 🎯",
      "Dans les coulisses de la création — conçu avec QSL Facile par 14SD006 Bruno",
    ],
  },
];

export function buildCssFilter(f?: ImageFilters): string {
  if (!f) return "none";
  const parts: string[] = [];
  if (f.brightness !== 100) parts.push(`brightness(${f.brightness}%)`);
  if (f.contrast !== 100) parts.push(`contrast(${f.contrast}%)`);
  if (f.saturate !== 100) parts.push(`saturate(${f.saturate}%)`);
  if (f.blur > 0) parts.push(`blur(${f.blur}px)`);
  if (f.grayscale > 0) parts.push(`grayscale(${f.grayscale}%)`);
  if (f.sepia > 0) parts.push(`sepia(${f.sepia}%)`);
  if (f.hueRotate !== 0) parts.push(`hue-rotate(${f.hueRotate}deg)`);
  if (f.invert > 0) parts.push(`invert(${f.invert}%)`);
  return parts.length > 0 ? parts.join(" ") : "none";
}

export function getImageMaskClipPath(mask?: string): string | undefined {
  switch (mask) {
    case "circle":
      return "circle(50% at 50% 50%)";
    case "hexagon":
      return "polygon(25% 5%, 75% 5%, 98% 50%, 75% 95%, 25% 95%, 2% 50%)";
    case "diamond":
      return "polygon(50% 2%, 98% 50%, 50% 98%, 2% 50%)";
    case "star":
      return "polygon(50% 2%, 61% 35%, 97% 35%, 68% 57%, 79% 92%, 50% 70%, 21% 92%, 32% 57%, 3% 35%, 39% 35%)";
    case "arch":
      return "inset(0% 0% 0% 0% round 50% 50% 0% 0%)";
    case "heart":
      return "path('M 50 90 C 20 70 2 50 2 28 C 2 12 16 2 30 2 C 40 2 47 8 50 16 C 53 8 60 2 70 2 C 84 2 98 12 98 28 C 98 50 80 70 50 90 Z')";
    default:
      return undefined;
  }
}

export function getShapeSvgPath(kind: ShapeKind): {
  viewBox: string;
  tag: "polygon" | "path" | "rect" | "ellipse";
  attrs: Record<string, string | number>;
} {
  switch (kind) {
    case "circle":
      return { viewBox: "0 0 100 100", tag: "ellipse", attrs: { cx: 50, cy: 50, rx: 48, ry: 48 } };
    case "rounded-rect":
      return { viewBox: "0 0 100 100", tag: "rect", attrs: { x: 2, y: 2, width: 96, height: 96, rx: 18 } };
    case "pill":
      return { viewBox: "0 0 200 60", tag: "rect", attrs: { x: 2, y: 2, width: 196, height: 56, rx: 28 } };
    case "triangle":
      return { viewBox: "0 0 100 100", tag: "polygon", attrs: { points: "50,4 97,96 3,96" } };
    case "diamond":
      return { viewBox: "0 0 100 100", tag: "polygon", attrs: { points: "50,3 97,50 50,97 3,50" } };
    case "pentagon":
      return { viewBox: "0 0 100 100", tag: "polygon", attrs: { points: "50,3 97,38 79,95 21,95 3,38" } };
    case "hexagon":
      return { viewBox: "0 0 100 100", tag: "polygon", attrs: { points: "25,4 75,4 98,50 75,96 25,96 2,50" } };
    case "octagon":
      return { viewBox: "0 0 100 100", tag: "polygon", attrs: { points: "30,3 70,3 97,30 97,70 70,97 30,97 3,70 3,30" } };
    case "star-5":
      return { viewBox: "0 0 100 100", tag: "polygon", attrs: { points: "50,3 63,36 98,37 70,59 80,94 50,73 20,94 30,59 2,37 37,36" } };
    case "star-6":
      return { viewBox: "0 0 100 100", tag: "polygon", attrs: { points: "50,2 62,27 91,25 76,50 91,75 62,73 50,98 38,73 9,75 24,50 9,25 38,27" } };
    case "star-8":
      return { viewBox: "0 0 100 100", tag: "polygon", attrs: { points: "50,2 59,24 84,16 76,41 98,50 76,59 84,84 59,76 50,98 41,76 16,84 24,59 2,50 24,41 16,16 41,24" } };
    case "badge":
      return {
        viewBox: "0 0 100 100",
        tag: "polygon",
        attrs: {
          points:
            "50,2 58,11 70,7 74,19 86,20 85,33 96,40 90,50 96,60 85,67 86,80 74,81 70,93 58,89 50,98 42,89 30,93 26,81 14,80 15,67 4,60 10,50 4,40 15,33 14,20 26,19 30,7 42,11",
        },
      };
    case "shield":
      return { viewBox: "0 0 100 110", tag: "path", attrs: { d: "M50 4L94 20V54C94 82 72 99 50 106C28 99 6 82 6 54V20L50 4Z" } };
    case "ribbon":
      return { viewBox: "0 0 220 60", tag: "polygon", attrs: { points: "4,4 216,4 198,30 216,56 4,56 22,30" } };
    case "arrow-right":
      return { viewBox: "0 0 140 80", tag: "polygon", attrs: { points: "4,24 88,24 88,6 136,40 88,74 88,56 4,56" } };
    case "arrow-double":
      return { viewBox: "0 0 160 80", tag: "polygon", attrs: { points: "4,40 42,8 42,25 118,25 118,8 156,40 118,72 118,55 42,55 42,72" } };
    case "bubble":
      return {
        viewBox: "0 0 120 96",
        tag: "path",
        attrs: { d: "M16 6H104C111 6 116 11 116 18V62C116 69 111 74 104 74H44L22 92V74H16C9 74 4 69 4 62V18C4 11 9 6 16 6Z" },
      };
    case "heart":
      return {
        viewBox: "0 0 100 92",
        tag: "path",
        attrs: {
          d: "M50 86C48 84 6 58 6 29C6 14 18 4 31 4C40 4 47 9 50 16C53 9 60 4 69 4C82 4 94 14 94 29C94 58 52 84 50 86Z",
        },
      };
    case "arch":
      return { viewBox: "0 0 100 120", tag: "path", attrs: { d: "M4 116V50A46 46 0 0 1 96 50V116Z" } };
    case "lightning":
      return { viewBox: "0 0 80 110", tag: "polygon", attrs: { points: "46,4 8,60 36,60 28,106 72,46 42,46" } };
    case "rect":
    default:
      return { viewBox: "0 0 100 100", tag: "rect", attrs: { x: 0, y: 0, width: 100, height: 100 } };
  }
}

export function getBackgroundPatternCss(pattern?: string, color = "rgba(255,255,255,0.12)"): string | undefined {
  switch (pattern) {
    case "dots":
      return `radial-gradient(${color} 2px, transparent 2px)`;
    case "grid":
      return `linear-gradient(${color} 1px, transparent 1px), linear-gradient(90deg, ${color} 1px, transparent 1px)`;
    case "stripes":
      return `repeating-linear-gradient(45deg, ${color}, ${color} 2px, transparent 2px, transparent 18px)`;
    case "cross":
      return `radial-gradient(${color} 1.5px, transparent 1.5px), radial-gradient(${color} 1.5px, transparent 1.5px)`;
    default:
      return undefined;
  }
}

export function createDefaultQsoTable() {
  return {
    rows: [
      ["STATION / TO RADIO", "DATE", "UTC", "FRÉQ. (MHz)", "MODE", "RST", "QSL"],
      ["14SD001", "18/05/2026", "14:32", "27.555", "USB", "5/9 +10", "TNX"],
      ["", "", "", "", "", "", "PSE"],
    ],
    headerRow: true,
    headerBg: "#00C4CC",
    headerColor: "#06101B",
    cellBg: "#FFFFFF",
    altRowBg: "#F1F5F9",
    cellColor: "#0F172A",
    borderColor: "#CBD5E1",
    borderWidth: 2,
    fontSize: 20,
    fontFamily: "Space Mono",
  };
}
