# Meal Planner Étudiant — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Site Next.js hébergé sur Vercel avec planning semaine, recettes étape par étape (dyspraxie-friendly) et liste de courses Carrefour avec prix réels.

**Architecture:** App Next.js statique (App Router). Données dans des fichiers TypeScript (`/data`). Trois pages : vue semaine, vue jour, liste de courses. Zéro base de données.

**Tech Stack:** Next.js 14, TypeScript, Tailwind CSS, Vercel

---

## File Map

```
meal-planner/
├── package.json
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── app/
│   ├── layout.tsx              — Root layout (police, fond, metadata)
│   ├── globals.css             — Styles globaux Tailwind
│   ├── page.tsx                — Vue semaine (home)
│   ├── jour/
│   │   └── [slug]/
│   │       └── page.tsx        — Vue jour (recettes matin + soir)
│   └── courses/
│       └── page.tsx            — Vue liste de courses
├── components/
│   ├── DayCard.tsx             — Carte d'un jour dans la vue semaine
│   ├── MealSection.tsx         — Section repas (matin ou soir) avec étapes
│   ├── RecipeStep.tsx          — Une étape cochable
│   └── GroceryItem.tsx         — Ligne dans la liste de courses
├── data/
│   ├── types.ts                — Tous les types TypeScript partagés
│   ├── ingredients.ts          — Ingrédients + prix Carrefour
│   ├── meals.ts                — Recettes avec étapes détaillées
│   └── week.ts                 — Plan semaine (jour → repas matin + soir)
└── lib/
    └── grocery.ts              — Compile la liste de courses depuis la semaine
```

---

## Task 1: Initialiser le projet Next.js

**Files:**
- Create: `meal-planner/` (dossier projet)

- [ ] **Étape 1 : Créer le projet**

```bash
cd ~
npx create-next-app@latest meal-planner \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --no-src-dir \
  --import-alias "@/*"
cd meal-planner
```

- [ ] **Étape 2 : Vérifier que ça démarre**

```bash
npm run dev
```

Ouvre http://localhost:3000 — tu dois voir la page Next.js par défaut.

- [ ] **Étape 3 : Supprimer le contenu par défaut**

Remplace `app/page.tsx` par :
```tsx
export default function Home() {
  return <main><h1>Meal Planner</h1></main>
}
```

Remplace `app/globals.css` par :
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

- [ ] **Étape 4 : Créer les dossiers**

```bash
mkdir -p data lib components app/jour/\[slug\] app/courses
```

- [ ] **Étape 5 : Commit**

```bash
git add -A
git commit -m "feat: init Next.js meal planner project"
```

---

## Task 2: Types TypeScript

**Files:**
- Create: `data/types.ts`

- [ ] **Étape 1 : Créer le fichier de types**

```typescript
// data/types.ts

export type IngredientCategory =
  | 'viandes'
  | 'frais'
  | 'epicerie'
  | 'legumes'
  | 'boissons'

export type Ingredient = {
  id: string
  name: string            // Nom affiché
  carrefourProduct: string // Nom exact du produit Carrefour
  price: number           // Prix en euros (ex: 3.50)
  quantity: string        // Quantité dans le paquet (ex: "x4", "500g", "1L")
  category: IngredientCategory
  multipleWeeks: boolean  // true = ce produit dure plusieurs semaines
}

export type MealIngredient = {
  ingredientId: string
  amount: string  // Quantité utilisée pour cette recette (ex: "2 cuisses", "80g")
}

export type RecipeStep = {
  text: string  // Instruction complète, une seule action
}

export type Appliance = 'air-fryer' | 'poele' | 'casserole' | 'rien'

export type Meal = {
  id: string
  name: string
  duration: number        // En minutes
  appliance: Appliance
  ingredients: MealIngredient[]
  steps: RecipeStep[]
}

export type DayPlan = {
  slug: string            // ex: "lundi"
  label: string           // ex: "Lundi"
  morning: string         // ID du repas du matin
  evening: string         // ID du repas du soir
}
```

- [ ] **Étape 2 : Commit**

```bash
git add data/types.ts
git commit -m "feat: add TypeScript types for meal planner data"
```

---

## Task 3: Données ingrédients (ingredients.ts)

**Files:**
- Create: `data/ingredients.ts`

- [ ] **Étape 1 : Créer le fichier**

