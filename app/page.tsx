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
