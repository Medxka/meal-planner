// app/jour/[slug]/page.tsx
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { week } from '@/data/week'
import { getMealById } from '@/data/meals'
import MealSection from '@/components/MealSection'

type Props = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return week.map(day => ({ slug: day.slug }))
}

export default async function JourPage({ params }: Props) {
  const { slug } = await params
  const day = week.find(d => d.slug === slug)
  if (!day) notFound()

  const morning = getMealById(day.morning)
  const evening = getMealById(day.evening)

  const currentIndex = week.findIndex(d => d.slug === slug)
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