```typescript
// data/ingredients.ts
import type { Ingredient } from './types'

export const ingredients: Ingredient[] = [
  // ── Viandes & protéines ──────────────────────────────────────────
  {
    id: 'cuisses-poulet',
    name: 'Cuisses de poulet',
    carrefourProduct: 'Cuisses de poulet Carrefour x4',
    price: 3.50,
    quantity: 'x4 (~700g)',
    category: 'viandes',
    multipleWeeks: false,
  },
  {
    id: 'blanc-poulet',
    name: 'Blanc de poulet',
    carrefourProduct: 'Filet de poulet Carrefour (~300g)',
    price: 3.20,
    quantity: 'x2 (~300g)',
    category: 'viandes',
    multipleWeeks: false,
  },
  {
    id: 'lardons',
    name: 'Lardons fumés',
    carrefourProduct: 'Lardons fumés Carrefour 200g',
    price: 1.80,
    quantity: '200g',
    category: 'viandes',
    multipleWeeks: false,
  },
  {
    id: 'cabillaud',
    name: 'Filets de cabillaud',
    carrefourProduct: 'Filets de cabillaud Carrefour x2',
    price: 3.50,
    quantity: 'x2 (~300g)',
    category: 'viandes',
    multipleWeeks: false,
  },

  // ── Frais ────────────────────────────────────────────────────────
  {
    id: 'oeufs',
    name: 'Œufs',
    carrefourProduct: 'Œufs frais Carrefour x6',
    price: 2.10,
    quantity: 'x6',
    category: 'frais',
    multipleWeeks: false,
  },
  {
    id: 'creme-fraiche',
    name: 'Crème fraîche épaisse',
    carrefourProduct: 'Crème fraîche épaisse Carrefour 20cl',
    price: 0.95,
    quantity: '20cl',
    category: 'frais',
    multipleWeeks: false,
  },
  {
    id: 'fromage-rape',
    name: 'Emmental râpé',
    carrefourProduct: 'Emmental râpé Carrefour 200g',
    price: 1.90,
    quantity: '200g',
    category: 'frais',
    multipleWeeks: false,
  },
  {
    id: 'beurre',
    name: 'Beurre doux',
    carrefourProduct: 'Beurre doux Carrefour 250g',
    price: 2.30,
    quantity: '250g',
    category: 'frais',
    multipleWeeks: true,
  },
  {
    id: 'lait',
    name: 'Lait demi-écrémé',
    carrefourProduct: 'Lait demi-écrémé Carrefour 2L',
    price: 2.00,
    quantity: '2L',
    category: 'frais',
    multipleWeeks: false,
  },
  {
    id: 'yaourt',
    name: 'Yaourts nature',
    carrefourProduct: 'Yaourts nature Carrefour x8',
    price: 1.50,
    quantity: 'x8',
    category: 'frais',
    multipleWeeks: false,
  },

  // ── Épicerie ─────────────────────────────────────────────────────
  {
    id: 'rigatoni',
    name: 'Rigatoni',
    carrefourProduct: 'Rigatoni Carrefour 500g',
    price: 1.10,
    quantity: '500g',
    category: 'epicerie',
    multipleWeeks: false,
  },
  {
    id: 'riz',
    name: 'Riz long grain',
    carrefourProduct: 'Riz long grain Carrefour 1kg',
    price: 1.80,
    quantity: '1kg',
    category: 'epicerie',
    multipleWeeks: true,
  },
  {
    id: 'flocons-avoine',
    name: 'Flocons d\'avoine',
    carrefourProduct: 'Flocons d\'avoine Carrefour 500g',
    price: 2.00,
    quantity: '500g',
    category: 'epicerie',
    multipleWeeks: true,
  },
  {
    id: 'granola',
    name: 'Granola',
    carrefourProduct: 'Granola Carrefour 500g',
    price: 2.50,
    quantity: '500g',
    category: 'epicerie',
    multipleWeeks: true,
  },
  {
    id: 'beurre-cacahuete',
    name: 'Beurre de cacahuète',
    carrefourProduct: 'Beurre de cacahuète Carrefour 340g',
    price: 2.50,
    quantity: '340g',
    category: 'epicerie',
    multipleWeeks: true,
  },
  {
    id: 'confiture',
    name: 'Confiture de fraise',
    carrefourProduct: 'Confiture fraise Carrefour 370g',
    price: 1.50,
    quantity: '370g',
    category: 'epicerie',
    multipleWeeks: true,
  },
  {
    id: 'miel',
    name: 'Miel',
    carrefourProduct: 'Miel d\'acacia Carrefour 250g',
    price: 2.50,
    quantity: '250g',
    category: 'epicerie',
    multipleWeeks: true,
  },
  {
    id: 'chapelure',
    name: 'Chapelure',
    carrefourProduct: 'Chapelure Carrefour 500g',
    price: 1.20,
    quantity: '500g',
    category: 'epicerie',
    multipleWeeks: true,
  },
  {
    id: 'farine',
    name: 'Farine de blé',
    carrefourProduct: 'Farine de blé T55 Carrefour 1kg',
    price: 0.90,
    quantity: '1kg',
    category: 'epicerie',
    multipleWeeks: true,
  },
  {
    id: 'tortillas',
    name: 'Tortillas',
    carrefourProduct: 'Tortillas de blé Carrefour x6',
    price: 1.50,
    quantity: 'x6',
    category: 'epicerie',
    multipleWeeks: false,
  },
  {
    id: 'pain-de-mie',
    name: 'Pain de mie',
    carrefourProduct: 'Pain de mie complet Carrefour 500g',
    price: 1.40,
    quantity: '500g',
    category: 'epicerie',
    multipleWeeks: false,
  },
  {
    id: 'sauce-soja',
    name: 'Sauce soja',
    carrefourProduct: 'Sauce soja Carrefour 150ml',
    price: 1.80,
    quantity: '150ml',
    category: 'epicerie',
    multipleWeeks: true,
  },
  {
    id: 'huile',
    name: 'Huile de tournesol',
    carrefourProduct: 'Huile de tournesol Carrefour 75cl',
    price: 2.00,
    quantity: '75cl',
    category: 'epicerie',
    multipleWeeks: true,
  },
  {
    id: 'ketchup',
    name: 'Ketchup',
    carrefourProduct: 'Ketchup Carrefour 560g',
    price: 1.80,
    quantity: '560g',
    category: 'epicerie',
    multipleWeeks: true,
  },
  {
    id: 'sel',
    name: 'Sel fin',
    carrefourProduct: 'Sel fin Carrefour 1kg',
    price: 0.60,
    quantity: '1kg',
    category: 'epicerie',
    multipleWeeks: true,
  },
  {
    id: 'poivre',
    name: 'Poivre moulu',
    carrefourProduct: 'Poivre noir moulu Carrefour 50g',
    price: 1.20,
    quantity: '50g',
    category: 'epicerie',
    multipleWeeks: true,
  },

  // ── Boissons ─────────────────────────────────────────────────────
  {
    id: 'jus-orange',
    name: 'Jus d\'orange',
    carrefourProduct: 'Jus d\'orange Carrefour 1L',
    price: 2.00,
    quantity: '1L',
    category: 'boissons',
    multipleWeeks: false,
  },

  // ── Légumes & fruits ─────────────────────────────────────────────
  {
    id: 'pommes-de-terre',
    name: 'Pommes de terre',
    carrefourProduct: 'Pommes de terre Carrefour 1,5kg',
    price: 1.80,
    quantity: '1,5kg',
    category: 'legumes',
    multipleWeeks: false,
  },
  {
    id: 'carottes',
    name: 'Carottes',
    carrefourProduct: 'Carottes Carrefour 1kg',
    price: 1.20,
    quantity: '1kg',
    category: 'legumes',
    multipleWeeks: false,
  },
  {
    id: 'petits-pois',
    name: 'Petits pois surgelés',
    carrefourProduct: 'Petits pois surgelés Carrefour 500g',
    price: 1.20,
    quantity: '500g',
    category: 'legumes',
    multipleWeeks: false,
  },
  {
    id: 'fruits-rouges',
    name: 'Fruits rouges surgelés',
    carrefourProduct: 'Fruits rouges surgelés Carrefour 500g',
    price: 2.50,
    quantity: '500g',
    category: 'legumes',
    multipleWeeks: false,
  },
  {
    id: 'salade',
    name: 'Salade mélangée',
    carrefourProduct: 'Mélange de salades Carrefour 100g',
    price: 1.30,
    quantity: '100g',
    category: 'legumes',
    multipleWeeks: false,
  },
]

export function getIngredientById(id: string): Ingredient {
  const found = ingredients.find(i => i.id === id)
  if (!found) throw new Error(`Ingredient not found: ${id}`)
  return found
}
```

- [ ] **Étape 2 : Commit**

```bash
git add data/ingredients.ts
git commit -m "feat: add ingredients data with Carrefour prices"
```

---

## Task 4: Données repas du matin (meals.ts — partie 1)

**Files:**
- Create: `data/meals.ts`

- [ ] **Étape 1 : Créer le fichier avec les 4 repas du matin**

