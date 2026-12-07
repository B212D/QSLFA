"use client";

import QRCode from "qrcode";
import { jsPDF } from "jspdf";
import type { CanvasElement, CanvasPage } from "./types";
import { buildCssFilter, getShapeSvgPath } from "./catalog";

export interface ExportOptions {
  format: "png" | "jpg" | "svg" | "pdf" | "json";
  scale: number; // 1, 2, 3
  transparent: boolean;
  quality: number; // 0.5 - 1
  pageIndices: number[]; // which pages to export
  cropMarks: boolean; // print bleed / crop marks for QSL & flyers
  filename: string;
}

const imageCache = new Map<string, HTMLImageElement>();

export function loadImage(src: string): Promise<HTMLImageElement> {
  if (src.startsWith("data:") && imageCache.has(src)) {
    return Promise.resolve(imageCache.get(src)!);
  }
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (src.length < 500000) imageCache.set(src, img);
      resolve(img);
    };
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function parseLinearGradient(
  ctx: CanvasRenderingContext2D,
  css: string,
  x: number,
  y: number,
  w: number,
  h: number
): CanvasGradient | null {
  const linearMatch = css.match(/linear-gradient\(([^,]+),(.+)\)$/i);
  if (linearMatch) {
    const angleRaw = linearMatch[1].trim();
    const angleDeg = angleRaw.endsWith("deg") ? parseFloat(angleRaw) : 135;
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    const cx = x + w / 2;
    const cy = y + h / 2;
    const len = Math.abs(w * Math.cos(rad)) + Math.abs(h * Math.sin(rad));
    const dx = (Math.cos(rad) * len) / 2;
    const dy = (Math.sin(rad) * len) / 2;
    const grad = ctx.createLinearGradient(cx - dx, cy - dy, cx + dx, cy + dy);
    const stops = splitGradientStops(linearMatch[2]);
    stops.forEach((s, idx) => {
      const m = s.trim().match(/^(.*?)(\s+[\d.]+%)?$/);
      if (!m) return;
      const color = m[1].trim();
      const pos = m[2]
        ? Math.min(1, Math.max(0, parseFloat(m[2]) / 100))
        : stops.length === 1
          ? 0
          : idx / (stops.length - 1);
      try {
        grad.addColorStop(pos, color);
      } catch {
        // ignore invalid stop
      }
    });
    return grad;
  }

  const radialMatch = css.match(/radial-gradient\([^,]*,(.+)\)$/i);
  if (radialMatch) {
    const grad = ctx.createRadialGradient(
      x + w * 0.35,
      y + h * 0.3,
      0,
      x + w * 0.5,
      y + h * 0.5,
      Math.max(w, h) * 0.75
    );
    const stops = splitGradientStops(radialMatch[1]);
    stops.forEach((s, idx) => {
      const m = s.trim().match(/^(.*?)(\s+[\d.]+%)?$/);
      if (!m) return;
      const color = m[1].trim();
      const pos = m[2]
        ? Math.min(1, Math.max(0, parseFloat(m[2]) / 100))
        : idx / Math.max(1, stops.length - 1);
      try {
        grad.addColorStop(pos, color);
      } catch {
        // ignore
      }
    });
    return grad;
  }

  return null;
}

