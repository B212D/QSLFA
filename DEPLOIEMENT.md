# 🚀 Déployer QSL Facile — Neon + Vercel + Gemini 4 Neon

**QSL Facile** — studio graphique style Canva, toutes les fonctionnalités Pro déverrouillées.
Créé par **14SD006 Bruno** (Division 14, France) — ✉️ **bruno312design@gmail.com**

> ℹ️ **Deux « Neon » différents sont utilisés :**
> - **Neon** (neon.tech) : la base de données PostgreSQL serverless qui stocke designs, modèles, images et kits de marque. **Obligatoire.**
> - **Gemini 4 Neon** (`gemini-4-neon`) : le modèle d'IA de Google qui propulse **Magic Studio** (écriture, design et traduction magiques). **Optionnel.**

Une fois l'application lancée, la page **`/deployer`** affiche un diagnostic en direct (base, tables, IA).

---

## Prérequis

- Comptes gratuits : **GitHub**, **Vercel**, **Neon**
- *(Optionnel)* une clé **Google AI Studio** avec facturation activée : `gemini-4-neon` n'a pas de niveau gratuit (environ 3 $ / 15 $ par million de tokens en entrée / sortie selon Google). Sans clé, Magic Studio fonctionne en **mode local**.

## Étape 1 — Créer la base Neon

1. Ouvrez https://console.neon.tech → **New Project** → région **Europe (Frankfurt, `eu-central-1`)** pour la France.
2. **Connect** → activez **Connection pooling** → copiez la chaîne :

```
postgresql://UTILISATEUR:MOT_DE_PASSE@ep-xxxxxx-pooler.eu-central-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require
```

## Étape 2 — (Optionnel) Clé Gemini 4 Neon

1. https://aistudio.google.com/apikey → **Create API key**.
2. Activez la facturation du projet Google associé.
3. Gardez la clé : elle ira dans `GEMINI_API_KEY` (elle reste côté serveur, route `/api/ai`).

## Étape 3 — Publier le code sur GitHub

```bash
git init
git add .
git commit -m "QSL Facile — prêt pour la production"
git branch -M main
git remote add origin https://github.com/VOTRE-COMPTE/qsl-facile.git
git push -u origin main
```

Le `.gitignore` exclut déjà `node_modules`, `.next` et vos fichiers `.env`.

## Étape 4 — Déployer sur Vercel

1. https://vercel.com/new → importez le dépôt (Next.js est détecté automatiquement).
2. **Environment Variables** :

| Variable | Valeur | |
| --- | --- | --- |
| `DATABASE_URL` | chaîne Neon (pooled) | obligatoire |
| `GEMINI_API_KEY` | votre clé Google AI Studio | optionnel |
| `GEMINI_MODEL` | `gemini-4-neon` | optionnel (valeur par défaut) |

3. **Deploy**.

💡 L'intégration **Neon** du Marketplace Vercel (onglet *Storage*) peut créer `DATABASE_URL` automatiquement.

Alternative en ligne de commande :

```bash
npm i -g vercel
vercel link
vercel env add DATABASE_URL
vercel env add GEMINI_API_KEY
vercel env add GEMINI_MODEL
vercel --prod
```

## Étape 5 — Premier lancement (automatique)

Aucune migration à lancer : au premier affichage, QSL Facile **crée les 9 tables PostgreSQL** et installe
**15 modèles, 3 kits de marque et 3 designs de démonstration**.

Vérifications :
- `https://votre-projet.vercel.app/api/health` → `{"ok":true,"database":"neon","ai":{...}}`
- `https://votre-projet.vercel.app/deployer` → diagnostic complet

---

## Initialiser Neon depuis votre ordinateur (optionnel)

```bash
# macOS / Linux
DATABASE_URL="postgresql://...neon.tech/neondb?sslmode=require" npx tsx src/db/seed.ts

# Windows PowerShell
$env:DATABASE_URL="postgresql://...neon.tech/neondb?sslmode=require"; npx tsx src/db/seed.ts
```

## Alternative : serveur personnel / VPS avec Docker

```bash
GEMINI_API_KEY="votre-cle" docker compose -f deploy/docker-compose.yml up -d --build
# → http://VOTRE-SERVEUR:3000
```

L'application et une base PostgreSQL 16 démarrent ensemble (données conservées dans un volume Docker).

## Variables d'environnement

| Variable | Rôle |
| --- | --- |
| `DATABASE_URL` | Connexion PostgreSQL (Neon, local, Docker…) — **obligatoire** |
| `GEMINI_API_KEY` | Active Magic Studio avec Gemini (alias acceptés : `GOOGLE_API_KEY`, `GOOGLE_GENERATIVE_AI_API_KEY`) |
| `GEMINI_MODEL` | Modèle Gemini (défaut : `gemini-4-neon`) |
| `GEMINI_API_BASE_URL` | Point d'accès alternatif (passerelle compatible) |
| `PG_POOL_MAX` | Taille du pool de connexions (défaut : 5 en serverless, 10 sinon) |
| `DATABASE_SSL` | `true` pour forcer TLS sans vérification du certificat |

## Bon à savoir

- Images importées : **4 Mo maximum** par fichier (limite de 4,5 Mo des fonctions Vercel).
- Les images importées sont stockées dans PostgreSQL : surveillez le quota de votre plan Neon.
- TLS est activé automatiquement pour Neon, et les coupures de connexion liées à la mise en veille de la base sont gérées sans planter le serveur.
- Toutes les fonctionnalités Pro restent déverrouillées en production.

73's ! — **14SD006 Bruno** — bruno312design@gmail.com