```typescript
// data/meals.ts
import type { Meal } from './types'

export const meals: Meal[] = [
  // ── MATINS ───────────────────────────────────────────────────────

  {
    id: 'tartines-beurre-confiture',
    name: 'Tartines beurre & confiture',
    duration: 5,
    appliance: 'rien',
    ingredients: [
      { ingredientId: 'pain-de-mie', amount: '2 tranches' },
      { ingredientId: 'beurre', amount: '1 noix' },
      { ingredientId: 'confiture', amount: '2 cuillères à café' },
      { ingredientId: 'jus-orange', amount: '1 verre' },
    ],
    steps: [
      { text: 'Sors le beurre et la confiture du frigo. Pose-les sur le plan de travail.' },
      { text: 'Prends 2 tranches de pain de mie. Pose-les à plat sur une assiette.' },
      { text: 'Avec un couteau, étale une fine couche de beurre sur chaque tranche. Va jusqu\'aux bords.' },
      { text: 'Avec le même couteau (ou une petite cuillère), étale 1 cuillère à café de confiture sur chaque tranche, par-dessus le beurre.' },
      { text: 'Verse un verre de jus d\'orange. C\'est prêt.' },
    ],
  },

  {
    id: 'yaourt-granola',
    name: 'Yaourt, granola & fruits rouges',
    duration: 3,
    appliance: 'rien',
    ingredients: [
      { ingredientId: 'yaourt', amount: '1 pot' },
      { ingredientId: 'granola', amount: '4 cuillères à soupe' },
      { ingredientId: 'fruits-rouges', amount: '1 poignée' },
    ],
    steps: [
      { text: 'Sors un pot de yaourt du frigo.' },
      { text: 'Verse le yaourt dans un bol.' },
      { text: 'Ajoute 4 cuillères à soupe de granola par-dessus.' },
      { text: 'Ajoute une poignée de fruits rouges surgelés. Ils décongèlent en 5 minutes à température ambiante, c\'est parfait.' },
      { text: 'Mange tout de suite, avant que le granola ramollisse.' },
    ],
  },

  {
    id: 'pain-beurre-cacahuete',
    name: 'Pain & beurre de cacahuète',
    duration: 3,
    appliance: 'rien',
    ingredients: [
      { ingredientId: 'pain-de-mie', amount: '2 tranches' },
      { ingredientId: 'beurre-cacahuete', amount: '2 cuillères à soupe' },
      { ingredientId: 'lait', amount: '1 grand verre' },
    ],
    steps: [
      { text: 'Sors le beurre de cacahuète du placard.' },
      { text: 'Prends 2 tranches de pain de mie. Pose-les sur une assiette.' },
      { text: 'Avec une cuillère à soupe, prends une bonne cuillerée de beurre de cacahuète. Étale-la sur une tranche. Fais pareil pour la deuxième tranche.' },
      { text: 'Verse un grand verre de lait. C\'est prêt.' },
    ],
  },

  {
    id: 'overnight-oats',
    name: 'Overnight oats (préparer la veille)',
    duration: 5,
    appliance: 'rien',
    ingredients: [
      { ingredientId: 'flocons-avoine', amount: '6 cuillères à soupe (~60g)' },
      { ingredientId: 'lait', amount: '150ml (¾ verre)' },
      { ingredientId: 'miel', amount: '1 cuillère à café' },
      { ingredientId: 'fruits-rouges', amount: '1 poignée (optionnel)' },
    ],
    steps: [
      { text: '⚠️ À préparer la veille au soir — ça prend 5 minutes.' },
      { text: 'Prends un pot ou un bol avec couvercle (un pot de yaourt vide ça marche).' },
      { text: 'Verse 6 cuillères à soupe de flocons d\'avoine dans le pot.' },
      { text: 'Verse 150ml de lait par-dessus (environ ¾ de verre).' },
      { text: 'Ajoute 1 cuillère à café de miel. Mélange avec une cuillère.' },
      { text: 'Ferme le pot avec le couvercle. Mets-le au frigo. Laisse toute la nuit.' },
      { text: 'Le lendemain matin : sors le pot du frigo. Tu peux manger directement dedans, sans même chauffer. Ajoute quelques fruits rouges si tu veux.' },
    ],
  },
]
```

- [ ] **Étape 2 : Commit**

```bash
git add data/meals.ts
git commit -m "feat: add morning meals with detailed steps"
```

---

## Task 5: Données repas du soir (meals.ts — partie 2)

**Files:**
- Modify: `data/meals.ts`

- [ ] **Étape 1 : Ajouter les 7 repas du soir à la fin du tableau `meals`**

