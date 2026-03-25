// components/DayCard.tsx
import Link from 'next/link'
import type { DayPlan } from '@/data/types'
import { getMealById } from '@/data/meals'

type Props = { day: DayPlan }

export default function DayCard({ day }: Props) {
  const morning = getMealById(day.morning)
  const evening = getMealById(day.evening)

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