function splitGradientStops(input: string): string[] {
  const result: string[] = [];
  let depth = 0;
  let current = "";
  for (const ch of input) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (ch === "," && depth === 0) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  if (current.trim()) result.push(current.trim());
  return result;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split("\n");
  const lines: string[] = [];
  for (const para of paragraphs) {
    if (!para) {
      lines.push("");
      continue;
    }
    const words = para.split(" ");
    let current = words[0] ?? "";
    for (let i = 1; i < words.length; i++) {
      const test = `${current} ${words[i]}`;
      if (ctx.measureText(test).width <= maxWidth) {
        current = test;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
  }
  return lines;
}

async function svgStringToImage(svgXml: string): Promise<HTMLImageElement> {
  const encoded = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgXml)}`;
  return loadImage(encoded);
}

function drawImageFit(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  fit: "cover" | "contain" | "fill" = "cover"
) {
  const iw = img.naturalWidth || img.width || 1;
  const ih = img.naturalHeight || img.height || 1;
  if (fit === "fill") {
    ctx.drawImage(img, x, y, w, h);
    return;
  }
  const scale = fit === "cover" ? Math.max(w / iw, h / ih) : Math.min(w / iw, h / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  const dx = x + (w - dw) / 2;
  const dy = y + (h - dh) / 2;
  ctx.drawImage(img, dx, dy, dw, dh);
}

function applyMaskClip(ctx: CanvasRenderingContext2D, el: CanvasElement) {
  const { width: w, height: h, mask, borderRadius = 0 } = el;
  ctx.beginPath();
  if (mask === "circle") {
    ctx.arc(w / 2, h / 2, Math.min(w, h) / 2, 0, Math.PI * 2);
  } else if (mask === "hexagon") {
    const pts = [
      [0.25, 0.05],
      [0.75, 0.05],
      [0.98, 0.5],
      [0.75, 0.95],
      [0.25, 0.95],
      [0.02, 0.5],
    ];
    ctx.moveTo(pts[0][0] * w, pts[0][1] * h);
    pts.slice(1).forEach(([px, py]) => ctx.lineTo(px * w, py * h));
    ctx.closePath();
  } else if (mask === "diamond") {
    ctx.moveTo(w / 2, 0);
    ctx.lineTo(w, h / 2);
    ctx.lineTo(w / 2, h);
    ctx.lineTo(0, h / 2);
    ctx.closePath();
  } else if (mask === "star") {
    const pts = [
      [50, 2],
      [61, 35],
      [97, 35],
      [68, 57],
      [79, 92],
      [50, 70],
      [21, 92],
      [32, 57],
      [3, 35],
      [39, 35],
    ];
    ctx.moveTo((pts[0][0] / 100) * w, (pts[0][1] / 100) * h);
    pts.slice(1).forEach(([px, py]) => ctx.lineTo((px / 100) * w, (py / 100) * h));
    ctx.closePath();
  } else if (mask === "arch") {
    const r = w / 2;
    ctx.moveTo(0, h);
    ctx.lineTo(0, r);
    ctx.arc(w / 2, r, r, Math.PI, 0, false);
    ctx.lineTo(w, h);
    ctx.closePath();
  } else if (borderRadius > 0 || mask === "rounded") {
    drawRoundedRectPath(ctx, 0, 0, w, h, mask === "rounded" ? 36 : borderRadius);
  } else {
    ctx.rect(0, 0, w, h);
  }
  ctx.clip();
}

export async function renderPageToCanvas(
  page: CanvasPage,
  width: number,
  height: number,
  opts: { scale?: number; transparent?: boolean; cropMarks?: boolean } = {}
): Promise<HTMLCanvasElement> {
  const scale = opts.scale ?? 1;
  const margin = opts.cropMarks ? Math.round(Math.min(width, height) * 0.04) : 0;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round((width + margin * 2) * scale);
  canvas.height = Math.round((height + margin * 2) * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D indisponible");

  // Wait for loaded web fonts
  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready;
  }

  ctx.save();
  ctx.scale(scale, scale);

  if (opts.cropMarks && !opts.transparent) {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, width + margin * 2, height + margin * 2);
  }

  ctx.translate(margin, margin);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, width, height);
  ctx.clip();

  // Page background
  if (!opts.transparent) {
    ctx.fillStyle = page.background || "#FFFFFF";
    ctx.fillRect(0, 0, width, height);

    if (page.backgroundGradient) {
      const g = parseLinearGradient(ctx, page.backgroundGradient, 0, 0, width, height);
      if (g) {
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, width, height);
      }
    }

    if (page.backgroundImage) {
      try {
        const bgImg = await loadImage(page.backgroundImage);
        ctx.save();
        ctx.globalAlpha = page.backgroundImageOpacity ?? 1;
        drawImageFit(ctx, bgImg, 0, 0, width, height, "cover");
        ctx.restore();
      } catch {
        // skip if broken
      }
    }

    // Patterns
    if (page.backgroundPattern && page.backgroundPattern !== "none") {
      ctx.save();
      ctx.fillStyle = page.backgroundPatternColor ?? "rgba(255,255,255,0.12)";
      ctx.strokeStyle = page.backgroundPatternColor ?? "rgba(255,255,255,0.12)";
      const step = 32;
      if (page.backgroundPattern === "dots") {
        for (let py = 12; py < height; py += step) {
          for (let px = 12; px < width; px += step) {
            ctx.beginPath();
            ctx.arc(px, py, 2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else if (page.backgroundPattern === "grid") {
        ctx.lineWidth = 1;
        for (let px = 0; px < width; px += step) {
          ctx.beginPath();
          ctx.moveTo(px, 0);
          ctx.lineTo(px, height);
          ctx.stroke();
        }
        for (let py = 0; py < height; py += step) {
          ctx.beginPath();
          ctx.moveTo(0, py);
          ctx.lineTo(width, py);
          ctx.stroke();
        }
      } else if (page.backgroundPattern === "stripes") {
        ctx.lineWidth = 2;
        for (let i = -height; i < width + height; i += 24) {
          ctx.beginPath();
          ctx.moveTo(i, 0);
          ctx.lineTo(i + height, height);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
  }

  // Render elements in order
  for (const el of page.elements) {
    if (!el.visible) continue;
    ctx.save();
    ctx.globalAlpha = el.opacity ?? 1;
    if (el.blendMode && el.blendMode !== "normal") {
      ctx.globalCompositeOperation = el.blendMode as GlobalCompositeOperation;
    }

    const cx = el.x + el.width / 2;
    const cy = el.y + el.height / 2;
    ctx.translate(cx, cy);
    if (el.rotation) ctx.rotate((el.rotation * Math.PI) / 180);
    ctx.scale(el.flipX ? -1 : 1, el.flipY ? -1 : 1);
    ctx.translate(-el.width / 2, -el.height / 2);

    if (el.shadow?.enabled) {
      ctx.shadowColor = el.shadow.color;
      ctx.shadowBlur = el.shadow.blur;
      ctx.shadowOffsetX = el.shadow.offsetX;
      ctx.shadowOffsetY = el.shadow.offsetY;
    }

    await drawElementOnCanvas(ctx, el);
    ctx.restore();
  }

  ctx.restore(); // end clip

  // Crop marks for print-ready PDF/PNG
  if (opts.cropMarks && margin > 8) {
    ctx.save();
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 1.5;
    const len = margin * 0.65;
    const gap = margin * 0.18;
    const corners = [
      [0, 0, -1, -1],
      [width, 0, 1, -1],
      [0, height, -1, 1],
      [width, height, 1, 1],
    ];
    for (const [cx, cy, dx, dy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx + dx * gap, cy);
      ctx.lineTo(cx + dx * (gap + len), cy);
      ctx.moveTo(cx, cy + dy * gap);
      ctx.lineTo(cx, cy + dy * (gap + len));
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.restore();
  return canvas;
}

async function drawElementOnCanvas(ctx: CanvasRenderingContext2D, el: CanvasElement) {
  const { width: w, height: h } = el;

  if (el.type === "shape") {
    const kind = el.shapeKind ?? "rect";
    if (kind === "rect" || kind === "rounded-rect" || kind === "pill") {
      const r =
        kind === "pill"
          ? Math.min(w, h) / 2
          : kind === "rounded-rect"
            ? el.borderRadius ?? 20
            : el.borderRadius ?? 0;
      drawRoundedRectPath(ctx, 0, 0, w, h, r);
      if (el.fillGradient) {
        const g = parseLinearGradient(ctx, el.fillGradient, 0, 0, w, h);
        if (g) {
          ctx.fillStyle = g;
          ctx.fill();
        }
      } else if (el.fill && el.fill !== "transparent") {
        ctx.fillStyle = el.fill;
        ctx.fill();
      }
      if (el.stroke && (el.strokeWidth ?? 0) > 0) {
        ctx.strokeStyle = el.stroke;
        ctx.lineWidth = el.strokeWidth ?? 2;
        if (el.strokeStyle === "dashed") ctx.setLineDash([12, 8]);
        if (el.strokeStyle === "dotted") ctx.setLineDash([3, 6]);
        ctx.stroke();
      }
      return;
    }

    // Render complex shapes cleanly via inline SVG rasterization
    const shapeDef = getShapeSvgPath(kind);
    const attrs = Object.entries(shapeDef.attrs)
      .map(([k, v]) => `${k}="${v}"`)
      .join(" ");
    const fillAttr = el.fill && el.fill !== "transparent" ? el.fill : "none";
    const strokeAttr = el.stroke && (el.strokeWidth ?? 0) > 0 ? el.stroke : "none";
    const dashAttr =
      el.strokeStyle === "dashed"
        ? 'stroke-dasharray="6 4"'
        : el.strokeStyle === "dotted"
          ? 'stroke-dasharray="2 3"'
          : "";
    const [, , vbw] = shapeDef.viewBox.split(" ").map(Number);
    const sw = ((el.strokeWidth ?? 0) / Math.max(1, w)) * (vbw || 100);
    const svgXml = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${shapeDef.viewBox}" width="${w}" height="${h}" preserveAspectRatio="none"><${shapeDef.tag} ${attrs} fill="${fillAttr}" stroke="${strokeAttr}" stroke-width="${sw}" ${dashAttr}/></svg>`;
    try {
      const img = await svgStringToImage(svgXml);
      ctx.drawImage(img, 0, 0, w, h);
    } catch {
      // fallback rect
      ctx.fillStyle = el.fill ?? "#7D2AE8";
      ctx.fillRect(0, 0, w, h);
    }
    return;
  }

  if (el.type === "line") {
    ctx.strokeStyle = el.stroke ?? el.fill ?? "#0F172A";
    ctx.lineWidth = Math.max(2, el.strokeWidth ?? 4);
    ctx.lineCap = el.lineCap ?? "round";
    if (el.strokeStyle === "dashed") ctx.setLineDash([16, 10]);
    if (el.strokeStyle === "dotted") ctx.setLineDash([3, 9]);
    const midY = h / 2;
    ctx.beginPath();
    ctx.moveTo(el.lineArrowStart ? 18 : 2, midY);
    ctx.lineTo(el.lineArrowEnd ? w - 18 : w - 2, midY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = ctx.strokeStyle;
    const head = Math.max(12, ctx.lineWidth * 3);
    if (el.lineArrowEnd) {
      ctx.beginPath();
      ctx.moveTo(w, midY);
      ctx.lineTo(w - head, midY - head * 0.6);
      ctx.lineTo(w - head, midY + head * 0.6);
      ctx.closePath();
      ctx.fill();
    }
    if (el.lineArrowStart) {
      ctx.beginPath();
      ctx.moveTo(0, midY);
      ctx.lineTo(head, midY - head * 0.6);
      ctx.lineTo(head, midY + head * 0.6);
      ctx.closePath();
      ctx.fill();
    }
    return;
  }

  if (el.type === "image" && el.src) {
    try {
      const img = await loadImage(el.src);
      ctx.save();
      applyMaskClip(ctx, el);
      const cssFilter = buildCssFilter(el.filters);
      if (cssFilter !== "none") ctx.filter = cssFilter;
      drawImageFit(ctx, img, 0, 0, w, h, el.objectFit ?? "cover");
      ctx.filter = "none";
      if (el.filters?.vignette && el.filters.vignette > 0) {
        const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.25, w / 2, h / 2, Math.max(w, h) * 0.7);
        vg.addColorStop(0, "rgba(0,0,0,0)");
        vg.addColorStop(1, `rgba(0,0,0,${(el.filters.vignette / 100) * 0.85})`);
        ctx.fillStyle = vg;
        ctx.fillRect(0, 0, w, h);
      }
      ctx.restore();
      if (el.stroke && (el.strokeWidth ?? 0) > 0) {
        drawRoundedRectPath(ctx, 0, 0, w, h, el.borderRadius ?? 0);
        ctx.strokeStyle = el.stroke;
        ctx.lineWidth = el.strokeWidth ?? 2;
        ctx.stroke();
      }
    } catch {
      ctx.fillStyle = "#E2E8F0";
      ctx.fillRect(0, 0, w, h);
    }
    return;
  }

  if (el.type === "svg" && el.svgMarkup) {
    const color = el.svgColor ?? "#00C4CC";
    const markup = el.svgMarkup.replace(/currentColor/g, color);
    const svgXml = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${el.svgViewBox ?? "0 0 100 100"}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet">${markup}</svg>`;
    try {
      const img = await svgStringToImage(svgXml);
      ctx.drawImage(img, 0, 0, w, h);
    } catch {
      // ignore
    }
    return;
  }

  if (el.type === "draw" && el.drawPath) {
    const svgXml = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${el.drawViewBox ?? `0 0 ${w} ${h}`}" width="${w}" height="${h}" preserveAspectRatio="none"><path d="${el.drawPath}" fill="none" stroke="${el.drawStroke ?? "#7D2AE8"}" stroke-width="${el.drawStrokeWidth ?? 6}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    try {
      const img = await svgStringToImage(svgXml);
      ctx.drawImage(img, 0, 0, w, h);
    } catch {
      // ignore
    }
    return;
  }

  if (el.type === "qrcode" && el.qrValue) {
    try {
      const qrData = await QRCode.toDataURL(el.qrValue, {
        width: Math.max(256, Math.round(Math.max(w, h) * 2)),
        margin: 2,
        color: {
          dark: el.qrFgColor ?? "#0D1216",
          light: el.qrBgColor ?? "#FFFFFF",
        },
      });
      const img = await loadImage(qrData);
      drawRoundedRectPath(ctx, 0, 0, w, h, el.borderRadius ?? 12);
      ctx.save();
      ctx.clip();
      ctx.drawImage(img, 0, 0, w, h);
      ctx.restore();
    } catch {
      // ignore
    }
    return;
  }

  if (el.type === "table" && el.tableData) {
    const td = el.tableData;
    const rowCount = td.rows.length;
    const colCount = Math.max(1, td.rows[0]?.length ?? 1);
    const rh = h / Math.max(1, rowCount);
    const cw = w / colCount;
    for (let r = 0; r < rowCount; r++) {
      for (let c = 0; c < colCount; c++) {
        const isHeader = td.headerRow && r === 0;
        ctx.fillStyle = isHeader ? td.headerBg : r % 2 === 0 ? td.altRowBg : td.cellBg;
        ctx.fillRect(c * cw, r * rh, cw, rh);
        ctx.strokeStyle = td.borderColor;
        ctx.lineWidth = td.borderWidth ?? 1.5;
        ctx.strokeRect(c * cw, r * rh, cw, rh);

        const cellText = td.rows[r]?.[c] ?? "";
        ctx.fillStyle = isHeader ? td.headerColor : td.cellColor;
        ctx.font = `${isHeader ? 700 : 500} ${td.fontSize}px "${td.fontFamily}", sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(cellText, c * cw + cw / 2, r * rh + rh / 2, cw - 12);
      }
    }
    return;
  }

  if (el.type === "chart" && el.chartData) {
    const svgXml = buildChartSvg(el.chartData, w, h);
    try {
      const img = await svgStringToImage(svgXml);
      ctx.drawImage(img, 0, 0, w, h);
    } catch {
      // ignore
    }
    return;
  }

  if (el.type === "text") {
    const rawText = el.text ?? "";
    const text =
      el.textTransform === "uppercase"
        ? rawText.toUpperCase()
        : el.textTransform === "lowercase"
          ? rawText.toLowerCase()
          : rawText;
    const fontSize = el.fontSize ?? 32;
    const fontWeight = el.fontWeight ?? 400;
    const fontStyle = el.fontStyle ?? "normal";
    const fontFamily = el.fontFamily ?? "Plus Jakarta Sans";
    const lineHeight = (el.lineHeight ?? 1.25) * fontSize;
    const align = el.textAlign ?? "left";
    const eff = el.textEffect;

    // Curved text uses SVG path
    if (eff?.type === "curve") {
      const curve = eff.curveAngle ?? 45;
      const svgXml = buildCurvedTextSvg(text, w, h, fontFamily, fontSize, String(fontWeight), el.color ?? "#0F172A", curve);
      try {
        const img = await svgStringToImage(svgXml);
        ctx.drawImage(img, 0, 0, w, h);
      } catch {
        // ignore
      }
      return;
    }

    ctx.font = `${fontStyle} ${fontWeight} ${fontSize}px "${fontFamily}", sans-serif`;
    ctx.textBaseline = "top";
    ctx.textAlign = align === "justify" ? "left" : align;

    if (eff?.type === "background") {
      const pad = eff.bgPadding ?? 12;
      drawRoundedRectPath(ctx, -pad, -pad / 2, w + pad * 2, h + pad, eff.bgRadius ?? 12);
      ctx.fillStyle = eff.color ?? "#7D2AE8";
      ctx.fill();
    }

    const lines = wrapTextLines(ctx, text, Math.max(20, w));
    const tx = align === "center" ? w / 2 : align === "right" ? w : 0;

    lines.forEach((line, idx) => {
      const ty = idx * lineHeight + (lineHeight - fontSize) * 0.2;
      if (eff?.type === "shadow") {
        ctx.save();
        ctx.shadowColor = eff.color ?? "rgba(0,0,0,0.65)";
        ctx.shadowBlur = Math.max(4, (eff.intensity ?? 50) * 0.2);
        ctx.shadowOffsetX = eff.offset ?? 4;
        ctx.shadowOffsetY = eff.offset ?? 4;
        ctx.fillStyle = el.color ?? "#0F172A";
        ctx.fillText(line, tx, ty);
        ctx.restore();
      } else if (eff?.type === "lift") {
        ctx.save();
        ctx.shadowColor = "rgba(0,0,0,0.45)";
        ctx.shadowBlur = Math.max(12, (eff.intensity ?? 60) * 0.45);
        ctx.fillStyle = el.color ?? "#0F172A";
        ctx.fillText(line, tx, ty);
        ctx.restore();
      } else if (eff?.type === "neon") {
        ctx.save();
        const glow = eff.color ?? "#00C4CC";
        ctx.shadowColor = glow;
        ctx.shadowBlur = Math.max(16, (eff.intensity ?? 70) * 0.5);
        ctx.fillStyle = el.color ?? "#FFFFFF";
        ctx.fillText(line, tx, ty);
        ctx.shadowBlur = Math.max(8, (eff.intensity ?? 70) * 0.25);
        ctx.fillText(line, tx, ty);
        ctx.restore();
      } else if (eff?.type === "echo") {
        const off = eff.offset ?? 6;
        ctx.save();
        ctx.globalAlpha = 0.32;
        ctx.fillStyle = eff.color ?? el.color ?? "#7D2AE8";
        ctx.fillText(line, tx + off * 2, ty + off * 2);
        ctx.globalAlpha = 0.6;
        ctx.fillText(line, tx + off, ty + off);
        ctx.restore();
        ctx.fillStyle = el.color ?? "#0F172A";
        ctx.fillText(line, tx, ty);
      } else if (eff?.type === "hollow") {
        ctx.strokeStyle = el.color ?? "#0F172A";
        ctx.lineWidth = Math.max(2, eff.thickness ?? fontSize * 0.05);
        ctx.strokeText(line, tx, ty);
      } else if (eff?.type === "splice") {
        const off = eff.offset ?? 5;
        ctx.fillStyle = eff.color ?? "#00C4CC";
        ctx.fillText(line, tx + off, ty + off);
        ctx.strokeStyle = el.color ?? "#FFFFFF";
        ctx.lineWidth = Math.max(2, eff.thickness ?? fontSize * 0.045);
        ctx.strokeText(line, tx, ty);
      } else {
        ctx.fillStyle = el.color ?? "#0F172A";
        ctx.fillText(line, tx, ty);
      }

      if (el.textDecoration === "underline" || el.textDecoration === "line-through") {
        const tw = ctx.measureText(line).width;
        const lx = align === "center" ? tx - tw / 2 : align === "right" ? tx - tw : tx;
        const ly = el.textDecoration === "underline" ? ty + fontSize * 1.05 : ty + fontSize * 0.55;
        ctx.strokeStyle = el.color ?? "#0F172A";
        ctx.lineWidth = Math.max(1.5, fontSize * 0.06);
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx + tw, ly);
        ctx.stroke();
      }
    });
  }
}

export function buildCurvedTextSvg(
  text: string,
  w: number,
  h: number,
  fontFamily: string,
  fontSize: number,
  fontWeight: string,
  color: string,
  curveAngle: number
): string {
  const safeText = escapeXml(text.replace(/\n/g, " "));
  const midY = h / 2;
  const bend = (curveAngle / 100) * (h * 0.85);
  const pathD = `M 16,${midY + bend * 0.35} Q ${w / 2},${midY - bend} ${w - 16},${midY + bend * 0.35}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><defs><path id="curvePath" d="${pathD}" fill="none"/></defs><text fill="${color}" font-family="${escapeXml(fontFamily)}, sans-serif" font-size="${fontSize}" font-weight="${fontWeight}" text-anchor="middle"><textPath href="#curvePath" startOffset="50%">${safeText}</textPath></text></svg>`;
}

export function buildChartSvg(
  data: NonNullable<CanvasElement["chartData"]>,
  w: number,
  h: number
): string {
  const padT = data.title ? 68 : 30;
  const padB = 56;
  const padL = 56;
  const padR = 30;
  const cw = Math.max(40, w - padL - padR);
  const ch = Math.max(40, h - padT - padB);
  const items = data.items.length > 0 ? data.items : [{ label: "A", value: 10, color: "#00C4CC" }];
  const maxVal = Math.max(1, ...items.map((i) => i.value));
  const bg = data.backgroundColor
    ? `<rect x="0" y="0" width="${w}" height="${h}" rx="20" fill="${data.backgroundColor}"/>`
    : "";
  const title = data.title
    ? `<text x="${padL}" y="42" fill="${data.textColor}" font-family="Plus Jakarta Sans,sans-serif" font-size="24" font-weight="700">${escapeXml(data.title)}</text>`
    : "";

  if (data.chartType === "pie" || data.chartType === "donut") {
    const total = Math.max(1, items.reduce((s, i) => s + Math.max(0, i.value), 0));
    const cx = w * 0.38;
    const cy = padT + ch / 2;
    const r = Math.min(cw * 0.36, ch * 0.45);
    const ir = data.chartType === "donut" ? r * 0.56 : 0;
    let angle = -Math.PI / 2;
    let slices = "";
    let legend = "";
    items.forEach((item, idx) => {
      const sliceAngle = (Math.max(0, item.value) / total) * Math.PI * 2;
      const x1 = cx + Math.cos(angle) * r;
      const y1 = cy + Math.sin(angle) * r;
      const x2 = cx + Math.cos(angle + sliceAngle) * r;
      const y2 = cy + Math.sin(angle + sliceAngle) * r;
      const large = sliceAngle > Math.PI ? 1 : 0;
      if (ir > 0) {
        const ix1 = cx + Math.cos(angle + sliceAngle) * ir;
        const iy1 = cy + Math.sin(angle + sliceAngle) * ir;
        const ix2 = cx + Math.cos(angle) * ir;
        const iy2 = cy + Math.sin(angle) * ir;
        slices += `<path d="M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} L ${ix1} ${iy1} A ${ir} ${ir} 0 ${large} 0 ${ix2} ${iy2} Z" fill="${item.color}"/>`;
      } else {
        slices += `<path d="M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z" fill="${item.color}"/>`;
      }
      angle += sliceAngle;
      const ly = padT + 36 + idx * 38;
      const lx = w * 0.72;
      legend += `<rect x="${lx}" y="${ly - 14}" width="18" height="18" rx="4" fill="${item.color}"/><text x="${lx + 28}" y="${ly}" fill="${data.textColor}" font-family="Plus Jakarta Sans,sans-serif" font-size="18" font-weight="600">${escapeXml(item.label)} (${item.value})</text>`;
    });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${bg}${title}${slices}${legend}</svg>`;
  }

  let grid = "";
  for (let i = 0; i <= 4; i++) {
    const gy = padT + (ch / 4) * i;
    const val = Math.round(maxVal * (1 - i / 4));
    grid += `<line x1="${padL}" y1="${gy}" x2="${padL + cw}" y2="${gy}" stroke="${data.gridColor}" stroke-width="1.5"/>`;
    grid += `<text x="${padL - 10}" y="${gy + 5}" text-anchor="end" fill="${data.textColor}" opacity="0.65" font-family="Space Mono,monospace" font-size="14">${val}</text>`;
  }

  let body = "";
  if (data.chartType === "line") {
    const stepX = cw / Math.max(1, items.length - 1);
    const pts = items.map((it, idx) => ({
      x: items.length === 1 ? padL + cw / 2 : padL + idx * stepX,
      y: padT + ch - (Math.max(0, it.value) / maxVal) * ch,
      it,
    }));
    const d = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
    const areaD = `${d} L ${pts[pts.length - 1].x} ${padT + ch} L ${pts[0].x} ${padT + ch} Z`;
    body += `<path d="${areaD}" fill="${items[0].color}" opacity="0.18"/>`;
    body += `<path d="${d}" fill="none" stroke="${items[0].color}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
    pts.forEach((p) => {
      body += `<circle cx="${p.x}" cy="${p.y}" r="8" fill="${p.it.color}" stroke="#FFFFFF" stroke-width="3"/>`;
      if (data.showValues) {
        body += `<text x="${p.x}" y="${p.y - 16}" text-anchor="middle" fill="${data.textColor}" font-family="Space Mono,monospace" font-size="16" font-weight="700">${p.it.value}</text>`;
      }
      if (data.showLabels) {
        body += `<text x="${p.x}" y="${padT + ch + 30}" text-anchor="middle" fill="${data.textColor}" font-family="Plus Jakarta Sans,sans-serif" font-size="17" font-weight="600">${escapeXml(p.it.label)}</text>`;
      }
    });
  } else {
    const slotW = cw / items.length;
    const barW = Math.min(90, slotW * 0.62);
    items.forEach((it, idx) => {
      const bh = (Math.max(0, it.value) / maxVal) * ch;
      const bx = padL + idx * slotW + (slotW - barW) / 2;
      const by = padT + ch - bh;
      body += `<rect x="${bx}" y="${by}" width="${barW}" height="${bh}" rx="10" fill="${it.color}"/>`;
      if (data.showValues) {
        body += `<text x="${bx + barW / 2}" y="${by - 12}" text-anchor="middle" fill="${data.textColor}" font-family="Space Mono,monospace" font-size="16" font-weight="700">${it.value}</text>`;
      }
      if (data.showLabels) {
        body += `<text x="${bx + barW / 2}" y="${padT + ch + 30}" text-anchor="middle" fill="${data.textColor}" font-family="Plus Jakarta Sans,sans-serif" font-size="17" font-weight="600">${escapeXml(it.label)}</text>`;
      }
    });
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${bg}${title}${grid}${body}</svg>`;
}

export function serializePageToSvg(
  page: CanvasPage,
  width: number,
  height: number,
  transparent = false
): string {
  const parts: string[] = [];
  if (!transparent) {
    parts.push(`<rect x="0" y="0" width="${width}" height="${height}" fill="${page.background || "#FFFFFF"}"/>`);
    if (page.backgroundImage) {
      parts.push(
        `<image href="${escapeXml(page.backgroundImage)}" x="0" y="0" width="${width}" height="${height}" preserveAspectRatio="xMidYMid slice" opacity="${page.backgroundImageOpacity ?? 1}"/>`
      );
    }
  }

  for (const el of page.elements) {
    if (!el.visible) continue;
    const cx = el.x + el.width / 2;
    const cy = el.y + el.height / 2;
    const transform = `translate(${el.x} ${el.y}) rotate(${el.rotation ?? 0} ${el.width / 2} ${el.height / 2})`;
    let inner = "";
    if (el.type === "shape") {
      const def = getShapeSvgPath(el.shapeKind ?? "rect");
      const attrs = Object.entries(def.attrs)
        .map(([k, v]) => `${k}="${v}"`)
        .join(" ");
      inner = `<svg viewBox="${def.viewBox}" width="${el.width}" height="${el.height}" preserveAspectRatio="none"><${def.tag} ${attrs} fill="${el.fill ?? "#7D2AE8"}" stroke="${el.stroke ?? "none"}" stroke-width="${el.strokeWidth ?? 0}"/></svg>`;
    } else if (el.type === "svg" && el.svgMarkup) {
      const m = el.svgMarkup.replace(/currentColor/g, el.svgColor ?? "#00C4CC");
      inner = `<svg viewBox="${el.svgViewBox ?? "0 0 100 100"}" width="${el.width}" height="${el.height}">${m}</svg>`;
    } else if (el.type === "text") {
      const fs = el.fontSize ?? 32;
      const lines = (el.text ?? "").split("\n");
      const anchor = el.textAlign === "center" ? "middle" : el.textAlign === "right" ? "end" : "start";
      const tx = el.textAlign === "center" ? el.width / 2 : el.textAlign === "right" ? el.width : 0;
      const tspans = lines
        .map(
          (line, i) =>
            `<tspan x="${tx}" y="${fs + i * fs * (el.lineHeight ?? 1.25)}">${escapeXml(line)}</tspan>`
        )
        .join("");
      inner = `<text font-family="${escapeXml(el.fontFamily ?? "Plus Jakarta Sans")}, sans-serif" font-size="${fs}" font-weight="${el.fontWeight ?? 400}" fill="${el.color ?? "#0F172A"}" text-anchor="${anchor}">${tspans}</text>`;
    } else if (el.type === "image" && el.src) {
      inner = `<image href="${escapeXml(el.src)}" width="${el.width}" height="${el.height}" preserveAspectRatio="${el.objectFit === "contain" ? "xMidYMid meet" : "xMidYMid slice"}"/>`;
    } else if (el.type === "draw" && el.drawPath) {
      inner = `<svg viewBox="${el.drawViewBox ?? `0 0 ${el.width} ${el.height}`}" width="${el.width}" height="${el.height}" preserveAspectRatio="none"><path d="${el.drawPath}" fill="none" stroke="${el.drawStroke ?? "#7D2AE8"}" stroke-width="${el.drawStrokeWidth ?? 6}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    } else if (el.type === "chart" && el.chartData) {
      inner = buildChartSvg(el.chartData, el.width, el.height);
    } else if (el.type === "line") {
      inner = `<line x1="0" y1="${el.height / 2}" x2="${el.width}" y2="${el.height / 2}" stroke="${el.stroke ?? "#0F172A"}" stroke-width="${el.strokeWidth ?? 4}" stroke-linecap="round"/>`;
    } else if (el.type === "table" && el.tableData) {
      const td = el.tableData;
      const rh = el.height / Math.max(1, td.rows.length);
      const cw = el.width / Math.max(1, td.rows[0]?.length ?? 1);
      inner = td.rows
        .map((row, r) =>
          row
            .map((cell, c) => {
              const isH = td.headerRow && r === 0;
              return `<rect x="${c * cw}" y="${r * rh}" width="${cw}" height="${rh}" fill="${isH ? td.headerBg : r % 2 === 0 ? td.altRowBg : td.cellBg}" stroke="${td.borderColor}" stroke-width="${td.borderWidth}"/><text x="${c * cw + cw / 2}" y="${r * rh + rh / 2 + td.fontSize * 0.35}" text-anchor="middle" font-family="${escapeXml(td.fontFamily)},sans-serif" font-size="${td.fontSize}" font-weight="${isH ? 700 : 400}" fill="${isH ? td.headerColor : td.cellColor}">${escapeXml(cell)}</text>`;
            })
            .join("")
        )
        .join("");
    }
    if (inner) {
      parts.push(`<g data-name="${escapeXml(el.name)}" data-cx="${cx}" data-cy="${cy}" opacity="${el.opacity ?? 1}" transform="${transform}">${inner}</g>`);
    }
  }

  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">\n<!-- Créé avec QSL Facile par 14SD006 Bruno (bruno312design@gmail.com) -->\n${parts.join("\n")}\n</svg>`;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function exportDesign(
  pages: CanvasPage[],
  width: number,
  height: number,
  title: string,
  options: ExportOptions
): Promise<void> {
  const safeName =
    (options.filename || title || "qsl-facile")
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/gi, "-")
      .replace(/^-|-$/g, "") || "qsl-facile";
  const indices =
    options.pageIndices.length > 0 ? options.pageIndices : [0];

  if (options.format === "json") {
    const payload = JSON.stringify(
      {
        app: "QSL Facile",
        author: "14SD006 Bruno (bruno312design@gmail.com)",
        title,
        width,
        height,
        exportedAt: new Date().toISOString(),
        pages,
      },
      null,
      2
    );
    downloadBlob(new Blob([payload], { type: "application/json" }), `${safeName}.qsl.json`);
    return;
  }

  if (options.format === "svg") {
    const page = pages[indices[0]] ?? pages[0];
    const svg = serializePageToSvg(page, width, height, options.transparent);
    downloadBlob(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }), `${safeName}.svg`);
    return;
  }

  if (options.format === "pdf") {
    const margin = options.cropMarks ? Math.round(Math.min(width, height) * 0.04) : 0;
    const totalW = width + margin * 2;
    const totalH = height + margin * 2;
    const orientation = totalW >= totalH ? "landscape" : "portrait";
    const pdf = new jsPDF({
      orientation,
      unit: "px",
      format: [totalW, totalH],
      hotfixes: ["px_scaling"],
    });

    for (let i = 0; i < indices.length; i++) {
      const pIdx = indices[i];
      const page = pages[pIdx];
      if (!page) continue;
      if (i > 0) pdf.addPage([totalW, totalH], orientation);
      const canvas = await renderPageToCanvas(page, width, height, {
        scale: Math.min(2, options.scale),
        transparent: false,
        cropMarks: options.cropMarks,
      });
      const dataUrl = canvas.toDataURL("image/jpeg", 0.94);
      pdf.addImage(dataUrl, "JPEG", 0, 0, totalW, totalH);
    }

    pdf.save(`${safeName}.pdf`);
    return;
  }

  // PNG or JPG
  for (let i = 0; i < indices.length; i++) {
    const pIdx = indices[i];
    const page = pages[pIdx];
    if (!page) continue;
    const canvas = await renderPageToCanvas(page, width, height, {
      scale: options.scale,
      transparent: options.format === "png" && options.transparent,
      cropMarks: options.cropMarks,
    });
    const mime = options.format === "jpg" ? "image/jpeg" : "image/png";
    const suffix = indices.length > 1 ? `-p${pIdx + 1}` : "";
    await new Promise<void>((resolve) => {
      canvas.toBlob(
        (blob) => {
          if (blob) downloadBlob(blob, `${safeName}${suffix}.${options.format}`);
          resolve();
        },
        mime,
        options.quality
      );
    });
  }
}