```typescript
  // ── SOIRS ────────────────────────────────────────────────────────

  {
    id: 'poulet-riz',
    name: 'Cuisses de poulet air fryer & riz',
    duration: 30,
    appliance: 'air-fryer',
    ingredients: [
      { ingredientId: 'cuisses-poulet', amount: '2 cuisses' },
      { ingredientId: 'riz', amount: '1 tasse (~80g)' },
      { ingredientId: 'huile', amount: '1 cuillère à soupe' },
      { ingredientId: 'sel', amount: '2 pincées' },
      { ingredientId: 'poivre', amount: '1 pincée' },
    ],
    steps: [
      { text: 'Préchauffe l\'air fryer à 200°C. Appuie sur le bouton marche, règle sur 200°C. Attends 3 minutes.' },
      { text: 'Sors 2 cuisses de poulet du frigo. Pose-les sur la planche à découper.' },
      { text: 'Verse 1 cuillère à soupe d\'huile dans un bol. Ajoute 1 pincée de sel et 1 pincée de poivre. Mélange avec une cuillère.' },
      { text: 'Avec les mains ou une cuillère, étale le mélange huile+sel+poivre sur chaque cuisse des deux côtés.' },
      { text: 'Place les cuisses dans le panier de l\'air fryer. Ne les superpose pas, pose-les à plat.' },
      { text: 'Lance la cuisson : 25 minutes à 200°C.' },
      { text: 'Pendant ce temps, mesure 1 tasse de riz avec un verre. Verse-le dans une casserole.' },
      { text: 'Remplis le même verre 2 fois avec de l\'eau. Verse ces 2 verres d\'eau dans la casserole. Ajoute 1 pincée de sel.' },
      { text: 'Pose la casserole sur feu moyen-fort. Attends que ça bouille (tu verras des grosses bulles à la surface).' },
      { text: 'Quand ça bout, baisse le feu au minimum. Mets un couvercle dessus. Attends 12 minutes sans soulever le couvercle.' },
      { text: 'Au bout des 25 minutes de l\'air fryer, sors les cuisses avec des pinces ou une spatule. Coupe légèrement : la chair doit être blanche partout, pas rose.' },
      { text: 'Sers les cuisses dans une assiette avec le riz à côté.' },
    ],
  },

  {
    id: 'rigatoni-creme-lardons',
    name: 'Rigatoni crème & lardons',
    duration: 20,
    appliance: 'poele',
    ingredients: [
      { ingredientId: 'rigatoni', amount: '100g' },
      { ingredientId: 'lardons', amount: '100g (~½ paquet)' },
      { ingredientId: 'creme-fraiche', amount: '10cl (~½ pot)' },
      { ingredientId: 'fromage-rape', amount: '2 cuillères à soupe' },
      { ingredientId: 'sel', amount: '1 cuillère à café' },
      { ingredientId: 'poivre', amount: '1 pincée' },
    ],
    steps: [
      { text: 'Remplis une grande casserole d\'eau. Pose-la sur feu fort. Ajoute 1 cuillère à café de sel.' },
      { text: 'Attends que l\'eau bouille. Tu verras de grosses bulles à la surface. Ça prend 5 à 7 minutes.' },
      { text: 'Verse les rigatoni dans l\'eau bouillante. Remue avec une spatule tout de suite pour qu\'ils ne collent pas entre eux.' },
      { text: 'Regarde le temps indiqué sur le paquet (souvent 11 à 13 minutes). Lance un minuteur. Remue de temps en temps.' },
      { text: 'Pendant que les pâtes cuisent, pose une poêle sur feu moyen. Verse les lardons dedans (sans huile, ils ont déjà du gras).' },
      { text: 'Laisse cuire les lardons 3 à 4 minutes en remuant de temps en temps, jusqu\'à ce qu\'ils soient dorés.' },
      { text: 'Baisse le feu sous la poêle au minimum. Verse la crème fraîche sur les lardons. Mélange doucement.' },
      { text: 'Laisse chauffer 2 minutes à feu doux. Ne fais pas bouillir, juste réchauffer.' },
      { text: 'Avant d\'égoutter les pâtes, prends une tasse et remplis-la avec l\'eau de cuisson. Réserve cette eau (elle sert à ajuster la sauce).' },
      { text: 'Égoutte les pâtes dans une passoire au-dessus de l\'évier.' },
      { text: 'Verse les pâtes dans la poêle avec la sauce. Mélange bien. Si la sauce est trop épaisse, ajoute un peu d\'eau de cuisson cuillère par cuillère.' },
      { text: 'Ajoute 2 cuillères à soupe de fromage râpé. Mélange. Sers immédiatement dans une assiette creuse.' },
    ],
  },

  {
    id: 'fish-chips',
    name: 'Fish & chips air fryer',
    duration: 30,
    appliance: 'air-fryer',
    ingredients: [
      { ingredientId: 'cabillaud', amount: '2 filets' },
      { ingredientId: 'pommes-de-terre', amount: '2 pommes de terre moyennes' },
      { ingredientId: 'farine', amount: '4 cuillères à soupe' },
      { ingredientId: 'oeufs', amount: '1 œuf' },
      { ingredientId: 'chapelure', amount: '4 cuillères à soupe' },
      { ingredientId: 'huile', amount: '1 cuillère à soupe' },
      { ingredientId: 'sel', amount: '2 pincées' },
      { ingredientId: 'ketchup', amount: 'selon goût' },
    ],
    steps: [
      { text: 'Préchauffe l\'air fryer à 200°C pendant 3 minutes.' },
      { text: 'Épluche 2 pommes de terre avec un économe. Rince-les sous l\'eau froide.' },
      { text: 'Coupe chaque pomme de terre en bâtonnets épais (environ 1cm d\'épaisseur). Essaie de faire des tailles similaires pour qu\'elles cuisent en même temps.' },
      { text: 'Mets les bâtonnets dans un bol. Verse 1 cuillère à soupe d\'huile et 1 pincée de sel. Mélange avec les mains pour bien enrober.' },
      { text: 'Place les frites dans le panier de l\'air fryer. Lance 15 minutes à 200°C.' },
      { text: 'Pendant que les frites cuisent, prépare 3 assiettes creuses : verse de la farine dans la première, casse 1 œuf dans la deuxième et bats-le à la fourchette, mets de la chapelure dans la troisième.' },
      { text: 'Sors un filet de cabillaud. Passe-le dans la farine des deux côtés. Secoue doucement l\'excédent.' },
      { text: 'Passe ce même filet dans l\'œuf battu des deux côtés. Laisse l\'excédent goutter.' },
      { text: 'Passe-le enfin dans la chapelure des deux côtés. Appuie légèrement avec les doigts pour que ça colle bien.' },
      { text: 'Répète les étapes 7, 8 et 9 pour le second filet.' },
      { text: 'Quand les 15 minutes sont écoulées, ouvre l\'air fryer. Place les filets panés par-dessus les frites (ou à côté si tu as de la place). Lance encore 12 minutes à 200°C.' },
      { text: 'Sors tout et sers avec du ketchup.' },
    ],
  },

  {
    id: 'nuggets-frites',
    name: 'Nuggets maison & frites air fryer',
    duration: 30,
    appliance: 'air-fryer',
    ingredients: [
      { ingredientId: 'blanc-poulet', amount: '1 filet (~150g)' },
      { ingredientId: 'pommes-de-terre', amount: '2 pommes de terre moyennes' },
      { ingredientId: 'farine', amount: '4 cuillères à soupe' },
      { ingredientId: 'oeufs', amount: '1 œuf' },
      { ingredientId: 'chapelure', amount: '5 cuillères à soupe' },
      { ingredientId: 'huile', amount: '1 cuillère à soupe' },
      { ingredientId: 'sel', amount: '2 pincées' },
      { ingredientId: 'ketchup', amount: 'selon goût' },
    ],
    steps: [
      { text: 'Préchauffe l\'air fryer à 200°C pendant 3 minutes.' },
      { text: 'Épluche 2 pommes de terre. Coupe-les en bâtonnets épais (~1cm). Mets dans un bol avec 1 cuillère d\'huile et 1 pincée de sel. Mélange.' },
      { text: 'Sors le blanc de poulet du frigo. Pose-le sur la planche à découper.' },
      { text: 'Coupe le poulet en morceaux de la taille d\'une bouchée (environ 3cm de côté). Essaie de faire des morceaux similaires.' },
      { text: 'Prépare 3 assiettes creuses : farine dans la première, 1 œuf battu dans la deuxième, chapelure dans la troisième.' },
      { text: 'Prends chaque morceau de poulet un par un : passe-le dans la farine, puis l\'œuf, puis la chapelure. Fais tous les morceaux.' },
      { text: 'Place les frites dans le panier de l\'air fryer. Lance 12 minutes à 200°C.' },
      { text: 'Quand les 12 minutes sont écoulées, ajoute les nuggets dans le panier par-dessus les frites. Lance encore 12 minutes à 200°C.' },
      { text: 'À mi-cuisson (6 minutes), ouvre et retourne les nuggets et les frites avec des pinces ou une spatule pour qu\'ils dorent de tous les côtés.' },
      { text: 'Sors tout et sers avec du ketchup.' },
    ],
  },

  {
    id: 'wrap-poulet',
    name: 'Wrap poulet grillé & salade',
    duration: 20,
    appliance: 'air-fryer',
    ingredients: [
      { ingredientId: 'blanc-poulet', amount: '1 filet (~150g)' },
      { ingredientId: 'tortillas', amount: '1 tortilla' },
      { ingredientId: 'salade', amount: '1 poignée' },
      { ingredientId: 'huile', amount: '1 cuillère à soupe' },
      { ingredientId: 'sel', amount: '1 pincée' },
      { ingredientId: 'poivre', amount: '1 pincée' },
      { ingredientId: 'ketchup', amount: 'selon goût' },
    ],
    steps: [
      { text: 'Préchauffe l\'air fryer à 190°C pendant 3 minutes.' },
      { text: 'Sors le blanc de poulet du frigo. Pose-le sur la planche à découper.' },
      { text: 'Coupe le poulet en fines lamelles d\'environ 1cm d\'épaisseur.' },
      { text: 'Mets les lamelles dans un bol. Ajoute 1 cuillère à soupe d\'huile, 1 pincée de sel, 1 pincée de poivre. Mélange.' },
      { text: 'Place les lamelles de poulet dans le panier de l\'air fryer à plat. Lance 12 minutes à 190°C.' },
      { text: 'Ouvre le sachet de salade. Pose une poignée dans une assiette.' },
      { text: 'Chauffe 1 tortilla 20 secondes au micro-ondes (ou 30 secondes dans une poêle chaude, sans huile, de chaque côté).' },
      { text: 'Pose la tortilla à plat sur l\'assiette. Place la salade au centre.' },
      { text: 'Quand le poulet est cuit, pose-le sur la salade.' },
      { text: 'Ajoute de la sauce selon ton goût (ketchup, mayo, sriracha...).' },
      { text: 'Replie les bords gauche et droit de la tortilla vers le centre. Puis roule-la vers toi en serrant bien. Mange immédiatement.' },
    ],
  },

  {
    id: 'riz-saute-asiatique',
    name: 'Riz sauté asiatique',
    duration: 25,
    appliance: 'poele',
    ingredients: [
      { ingredientId: 'riz', amount: '1 tasse (~80g)' },
      { ingredientId: 'oeufs', amount: '2 œufs' },
      { ingredientId: 'carottes', amount: '1 carotte' },
      { ingredientId: 'petits-pois', amount: '1 poignée (~80g)' },
      { ingredientId: 'sauce-soja', amount: '2 cuillères à soupe' },
      { ingredientId: 'huile', amount: '1 cuillère à soupe' },
      { ingredientId: 'sel', amount: '1 pincée' },
    ],
    steps: [
      { text: 'Cuis le riz en premier : 1 tasse de riz + 2 tasses d\'eau + 1 pincée de sel dans une casserole. Feu fort jusqu\'à ébullition, puis feu très doux, couvercle dessus, 12 minutes.' },
      { text: 'Épluche 1 carotte avec un économe. Rince-la.' },
      { text: 'Coupe la carotte en petits dés d\'environ 1cm. Essaie de faire des morceaux de taille similaire.' },
      { text: 'Pose une grande poêle (ou un wok si tu en as un) sur feu fort. Verse 1 cuillère à soupe d\'huile.' },
      { text: 'Attends que l\'huile soit chaude — elle commence à fumer légèrement. Ça prend 1 à 2 minutes.' },
      { text: 'Verse les dés de carotte dans la poêle. Fais sauter 3 minutes en remuant avec une spatule.' },
      { text: 'Ajoute les petits pois surgelés directement (pas besoin de décongeler). Remue 2 minutes.' },
      { text: 'Pousse tous les légumes sur un côté de la poêle. Dans la partie vide, casse 2 œufs. Brise les jaunes et remue rapidement avec la spatule comme des œufs brouillés.' },
      { text: 'Quand les œufs ne sont plus liquides, mélange tout ensemble : légumes + œufs.' },
      { text: 'Ajoute le riz cuit dans la poêle. Remue vigoureusement pour tout mélanger. Fais sauter 2 minutes.' },
      { text: 'Verse 2 cuillères à soupe de sauce soja. Mélange bien.' },
      { text: 'Goûte. Ajoute encore un peu de sauce soja si tu veux plus de goût. Sers dans une assiette.' },
    ],
  },

  {
    id: 'omelette-toast',
    name: 'Omelette garnie & toast',
    duration: 15,
    appliance: 'poele',
    ingredients: [
      { ingredientId: 'oeufs', amount: '3 œufs' },
      { ingredientId: 'fromage-rape', amount: '2 cuillères à soupe' },
      { ingredientId: 'beurre', amount: '1 petite noix' },
      { ingredientId: 'pain-de-mie', amount: '2 tranches' },
      { ingredientId: 'sel', amount: '1 pincée' },
      { ingredientId: 'poivre', amount: '1 pincée' },
    ],
    steps: [
      { text: 'Sors les œufs, le fromage râpé et le beurre du frigo.' },
      { text: 'Casse 3 œufs dans un bol. Bats-les à la fourchette jusqu\'à ce que le mélange soit homogène et légèrement mousseux. Ça prend environ 30 secondes.' },
      { text: 'Ajoute 1 pincée de sel et 1 pincée de poivre. Mélange.' },
      { text: 'Pose une poêle antiadhésive sur feu moyen. Ajoute une petite noix de beurre (~1 cuillère à café).' },
      { text: 'Attends que le beurre soit fondu et commence à mousser légèrement. Ne le laisse pas brunir.' },
      { text: 'Verse les œufs battus dans la poêle. Laisse cuire 1 minute sans toucher. Tu verras les bords commencer à se solidifier.' },
      { text: 'Avec une spatule, ramène doucement les bords cuits vers le centre. Incline la poêle pour que l\'œuf encore liquide coule vers les bords. Répète 2-3 fois.' },
      { text: 'Saupoudre le fromage râpé sur la moitié de l\'omelette (la moitié gauche ou la moitié droite).' },
      { text: 'Quand le dessus n\'est presque plus liquide (légèrement brillant), replie l\'omelette en deux avec la spatule : la moitié sans fromage par-dessus la moitié avec fromage.' },
      { text: 'Glisse l\'omelette dans l\'assiette.' },
      { text: 'Mets 2 tranches de pain de mie dans le toaster. Lance le toaster. Sers les toasts avec l\'omelette.' },
    ],
  },
```

