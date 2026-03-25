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
