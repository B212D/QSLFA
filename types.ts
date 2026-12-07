export type ElementType =
  | "text"
  | "shape"
  | "image"
  | "svg"
  | "line"
  | "table"
  | "chart"
  | "qrcode"
  | "draw";

export type TextEffectType =
  | "none"
  | "shadow"
  | "lift"
  | "hollow"
  | "echo"
  | "neon"
  | "splice"
  | "background"
  | "curve";

export type ShapeKind =
  | "rect"
  | "rounded-rect"
  | "circle"
  | "triangle"
  | "star-5"
  | "star-6"
  | "star-8"
  | "diamond"
  | "pentagon"
  | "hexagon"
  | "octagon"
  | "heart"
  | "arrow-right"
  | "arrow-double"
  | "badge"
  | "shield"
  | "bubble"
  | "ribbon"
  | "arch"
  | "lightning"
  | "pill"
  | "frame-polaroid";

export type ImageMaskKind =
  | "none"
  | "circle"
  | "rounded"
  | "hexagon"
  | "star"
  | "arch"
  | "diamond"
  | "heart"
  | "blob";

export type AnimationKind =
  | "none"
  | "fade"
  | "rise"
  | "pan-left"
  | "pan-right"
  | "zoom"
  | "bounce"
  | "pop"
  | "float"
  | "pulse"
  | "spin-slow";

export interface ImageFilters {
  preset?: string;
  brightness: number; // 0 - 200, default 100
  contrast: number; // 0 - 200, default 100
  saturate: number; // 0 - 200, default 100
  blur: number; // 0 - 20, default 0
  grayscale: number; // 0 - 100, default 0
  sepia: number; // 0 - 100, default 0
  hueRotate: number; // -180 - 180, default 0
  invert: number; // 0 - 100, default 0
  vignette?: number; // 0 - 100
}

export interface ElementShadow {
  enabled: boolean;
  color: string;
  blur: number;
  offsetX: number;
  offsetY: number;
}

export interface TextEffect {
  type: TextEffectType;
  color?: string;
  intensity?: number; // 0 - 100
  offset?: number; // px
  thickness?: number; // px
  curveAngle?: number; // -180 - 180
  bgRadius?: number;
  bgPadding?: number;
}

export interface TableData {
  rows: string[][];
  headerRow: boolean;
  headerBg: string;
  headerColor: string;
  cellBg: string;
  altRowBg: string;
  cellColor: string;
  borderColor: string;
  borderWidth: number;
  fontSize: number;
  fontFamily: string;
  colWidths?: number[];
}

export interface ChartSeriesItem {
  label: string;
  value: number;
  color: string;
}

export interface ChartData {
  chartType: "bar" | "line" | "pie" | "donut";
  title?: string;
  items: ChartSeriesItem[];
  showValues: boolean;
  showLabels: boolean;
  textColor: string;
  gridColor: string;
  backgroundColor?: string;
}

export interface CanvasElement {
  id: string;
  type: ElementType;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number; // degrees
  opacity: number; // 0 - 1
  visible: boolean;
  locked: boolean;
  groupId?: string;
  flipX?: boolean;
  flipY?: boolean;
  blendMode?: string;
  animation?: AnimationKind;
  animationDuration?: number; // seconds
  animationDelay?: number; // seconds
  shadow?: ElementShadow;
  link?: string;

  // Text properties
  text?: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: number | string;
  fontStyle?: "normal" | "italic";
  textDecoration?: "none" | "underline" | "line-through";
  textAlign?: "left" | "center" | "right" | "justify";
  verticalAlign?: "top" | "middle" | "bottom";
  lineHeight?: number;
  letterSpacing?: number; // em * 100 or px
  textTransform?: "none" | "uppercase" | "lowercase" | "capitalize";
  color?: string;
  textEffect?: TextEffect;
  listType?: "none" | "bullet" | "number";

  // Shape / Line properties
  shapeKind?: ShapeKind;
  fill?: string;
  fillGradient?: string; // CSS linear/radial gradient
  stroke?: string;
  strokeWidth?: number;
  strokeStyle?: "solid" | "dashed" | "dotted";
  borderRadius?: number;
  lineCap?: "butt" | "round" | "square";
  lineArrowStart?: boolean;
  lineArrowEnd?: boolean;

  // Image properties
  src?: string;
  originalSrc?: string; // preserved for undo of background removal
  objectFit?: "cover" | "contain" | "fill";
  objectPosition?: string;
  filters?: ImageFilters;
  mask?: ImageMaskKind;
  bgRemoved?: boolean;

  // SVG Icon / Sticker properties
  svgViewBox?: string;
  svgMarkup?: string; // inner SVG paths/shapes (sanitized)
  svgColor?: string;
  svgAccentColor?: string;

  // Table properties (great for QSL QSO reports & general docs)
  tableData?: TableData;

  // Chart properties
  chartData?: ChartData;

  // QR Code properties
  qrValue?: string;
  qrFgColor?: string;
  qrBgColor?: string;
  qrDataUrl?: string;

  // Freehand Draw path
  drawPath?: string; // SVG d path normalized to element viewBox
  drawViewBox?: string;
  drawStroke?: string;
  drawStrokeWidth?: number;
  drawTool?: "pen" | "marker" | "highlighter";
}

export interface CanvasPage {
  id: string;
  name: string;
  background: string; // solid hex
  backgroundGradient?: string; // optional CSS gradient
  backgroundImage?: string; // optional background photo URL
  backgroundImageOpacity?: number;
  backgroundPattern?: string; // none | dots | grid | stripes | waves | stars | topo
  backgroundPatternColor?: string;
  animation?: AnimationKind;
  duration?: number; // presentation autoplay seconds
  notes?: string;
  elements: CanvasElement[];
}

export interface BrandColor {
  name: string;
  hex: string;
}

export interface BrandFonts {
  heading: string;
  subheading: string;
  body: string;
}

export interface BrandLogo {
  id: string;
  name: string;
  url: string;
}

export interface DesignRecord {
  id: string;
  userId?: string | null;
  folderId?: string | null;
  title: string;
  category: string;
  width: number;
  height: number;
  unit: string;
  pagesJson: CanvasPage[];
  thumbnail?: string | null;
  isStarred: boolean;
  isPublic: boolean;
  shareSlug?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TemplateRecord {
  id: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  width: number;
  height: number;
  unit: string;
  pagesJson: CanvasPage[];
  thumbnail?: string | null;
  authorName: string;
  isFeatured: boolean;
  isProUnlocked: boolean;
  createdAt: string;
}

export interface BrandKitRecord {
  id: string;
  userId?: string | null;
  name: string;
  description: string;
  colors: BrandColor[];
  fonts: BrandFonts;
  logos: BrandLogo[];
  createdAt: string;
  updatedAt: string;
}

export interface AssetRecord {
  id: string;
  userId?: string | null;
  name: string;
  mimeType: string;
  sizeBytes: number;
  url: string;
  width?: number | null;
  height?: number | null;
  category: string;
  createdAt: string;
}

export interface FolderRecord {
  id: string;
  name: string;
  color: string;
  createdAt: string;
}

export interface CommentRecord {
  id: string;
  designId: string;
  authorName: string;
  content: string;
  pageIndex: number;
  resolved: boolean;
  createdAt: string;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  callsign: string;
  avatarColor: string;
}

export const DEFAULT_FILTERS: ImageFilters = {
  preset: "none",
  brightness: 100,
  contrast: 100,
  saturate: 100,
  blur: 0,
  grayscale: 0,
  sepia: 0,
  hueRotate: 0,
  invert: 0,
  vignette: 0,
};