- [ ] **Étape 2 : Commit**

```bash
git add data/meals.ts
git commit -m "feat: add evening meals with detailed dyspraxia-friendly steps"
```

---

## Task 6: Plan semaine + utilitaire liste de courses

**Files:**
- Create: `data/week.ts`
- Create: `lib/grocery.ts`

- [ ] **Étape 1 : Créer week.ts**

```typescript
// data/week.ts
import type { DayPlan } from './types'

export const week: DayPlan[] = [
  { slug: 'lundi',    label: 'Lundi',    morning: 'tartines-beurre-confiture', evening: 'poulet-riz' },
  { slug: 'mardi',    label: 'Mardi',    morning: 'yaourt-granola',            evening: 'rigatoni-creme-lardons' },
  { slug: 'mercredi', label: 'Mercredi', morning: 'pain-beurre-cacahuete',     evening: 'fish-chips' },
  { slug: 'jeudi',    label: 'Jeudi',    morning: 'overnight-oats',            evening: 'nuggets-frites' },
  { slug: 'vendredi', label: 'Vendredi', morning: 'tartines-beurre-confiture', evening: 'wrap-poulet' },
  { slug: 'samedi',   label: 'Samedi',   morning: 'yaourt-granola',            evening: 'riz-saute-asiatique' },
  { slug: 'dimanche', label: 'Dimanche', morning: 'pain-beurre-cacahuete',     evening: 'omelette-toast' },
]
```

