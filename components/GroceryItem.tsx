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
        <p className="text-sm text-stone-500">{ingredient.carrefourProduct} — {ingredient.quantity}</p>
        {line.totalAmount.length > 1 && (
          <p className="text-xs text-stone-400">Utilisé : {line.totalAmount.join(', ')}</p>
        )}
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
