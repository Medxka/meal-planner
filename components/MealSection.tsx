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
        <p className="font-semibold text-stone-800 mb-3">Ce qu&apos;il te faut :</p>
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