/**
 * Generates a lightweight JPEG thumbnail dataUrl for storing design previews in PostgreSQL.
 */
export async function generateThumbnailDataUrl(
  page: CanvasPage,
  width: number,
  height: number
): Promise<string | null> {
  try {
    const maxDim = 480;
    const scale = Math.min(maxDim / width, maxDim / height, 0.5);
    const canvas = await renderPageToCanvas(page, width, height, { scale, transparent: false });
    return canvas.toDataURL("image/jpeg", 0.78);
  } catch {
    return null;
  }
}

/**
 * Real pixel-level Background Remover (Pro feature unlocked!).
 * Supports smart edge flood-fill (samples 4 corners automatically) or global chroma-key color removal,
 * with adjustable tolerance and soft edge feathering.
 */
export async function removeImageBackground(
  src: string,
  options: {
    mode?: "flood" | "chroma";
    targetHex?: string;
    tolerance?: number; // 10 - 140
    feather?: number; // 0 - 40
  } = {}
): Promise<string> {
  const img = await loadImage(src);
  const maxDim = 1200;
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  const scale = Math.min(1, maxDim / Math.max(iw, ih));
  const w = Math.max(1, Math.round(iw * scale));
  const h = Math.max(1, Math.round(ih * scale));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D indisponible");
  ctx.drawImage(img, 0, 0, w, h);

  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  const mode = options.mode ?? "flood";
  const tolerance = options.tolerance ?? 46;
  const feather = options.feather ?? 18;

  let refR = 255;
  let refG = 255;
  let refB = 255;

  if (options.targetHex) {
    const hex = options.targetHex.replace("#", "");
    refR = parseInt(hex.slice(0, 2), 16) || 255;
    refG = parseInt(hex.slice(2, 4), 16) || 255;
    refB = parseInt(hex.slice(4, 6), 16) || 255;
  } else {
    // Sample edge pixels (corners & midpoints)
    const sampleCoords = [
      [2, 2],
      [w - 3, 2],
      [2, h - 3],
      [w - 3, h - 3],
      [Math.floor(w / 2), 2],
      [2, Math.floor(h / 2)],
      [w - 3, Math.floor(h / 2)],
    ];
    let sr = 0,
      sg = 0,
      sb = 0,
      cnt = 0;
    for (const [sx, sy] of sampleCoords) {
      const idx = (Math.max(0, sy) * w + Math.max(0, sx)) * 4;
      sr += data[idx];
      sg += data[idx + 1];
      sb += data[idx + 2];
      cnt++;
    }
    refR = sr / cnt;
    refG = sg / cnt;
    refB = sb / cnt;
  }

  const colorDist = (idx: number) => {
    const dr = data[idx] - refR;
    const dg = data[idx + 1] - refG;
    const db = data[idx + 2] - refB;
    return Math.sqrt(dr * dr * 0.3 + dg * dg * 0.59 + db * db * 0.11) * 1.73;
  };

  if (mode === "chroma") {
    for (let i = 0; i < data.length; i += 4) {
      const d = colorDist(i);
      if (d <= tolerance) {
        data[i + 3] = 0;
      } else if (feather > 0 && d <= tolerance + feather) {
        const ratio = (d - tolerance) / feather;
        data[i + 3] = Math.round(data[i + 3] * ratio);
      }
    }
  } else {
    // Connected-component BFS flood-fill from image border
    const visited = new Uint8Array(w * h);
    const queue = new Int32Array(w * h);
    let head = 0;
    let tail = 0;

    const pushIfMatch = (px: number, py: number) => {
      const pos = py * w + px;
      if (visited[pos]) return;
      const d = colorDist(pos * 4);
      if (d <= tolerance + feather) {
        visited[pos] = 1;
        queue[tail++] = pos;
      }
    };

    for (let x = 0; x < w; x++) {
      pushIfMatch(x, 0);
      pushIfMatch(x, h - 1);
    }
    for (let y = 0; y < h; y++) {
      pushIfMatch(0, y);
      pushIfMatch(w - 1, y);
    }

    while (head < tail) {
      const pos = queue[head++];
      const idx = pos * 4;
      const d = colorDist(idx);
      if (d <= tolerance) {
        data[idx + 3] = 0;
        const px = pos % w;
        const py = (pos - px) / w;
        if (px > 0) pushIfMatch(px - 1, py);
        if (px < w - 1) pushIfMatch(px + 1, py);
        if (py > 0) pushIfMatch(px, py - 1);
        if (py < h - 1) pushIfMatch(px, py + 1);
      } else if (feather > 0) {
        const ratio = Math.min(1, Math.max(0, (d - tolerance) / feather));
        data[idx + 3] = Math.round(data[idx + 3] * ratio);
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return canvas.toDataURL("image/png");
}
