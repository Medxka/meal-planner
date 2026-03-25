// components/RecipeStep.tsx
'use client'
import { useState } from 'react'

type Props = {
  number: number
  text: string
}

export default function RecipeStep({ number, text }: Props) {
  const [done, setDone] = useState(false)

  return (
    <button
      onClick={() => setDone(!done)}
      className={`w-full text-left flex items-start gap-4 p-4 rounded-xl border-2 transition-all ${
        done
          ? 'border-emerald-300 bg-emerald-50 opacity-60'
          : 'border-stone-200 bg-white hover:border-stone-300'
      }`}
    >
      <span
        className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
          done ? 'bg-emerald-500 text-white' : 'bg-stone-100 text-stone-600'
        }`}
      >
        {done ? '✓' : number}
      </span>
      <p className={`text-stone-800 leading-relaxed ${done ? 'line-through' : ''}`}>
        {text}
      </p>
    </button>
  )
}
