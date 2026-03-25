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
        💡 Les produits marqués &quot;dure plusieurs sem.&quot; ne sont pas à racheter chaque semaine.
      </p>
    </div>
  )
}
