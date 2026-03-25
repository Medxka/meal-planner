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
