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
