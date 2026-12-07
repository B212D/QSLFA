"use client";

import React from "react";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  light?: boolean;
  showSub?: boolean;
}

export function BrandLogo({ size = "md", light = false, showSub = false }: BrandLogoProps) {
  const iconPx = size === "sm" ? 28 : size === "lg" ? 44 : 36;
  const textCls =
    size === "sm"
      ? "text-[16px]"
      : size === "lg"
        ? "text-[26px]"
        : "text-[20px]";

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={iconPx}
        height={iconPx}
        viewBox="0 0 44 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-sm"
      >
        <defs>
          <linearGradient id="qslBrandGrad" x1="0" y1="0" x2="44" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00C4CC" />
            <stop offset="52%" stopColor="#4F46E5" />
            <stop offset="100%" stopColor="#7D2AE8" />
          </linearGradient>
        </defs>
        <rect width="44" height="44" rx="13" fill={light ? "rgba(255,255,255,0.18)" : "url(#qslBrandGrad)"} />
        {light && (
          <rect x="0.75" y="0.75" width="42.5" height="42.5" rx="12.25" stroke="rgba(255,255,255,0.45)" strokeWidth="1.5" />
        )}
        {/* Stylized Q + Radio Wave tail */}
        <circle cx="21" cy="21" r="10.5" stroke="#FFFFFF" strokeWidth="3.6" />
        <path d="M26.5 26.5L33.5 33.5" stroke="#FFFFFF" strokeWidth="3.6" strokeLinecap="round" />
        <path d="M16.5 20.5a4.8 4.8 0 0 1 9 0" stroke="#A5F3FC" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="21" cy="23.2" r="1.9" fill="#FFFFFF" />
      </svg>
      <div className="flex flex-col leading-none">
        <span
          className={`${textCls} font-extrabold tracking-tight ${
            light
              ? "text-white"
              : "bg-gradient-to-r from-[#00A8B5] via-[#4F46E5] to-[#7D2AE8] bg-clip-text text-transparent"
          }`}
          style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
        >
          QSL Facile
        </span>
        {showSub && (
          <span
            className={`text-[10px] font-semibold tracking-wide mt-0.5 ${
              light ? "text-white/80" : "text-[#5F6C7B]"
            }`}
          >
            par 14SD006 Bruno
          </span>
        )}
      </div>
    </div>
  );
}
