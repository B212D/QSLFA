import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "QSL Facile — Studio Graphique & Cartes QSL (100% Déverrouillé) | 14SD006 Bruno",
  description:
    "Studio de création graphique complet identique à Canva avec toutes les fonctionnalités Pro déverrouillées et gratuites : cartes QSL, réseaux sociaux, présentations, détourage photo, redimensionnement magique, export PNG transparent, SVG et PDF 300 DPI. Créé par 14SD006 Bruno (bruno312design@gmail.com).",
};

const GOOGLE_FONTS_URL =
  "https://fonts.googleapis.com/css2?" +
  [
    "family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400;1,700",
    "family=Montserrat:ital,wght@0,400;0,600;0,700;0,800;0,900;1,400;1,700",
    "family=Poppins:ital,wght@0,400;0,600;0,700;0,800;1,400",
    "family=Inter:wght@400;500;600;700;800",
    "family=Roboto:ital,wght@0,400;0,700;0,900;1,400",
    "family=Bebas+Neue",
    "family=Anton",
    "family=Oswald:wght@400;500;600;700",
    "family=Orbitron:wght@500;700;800;900",
    "family=Righteous",
    "family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400;1,700",
    "family=Cinzel:wght@600;700;800;900",
    "family=Lora:ital,wght@0,400;0,600;0,700;1,400",
    "family=Pacifico",
    "family=Dancing+Script:wght@600;700",
    "family=Caveat:wght@500;700",
    "family=Space+Mono:ital,wght@0,400;0,700;1,400",
    "family=JetBrains+Mono:wght@400;600;700",
  ].join("&") +
  "&display=swap";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href={GOOGLE_FONTS_URL} />
      </head>
      <body className="bg-[#F4F5F7] text-[#0D1216] antialiased selection:bg-[#7D2AE8]/20 selection:text-[#4C1D95]">
        {children}
      </body>
    </html>
  );
}
