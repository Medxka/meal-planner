# Meal Planner Étudiant — Design Spec
*Date : 2026-03-25*

## Contexte

Site web de planification de repas pour étudiant à petit budget. Remplace HelloFresh en utilisant la livraison Carrefour. Conçu pour un utilisateur dyspraxique — instructions ultra-claires et détaillées.

## Objectif

- Manger bien pour ~60€/semaine (livraison incluse)
- Plan fixe sur 7 jours (matin + soir), évolutif ensuite
- Recettes adaptées à l'air fryer, max 20-30 min le soir
- Liste de courses à l'ingrédient précis avec prix Carrefour réels

## Stack

- **Framework** : Next.js (App Router)
- **Hébergement** : Vercel (gratuit)
- **Données** : fichiers JSON (pas de base de données)
- **Style** : Tailwind CSS

## Pages

### 1. Vue Semaine (`/`)
- 7 cartes, une par jour
- Chaque carte affiche : jour, icône matin, nom repas matin, icône soir, nom repas soir
- Bouton fixe en bas : "Ma liste de courses →"

### 2. Vue Jour (`/jour/[slug]`)
- Nom du jour en titre
- Section Matin : ingrédients + recette étape par étape
- Section Soir : ingrédients + recette étape par étape
- Navigation prev/next entre les jours

### 3. Vue Courses (`/courses`)
- Ingrédients regroupés par catégorie (viandes, frais, épicerie, légumes)
- Chaque ligne : case à cocher + nom produit + quantité + produit Carrefour exact + prix
- Total semaine visible en haut (courses + livraison estimée)

## Menu Semaine

### Matins (rapide, sans cuisson)
Rotation sur 4 petits-déjeuners :
1. Tartines + beurre + confiture + jus de fruit
2. Yaourt nature + granola + fruits rouges
3. Pain de mie + beurre de cacahuète + verre de lait
4. Flocons d'avoine + lait + miel (overnight oats préparés la veille)

### Soirs

| Jour | Plat |
|------|------|
| Lundi | Cuisses de poulet air fryer + riz |
| Mardi | Rigatoni crème lardons |
| Mercredi | Fish & chips air fryer (filets panés) |
| Jeudi | Nuggets maison air fryer + frites maison |
| Vendredi | Wrap poulet grillé + salade |
| Samedi | Riz sauté asiatique |
| Dimanche | Omelette garnie + toast |

## Format Recette (dyspraxie-friendly)

Chaque recette suit ce format strict :
- Titre du plat + temps estimé
- Liste des ingrédients nécessaires (avec quantités précises)
- Étapes numérotées, **une seule action par étape**
- Langage concret, sans ambiguïté ("verse", "pose", "attends")
- Cases à cocher par étape

Exemple :
```
Étape 1 — Préchauffe l'air fryer à 200°C. Appuie sur le bouton et règle la température. Attends 3 minutes.
Étape 2 — Sors les cuisses de poulet du frigo. Pose-les sur la planche à découper.
Étape 3 — Verse 1 cuillère à soupe d'huile dans un bol. Ajoute 1 pincée de sel et 1 pincée de poivre.
```

## Structure des Données (JSON)

```
/data
  meals.json        — toutes les recettes (ingrédients + étapes)
  week.json         — mapping jour → repas matin + soir
  ingredients.json  — prix Carrefour par ingrédient
```

## Contraintes Alimentaires

- Pas de banane

## UI / Accessibilité

- Police minimum 18px, line-height 1.7
- Couleurs : fond clair, texte foncé, fort contraste
- Navigation simple : toujours un bouton "retour" visible
- Pas de menus cachés, pas de hover obligatoire
- Mobile-first (utilisable sur téléphone en cuisine)

## Budget Cible

- Courses semaine : ~55€
- Livraison Carrefour : ~5€ (minimum commande 60€)
- **Total : ~60€/semaine → ~240€/mois**