- [ ] **Étape 2 : Créer lib/grocery.ts**

```typescript
// lib/grocery.ts
import { week } from '@/data/week'
import { meals } from '@/data/meals'
import { ingredients, getIngredientById } from '@/data/ingredients'
import type { Ingredient } from '@/data/types'

export type GroceryLine = {
  ingredient: Ingredient
  totalAmount: string[]  // Liste des utilisations (ex: ["2 cuisses", "1 cuisse"])
}

export function buildGroceryList(): GroceryLine[] {
  // Collect all ingredient IDs used across the week
  const usageMap = new Map<string, string[]>()

  for (const day of week) {
    for (const mealId of [day.morning, day.evening]) {
      const meal = meals.find(m => m.id === mealId)
      if (!meal) continue
      for (const mi of meal.ingredients) {
        if (!usageMap.has(mi.ingredientId)) {
          usageMap.set(mi.ingredientId, [])
        }
        usageMap.get(mi.ingredientId)!.push(mi.amount)
      }
    }
  }

  // Build grocery lines sorted by category
  const categoryOrder = ['viandes', 'frais', 'epicerie', 'legumes', 'boissons']
  const lines: GroceryLine[] = []

  for (const [id, amounts] of usageMap.entries()) {
    const ingredient = getIngredientById(id)
    lines.push({ ingredient, totalAmount: amounts })
  }

  lines.sort((a, b) => {
    return categoryOrder.indexOf(a.ingredient.category) - categoryOrder.indexOf(b.ingredient.category)
  })

  return lines
}

export function computeTotal(lines: GroceryLine[]): number {
  return lines.reduce((sum, line) => sum + line.ingredient.price, 0)
}

export const DELIVERY_FEE = 5
```

- [ ] **Étape 3 : Commit**

```bash
git add data/week.ts lib/grocery.ts
git commit -m "feat: add week plan and grocery list utility"
```

---

## Task 7: Validation des données

**Files:**
- Create: `scripts/validate-data.ts`

- [ ] **Étape 1 : Créer le script de validation**

```typescript
// scripts/validate-data.ts
import { meals } from '../data/meals'
import { week } from '../data/week'
import { ingredients } from '../data/ingredients'

let errors = 0

// Check all ingredient IDs in meals exist
for (const meal of meals) {
  for (const mi of meal.ingredients) {
    const found = ingredients.find(i => i.id === mi.ingredientId)
    if (!found) {
      console.error(`❌ Meal "${meal.id}": ingredient ID "${mi.ingredientId}" not found`)
      errors++
    }
  }
  if (meal.steps.length === 0) {
    console.error(`❌ Meal "${meal.id}" has no steps`)
    errors++
  }
}

// Check all meal IDs in week exist
for (const day of week) {
  for (const mealId of [day.morning, day.evening]) {
    const found = meals.find(m => m.id === mealId)
    if (!found) {
      console.error(`❌ Day "${day.slug}": meal ID "${mealId}" not found`)
      errors++
    }
  }
}

if (errors === 0) {
  console.log('✅ All data valid')
} else {
  console.error(`\n${errors} error(s) found`)
  process.exit(1)
}
```

- [ ] **Étape 2 : Ajouter le script dans package.json**

Dans `package.json`, dans la section `"scripts"`, ajoute :
```json
"validate": "ts-node --project tsconfig.json scripts/validate-data.ts"
```

- [ ] **Étape 3 : Installer ts-node**

```bash
npm install --save-dev ts-node
```

- [ ] **Étape 4 : Lancer la validation**

```bash
npm run validate
```

Expected: `✅ All data valid`

Si tu vois des erreurs, corrige les IDs dans `data/meals.ts` ou `data/week.ts` jusqu'à passer.

- [ ] **Étape 5 : Commit**

```bash
git add scripts/validate-data.ts package.json package-lock.json
git commit -m "feat: add data validation script"
```

---

## Task 8: Layout global & styles dyspraxie-friendly

**Files:**
- Modify: `app/layout.tsx`
- Modify: `app/globals.css`
- Modify: `tailwind.config.ts`

- [ ] **Étape 1 : Configurer Tailwind pour les polices**

Remplace `tailwind.config.ts` par :
```typescript
import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        base: ['18px', { lineHeight: '1.7' }],
      },
    },
  },
  plugins: [],
}

export default config
```

- [ ] **Étape 2 : Mettre à jour globals.css**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  body {
    @apply bg-stone-50 text-stone-900 antialiased;
    font-size: 18px;
    line-height: 1.7;
  }
}
```

- [ ] **Étape 3 : Mettre à jour layout.tsx**

```tsx
// app/layout.tsx
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Meal Planner Étudiant',
  description: 'Ton planning de repas de la semaine avec ta liste de courses Carrefour',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className={`${inter.className} min-h-screen`}>
        <header className="bg-white border-b border-stone-200 px-6 py-4 sticky top-0 z-10">
          <div className="max-w-2xl mx-auto flex items-center justify-between">
            <h1 className="text-xl font-bold text-stone-900">🍽️ Meal Planner</h1>
            <a
              href="/courses"
              className="bg-emerald-600 text-white px-4 py-2 rounded-lg font-medium text-base hover:bg-emerald-700 transition-colors"
            >
              🛒 Mes courses
            </a>
          </div>
        </header>
        <main className="max-w-2xl mx-auto px-4 py-8">
          {children}
        </main>
      </body>
    </html>
  )
}
```

- [ ] **Étape 4 : Vérifier dans le navigateur**

```bash
npm run dev
```

Ouvre http://localhost:3000. Tu dois voir un header blanc avec "Meal Planner" et un bouton vert "Mes courses".

- [ ] **Étape 5 : Commit**

```bash
git add app/layout.tsx app/globals.css tailwind.config.ts
git commit -m "feat: add dyspraxia-friendly layout and global styles"
```

---

## Task 9: Page d'accueil — Vue semaine

**Files:**
- Create: `components/DayCard.tsx`
- Modify: `app/page.tsx`

- [ ] **Étape 1 : Créer DayCard.tsx**

```tsx
// components/DayCard.tsx
import Link from 'next/link'
import type { DayPlan } from '@/data/types'
import { meals } from '@/data/meals'

type Props = { day: DayPlan }

