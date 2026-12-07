"use client";

import React, { useEffect, useRef, useState } from "react";
import type { CanvasPage } from "@/lib/types";
import { StaticPageSurface } from "./editor/CanvasRenderer";

interface PageThumbnailProps {
  page: CanvasPage;
  width: number;
  height: number;
  className?: string;
  fit?: "contain" | "cover";
}

export function PageThumbnail({
  page,
  width,
  height,
  className = "",
  fit = "contain",
}: PageThumbnailProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ w: number; h: number }>({ w: 280, h: 180 });

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    const update = () => {
      const rect = node.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setBox({ w: rect.width, h: rect.height });
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(node);
    return () => ro.disconnect();
  }, []);

  const scale =
    fit === "cover"
      ? Math.max(box.w / Math.max(1, width), box.h / Math.max(1, height))
      : Math.min(box.w / Math.max(1, width), box.h / Math.max(1, height));

  const scaledW = width * scale;
  const scaledH = height * scale;

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden flex items-center justify-center ${className}`}
    >
      <div
        className="relative shrink-0 overflow-hidden shadow-sm"
        style={{
          width: Math.max(1, scaledW),
          height: Math.max(1, scaledH),
        }}
      >
        <div
          style={{
            width,
            height,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
            pointerEvents: "none",
          }}
        >
          <StaticPageSurface page={page} width={width} height={height} />
        </div>
      </div>
    </div>
  );
}
