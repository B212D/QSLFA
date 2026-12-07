import type { CanvasElement, CanvasPage, ShapeKind } from "./types";

export function uid(prefix = "el"): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36).slice(-4)}`;
}

export function clonePage(page: CanvasPage, newName?: string): CanvasPage {
  const cloned = JSON.parse(JSON.stringify(page)) as CanvasPage;
  cloned.id = uid("page");
  if (newName) cloned.name = newName;
  cloned.elements = cloned.elements.map((el) => ({ ...el, id: uid("el") }));
  return cloned;
}

export function clonePages(pages: CanvasPage[]): CanvasPage[] {
  return JSON.parse(JSON.stringify(pages)) as CanvasPage[];
}

export function createBlankPage(name = "Page 1", background = "#FFFFFF"): CanvasPage {
  return {
    id: uid("page"),
    name,
    background,
    elements: [],
  };
}

/**
 * Magic Resize: proportionally scales and centers every element across all pages
 * when resizing from (oldW, oldH) to (newW, newH) — unlocked Pro feature!
 */
export function magicResizePages(
  pages: CanvasPage[],
  oldW: number,
  oldH: number,
  newW: number,
  newH: number,
  mode: "fit" | "fill" | "stretch" = "fit"
): CanvasPage[] {
  if (oldW <= 0 || oldH <= 0 || newW <= 0 || newH <= 0) return clonePages(pages);

  const sx = newW / oldW;
  const sy = newH / oldH;
  const uniform = mode === "fill" ? Math.max(sx, sy) : Math.min(sx, sy);
  const offsetX = mode === "stretch" ? 0 : (newW - oldW * uniform) / 2;
  const offsetY = mode === "stretch" ? 0 : (newH - oldH * uniform) / 2;

  return pages.map((page) => ({
    ...page,
    elements: page.elements.map((el) => {
      // Full-bleed background overlays stretch edge to edge
      const isFullBg =
        el.type === "shape" &&
        el.x <= 5 &&
        el.y <= 5 &&
        el.width >= oldW - 10 &&
        el.height >= oldH - 10;

      if (isFullBg) {
        return {
          ...el,
          x: 0,
          y: 0,
          width: newW,
          height: newH,
        };
      }

      if (mode === "stretch") {
        const fontScale = Math.sqrt(sx * sy);
        return {
          ...el,
          x: Math.round(el.x * sx),
          y: Math.round(el.y * sy),
          width: Math.max(12, Math.round(el.width * sx)),
          height: Math.max(12, Math.round(el.height * sy)),
          fontSize: el.fontSize ? Math.max(8, Math.round(el.fontSize * fontScale)) : undefined,
          strokeWidth: el.strokeWidth ? Math.max(1, Number((el.strokeWidth * fontScale).toFixed(1))) : undefined,
          tableData: el.tableData
            ? { ...el.tableData, fontSize: Math.max(8, Math.round(el.tableData.fontSize * fontScale)) }
            : undefined,
        };
      }

      return {
        ...el,
        x: Math.round(el.x * uniform + offsetX),
        y: Math.round(el.y * uniform + offsetY),
        width: Math.max(12, Math.round(el.width * uniform)),
        height: Math.max(12, Math.round(el.height * uniform)),
        fontSize: el.fontSize ? Math.max(8, Math.round(el.fontSize * uniform)) : undefined,
        strokeWidth: el.strokeWidth ? Math.max(1, Number((el.strokeWidth * uniform).toFixed(1))) : undefined,
        borderRadius: el.borderRadius ? Math.round(el.borderRadius * uniform) : undefined,
        tableData: el.tableData
          ? { ...el.tableData, fontSize: Math.max(8, Math.round(el.tableData.fontSize * uniform)) }
          : undefined,
      };
    }),
  }));
}

/**
 * Applies a color palette or Brand Kit across a page with contrast awareness.
 */
export function applyPaletteToPage(
  page: CanvasPage,
  bg: string,
  colors: string[],
  fonts?: { heading: string; subheading: string; body: string }
): CanvasPage {
  const safeColors = colors.length > 0 ? colors : ["#00C4CC", "#7D2AE8", "#FFFFFF", "#F59E0B"];
  const isDarkBg = getLuminance(bg) < 0.45;
  const primaryText = isDarkBg ? "#FFFFFF" : "#0F172A";
  const accent = safeColors[0];
  const secondary = safeColors[1] ?? accent;
  const tertiary = safeColors[2] ?? secondary;

  let shapeIdx = 0;
  return {
    ...page,
    background: bg,
    backgroundGradient: page.backgroundImage ? page.backgroundGradient : undefined,
    elements: page.elements.map((el) => {
      if (el.locked) return el;
      const next: CanvasElement = { ...el };
      if (el.type === "text") {
        const size = el.fontSize ?? 24;
        if (size >= 64) {
          next.color = primaryText;
          if (fonts?.heading) next.fontFamily = fonts.heading;
        } else if (size >= 30) {
          next.color = accent;
          if (fonts?.subheading) next.fontFamily = fonts.subheading;
        } else {
          next.color = isDarkBg ? "#E2E8F0" : "#334155";
          if (fonts?.body) next.fontFamily = fonts.body;
        }
      } else if (el.type === "shape") {
        const isOverlay = (el.opacity ?? 1) < 0.7 && el.fillGradient;
        if (!isOverlay) {
          const picked = safeColors[shapeIdx % safeColors.length];
          shapeIdx++;
          if (el.fill && el.fill !== "transparent") {
            next.fill = picked;
            next.fillGradient = undefined;
          }
          if (el.stroke) {
            next.stroke = accent;
          }
        }
      } else if (el.type === "svg") {
        next.svgColor = shapeIdx % 2 === 0 ? accent : tertiary;
        shapeIdx++;
      } else if (el.type === "table" && el.tableData) {
        next.tableData = {
          ...el.tableData,
          headerBg: accent,
          headerColor: getLuminance(accent) < 0.5 ? "#FFFFFF" : "#0F172A",
          borderColor: secondary,
          fontFamily: fonts?.body ?? el.tableData.fontFamily,
        };
      }
      return next;
    }),
  };
}

export function getLuminance(hex: string): number {
  const clean = hex.replace("#", "").trim();
  if (clean.length !== 6 && clean.length !== 3) return 0.5;
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function createShapeElement(
  kind: ShapeKind,
  label: string,
  canvasW: number,
  canvasH: number,
  w = 240,
  h = 180,
  fill = "#7D2AE8"
): CanvasElement {
  return {
    id: uid("shp"),
    type: "shape",
    name: label,
    shapeKind: kind,
    x: Math.round((canvasW - w) / 2),
    y: Math.round((canvasH - h) / 2),
    width: w,
    height: h,
    rotation: 0,
    opacity: 1,
    visible: true,
    locked: false,
    fill,
    stroke: kind === "bubble" ? "#0F172A" : undefined,
    strokeWidth: kind === "bubble" ? 3 : 0,
    borderRadius: kind === "rounded-rect" ? 24 : kind === "pill" ? 999 : 0,
  };
}

export function formatDimensions(w: number, h: number, unit: string): string {
  if (unit === "mm") {
    if (w === 1400 && h === 900) return "140 × 90 mm (QSL)";
    if (w === 1240 && h === 1754) return "210 × 297 mm (A4)";
    if (w === 1050 && h === 600) return "85 × 55 mm";
    if (w === 1600 && h === 1130) return "297 × 210 mm (A4)";
    return `${Math.round(w / 10)} × ${Math.round(h / 10)} mm`;
  }
  if (unit === "in") {
    return `${(w / 300).toFixed(1)} × ${(h / 300).toFixed(1)} in`;
  }
  if (unit === "cm") {
    return `${(w / 100).toFixed(1)} × ${(h / 100).toFixed(1)} cm`;
  }
  return `${w} × ${h} px`;
}

export function sanitizeSvgMarkup(markup: string): string {
  return markup
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/\son\w+="[^"]*"/gi, "")
    .replace(/\son\w+='[^']*'/gi, "")
    .replace(/javascript:/gi, "");
}
