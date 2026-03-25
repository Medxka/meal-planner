// data/week.ts
import type { DayPlan } from './types'

export const week: DayPlan[] = [
  { slug: 'lundi',    label: 'Lundi',    morning: 'tartines-beurre-confiture', evening: 'poulet-riz' },
  { slug: 'mardi',    label: 'Mardi',    morning: 'yaourt-granola',            evening: 'rigatoni-creme-lardons' },
  { slug: 'mercredi', label: 'Mercredi', morning: 'pain-beurre-cacahuete',     evening: 'fish-chips' },
  { slug: 'jeudi',    label: 'Jeudi',    morning: 'overnight-oats',            evening: 'nuggets-frites' },
  { slug: 'vendredi', label: 'Vendredi', morning: 'tartines-beurre-confiture', evening: 'wrap-poulet' },
  { slug: 'samedi',   label: 'Samedi',   morning: 'yaourt-granola',            evening: 'riz-saute-asiatique' },
  { slug: 'dimanche', label: 'Dimanche', morning: 'pain-beurre-cacahuete',     evening: 'omelette-toast' },
]