export default function DayCard({ day }: Props) {
  const morning = meals.find(m => m.id === day.morning)!
  const evening = meals.find(m => m.id === day.evening)!

  return (
    <Link
      href={`/jour/${day.slug}`}
      className="block bg-white rounded-2xl border border-stone-200 p-5 hover:border-emerald-400 hover:shadow-md transition-all"
    >
      <p className="font-bold text-lg text-stone-900 mb-3">{day.label}</p>
      <div className="space-y-2">
        <div className="flex items-start gap-3">
          <span className="text-2xl leading-none mt-0.5">🌅</span>
          <p className="text-stone-700">{morning.name}</p>
        </div>
        <div className="flex items-start gap-3">
          <span className="text-2xl leading-none mt-0.5">🌙</span>
          <p className="text-stone-700">{evening.name}</p>
        </div>
      </div>
      <p className="mt-4 text-sm text-emerald-600 font-medium">Voir les recettes →</p>
    </Link>
  )
}
```

- [ ] **Étape 2 : Mettre à jour app/page.tsx**

```tsx
// app/page.tsx
import DayCard from '@/components/DayCard'
import { week } from '@/data/week'

export default function Home() {
  return (
    <div>
      <p className="text-stone-600 mb-6">Clique sur un jour pour voir les recettes.</p>
      <div className="space-y-4">
        {week.map(day => (
          <DayCard key={day.slug} day={day} />
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Étape 3 : Vérifier**

Ouvre http://localhost:3000 — tu dois voir 7 cartes, une par jour, avec les repas matin et soir.

- [ ] **Étape 4 : Commit**

```bash
git add components/DayCard.tsx app/page.tsx
git commit -m "feat: add home page with weekly meal overview"
```

---

## Task 10: Page jour — Recettes étape par étape

**Files:**
- Create: `components/RecipeStep.tsx`
- Create: `components/MealSection.tsx`
- Create: `app/jour/[slug]/page.tsx`

- [ ] **Étape 1 : Créer RecipeStep.tsx**

```tsx
// components/RecipeStep.tsx
'use client'
import { useState } from 'react'

type Props = {
  number: number
  text: string
}

export default function RecipeStep({ number, text }: Props) {
  const [done, setDone] = useState(false)

  return (
    <button
      onClick={() => setDone(!done)}
      className={`w-full text-left flex items-start gap-4 p-4 rounded-xl border-2 transition-all ${
        done
          ? 'border-emerald-300 bg-emerald-50 opacity-60'
          : 'border-stone-200 bg-white hover:border-stone-300'
      }`}
    >
      <span
        className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
          done ? 'bg-emerald-500 text-white' : 'bg-stone-100 text-stone-600'
        }`}
      >
        {done ? '✓' : number}
      </span>
      <p className={`text-stone-800 leading-relaxed ${done ? 'line-through' : ''}`}>
        {text}
      </p>
    </button>
  )
}
```

- [ ] **Étape 2 : Créer MealSection.tsx**

```tsx
// components/MealSection.tsx
import RecipeStep from './RecipeStep'
import { getIngredientById } from '@/data/ingredients'
import type { Meal } from '@/data/types'

const applianceLabel: Record<string, string> = {
  'air-fryer': '🔥 Air fryer',
  'poele': '🍳 Poêle',
  'casserole': '🫕 Casserole',
  'rien': '✋ Sans cuisson',
}

type Props = {
  meal: Meal
  timeOfDay: 'Matin' | 'Soir'
}

export default function MealSection({ meal, timeOfDay }: Props) {
  const icon = timeOfDay === 'Matin' ? '🌅' : '🌙'

  return (
    <section className="mb-10">
      <div className="mb-4">
        <p className="text-sm font-semibold text-stone-500 uppercase tracking-wide mb-1">
          {icon} {timeOfDay}
        </p>
        <h2 className="text-2xl font-bold text-stone-900">{meal.name}</h2>
        <div className="flex items-center gap-3 mt-2">
          <span className="text-stone-500">⏱ {meal.duration} min</span>
          <span className="text-stone-400">·</span>
          <span className="text-stone-500">{applianceLabel[meal.appliance]}</span>
        </div>
      </div>

      {/* Ingrédients */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
        <p className="font-semibold text-stone-800 mb-3">Ce qu'il te faut :</p>
        <ul className="space-y-1">
          {meal.ingredients.map(mi => {
            const ing = getIngredientById(mi.ingredientId)
            return (
              <li key={mi.ingredientId} className="flex items-baseline gap-2">
                <span className="text-amber-600">•</span>
                <span className="text-stone-700">
                  <strong>{mi.amount}</strong> de {ing.name}
                </span>
              </li>
            )
          })}
        </ul>
      </div>

      {/* Étapes */}
      <div className="space-y-3">
        {meal.steps.map((step, i) => (
          <RecipeStep key={i} number={i + 1} text={step.text} />
        ))}
      </div>
    </section>
  )
}
```

- [ ] **Étape 3 : Créer app/jour/[slug]/page.tsx**

```tsx
// app/jour/[slug]/page.tsx
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { week } from '@/data/week'
import { meals } from '@/data/meals'
import MealSection from '@/components/MealSection'

type Props = { params: { slug: string } }

export function generateStaticParams() {
  return week.map(day => ({ slug: day.slug }))
}

export default function JourPage({ params }: Props) {
  const day = week.find(d => d.slug === params.slug)
  if (!day) notFound()

  const morning = meals.find(m => m.id === day.morning)!
  const evening = meals.find(m => m.id === day.evening)!

  const currentIndex = week.findIndex(d => d.slug === params.slug)
  const prev = week[currentIndex - 1]
  const next = week[currentIndex + 1]

  return (
    <div>
      {/* Navigation */}
      <div className="flex items-center justify-between mb-8">
        <div>
          {prev ? (
            <Link href={`/jour/${prev.slug}`} className="text-stone-500 hover:text-stone-800 transition-colors">
              ← {prev.label}
            </Link>
          ) : (
            <Link href="/" className="text-stone-500 hover:text-stone-800 transition-colors">
              ← Semaine
            </Link>
          )}
        </div>
        <h1 className="text-3xl font-bold text-stone-900">{day.label}</h1>
        <div>
          {next ? (
            <Link href={`/jour/${next.slug}`} className="text-stone-500 hover:text-stone-800 transition-colors">
              {next.label} →
            </Link>
          ) : (
            <span />
          )}
        </div>
      </div>

      <MealSection meal={morning} timeOfDay="Matin" />
      <hr className="border-stone-200 my-8" />
      <MealSection meal={evening} timeOfDay="Soir" />

      {/* Retour */}
      <div className="mt-10">
        <Link href="/" className="text-emerald-600 font-medium hover:underline">
          ← Retour à la semaine
        </Link>
      </div>
    </div>
  )
}
```

- [ ] **Étape 4 : Vérifier**

Ouvre http://localhost:3000, clique sur "Lundi". Tu dois voir :
- Le titre "Lundi" avec navigation prev/next
- Section Matin avec ingrédients et étapes cochables
- Section Soir idem

Clique sur une étape : elle doit se cocher (✓, fond vert, texte barré).

- [ ] **Étape 5 : Commit**

```bash
git add components/RecipeStep.tsx components/MealSection.tsx app/jour/\[slug\]/page.tsx
git commit -m "feat: add day page with step-by-step dyspraxia-friendly recipes"
```

---

## Task 11: Page liste de courses

**Files:**
- Create: `components/GroceryItem.tsx`
- Create: `app/courses/page.tsx`

- [ ] **Étape 1 : Créer GroceryItem.tsx**

```tsx
// components/GroceryItem.tsx
'use client'
import { useState } from 'react'
import type { GroceryLine } from '@/lib/grocery'

const categoryLabel: Record<string, string> = {
  viandes: '🥩 Viandes & protéines',
  frais: '🧀 Produits frais',
  epicerie: '🥫 Épicerie',
  legumes: '🥦 Légumes & fruits',
  boissons: '🥤 Boissons',
}

export function CategoryTitle({ category }: { category: string }) {
  return (
    <h2 className="text-lg font-bold text-stone-700 mt-8 mb-3 pb-2 border-b border-stone-200">
      {categoryLabel[category] ?? category}
    </h2>
  )
}

export default function GroceryItem({ line }: { line: GroceryLine }) {
  const [checked, setChecked] = useState(false)
  const { ingredient } = line

  return (
    <button
      onClick={() => setChecked(!checked)}
      className={`w-full text-left flex items-center gap-4 px-4 py-3 rounded-xl border transition-all ${
        checked
          ? 'border-emerald-300 bg-emerald-50 opacity-50'
          : 'border-stone-200 bg-white hover:border-stone-300'
      }`}
    >
      <span
        className={`flex-shrink-0 w-6 h-6 rounded border-2 flex items-center justify-center ${
          checked ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-stone-400'
        }`}
      >
        {checked && '✓'}
      </span>
      <div className="flex-1 min-w-0">
        <p className={`font-medium text-stone-800 ${checked ? 'line-through' : ''}`}>
          {ingredient.name}
        </p>
        <p className="text-sm text-stone-500">{ingredient.carrefourProduct}</p>
      </div>
      <div className="text-right flex-shrink-0">
        <p className="font-semibold text-stone-800">{ingredient.price.toFixed(2)} €</p>
        {ingredient.multipleWeeks && (
          <p className="text-xs text-stone-400">dure plusieurs sem.</p>
        )}
      </div>
    </button>
  )
}
```

- [ ] **Étape 2 : Créer app/courses/page.tsx**

```tsx
// app/courses/page.tsx
import { buildGroceryList, computeTotal, DELIVERY_FEE } from '@/lib/grocery'
import GroceryItem, { CategoryTitle } from '@/components/GroceryItem'
import Link from 'next/link'
import type { IngredientCategory } from '@/data/types'

export default function CoursesPage() {
  const lines = buildGroceryList()
  const total = computeTotal(lines)
  const grandTotal = total + DELIVERY_FEE

  // Group by category
  const categories = ['viandes', 'frais', 'epicerie', 'legumes', 'boissons'] as IngredientCategory[]
  const byCategory = Object.fromEntries(
    categories.map(cat => [cat, lines.filter(l => l.ingredient.category === cat)])
  )

  return (
    <div>
      <div className="mb-6">
        <Link href="/" className="text-stone-500 hover:text-stone-800 transition-colors">
          ← Semaine
        </Link>
      </div>

      <h1 className="text-3xl font-bold text-stone-900 mb-2">🛒 Liste de courses</h1>
      <p className="text-stone-500 mb-6">Livraison Carrefour — 1 semaine</p>

      {/* Total */}
      <div className="bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-5 mb-8">
        <div className="flex justify-between items-center mb-2">
          <span className="text-stone-700">Courses</span>
          <span className="font-semibold">{total.toFixed(2)} €</span>
        </div>
        <div className="flex justify-between items-center mb-3">
          <span className="text-stone-700">Livraison Carrefour (estimée)</span>
          <span className="font-semibold">{DELIVERY_FEE.toFixed(2)} €</span>
        </div>
        <div className="border-t border-emerald-300 pt-3 flex justify-between items-center">
          <span className="font-bold text-lg">Total semaine</span>
          <span className="font-bold text-2xl text-emerald-700">{grandTotal.toFixed(2)} €</span>
        </div>
      </div>

      {/* Items par catégorie */}
      {categories.map(cat => {
        const items = byCategory[cat]
        if (!items || items.length === 0) return null
        return (
          <div key={cat}>
            <CategoryTitle category={cat} />
            <div className="space-y-2">
              {items.map(line => (
                <GroceryItem key={line.ingredient.id} line={line} />
              ))}
            </div>
          </div>
        )
      })}

      <p className="mt-8 text-sm text-stone-400 text-center">
        💡 Les produits marqués "dure plusieurs sem." ne sont pas à racheter chaque semaine.
      </p>
    </div>
  )
}
```

- [ ] **Étape 3 : Vérifier**

Ouvre http://localhost:3000/courses. Tu dois voir :
- Le total semaine en haut (courses + livraison)
- Les ingrédients par catégorie, avec nom, produit Carrefour exact, prix
- Les cases à cocher fonctionnelles

- [ ] **Étape 4 : Commit**

```bash
git add components/GroceryItem.tsx app/courses/page.tsx
git commit -m "feat: add interactive grocery list with Carrefour prices"
```

---

## Task 12: Déploiement sur Vercel

**Files:**
- Aucun (config auto-détectée par Vercel)

- [ ] **Étape 1 : Build de vérification**

```bash
npm run build
```

Expected: `✓ Compiled successfully` sans erreurs. Si tu vois des erreurs TypeScript, lis le message et corrige.

- [ ] **Étape 2 : Push sur GitHub**

```bash
git remote add origin https://github.com/TON_USERNAME/meal-planner.git
git push -u origin main
```

Remplace `TON_USERNAME` par ton nom d'utilisateur GitHub.

- [ ] **Étape 3 : Déployer sur Vercel**

1. Va sur [vercel.com](https://vercel.com) et connecte-toi avec GitHub
2. Clique sur **"Add New Project"**
3. Sélectionne le repo `meal-planner`
4. Laisse tous les paramètres par défaut (Vercel détecte Next.js tout seul)
5. Clique **"Deploy"**

Vercel te donnera une URL du type `https://meal-planner-xxx.vercel.app`

- [ ] **Étape 4 : Vérifier le déploiement**

Ouvre l'URL Vercel dans le navigateur. Vérifie :
- La page d'accueil charge avec les 7 jours
- Un clic sur un jour affiche les recettes
- La page courses affiche la liste avec les totaux
- Les cases à cocher fonctionnent

- [ ] **Étape 5 : Commit final**

```bash
git add -A
git commit -m "chore: ready for production deployment on Vercel"
git push
```
