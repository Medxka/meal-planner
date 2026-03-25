// app/layout.tsx
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Meal Planner Étudiant',
  description: 'Ton planning de repas de la semaine avec ta liste de courses Carrefour',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className={`${inter.className} min-h-screen`}>
        <header className="bg-white border-b border-stone-200 px-6 py-4 sticky top-0 z-10">
          <div className="max-w-2xl mx-auto flex items-center justify-between">
            <h1 className="text-xl font-bold text-stone-900">🍽️ Meal Planner</h1>
            <a
              href="/courses"
              className="bg-emerald-600 text-white px-4 py-2 rounded-lg font-medium text-base hover:bg-emerald-700 transition-colors"
            >
              🛒 Mes courses
            </a>
          </div>
        </header>
        <main className="max-w-2xl mx-auto px-4 py-8">
          {children}
        </main>
      </body>
    </html>
  )
}
