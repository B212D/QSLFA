# QSL Facile — Studio graphique & cartes QSL (100 % déverrouillé)

Studio de création graphique complet style Canva : cartes QSL recto/verso, réseaux sociaux, présentations,
logos, détourage photo, redimensionnement magique, exports PNG transparent / SVG / PDF 300 DPI… et
**Magic Studio IA propulsé par Gemini 4 Neon (`gemini-4-neon`)**.

Créé par **14SD006 Bruno** — Division 14, France — ✉️ bruno312design@gmail.com

## Stack

- Next.js 16 (App Router) • React 19 • Tailwind CSS 4
- PostgreSQL via Drizzle ORM — local, Docker ou **Neon serverless**
- Google Gemini API — modèle `gemini-4-neon` (optionnel, mode local sinon)

## Démarrage local

```bash
npm install
cp .env.example .env   # puis renseignez DATABASE_URL (et GEMINI_API_KEY si besoin)
npm run dev            # http://localhost:3000
```

Les tables, modèles et kits de marque sont créés automatiquement au premier lancement.

## Mise en ligne

👉 Voir **[DEPLOIEMENT.md](./DEPLOIEMENT.md)** (Neon + Vercel, ou Docker) — ou la page **`/deployer`** de l'application.
