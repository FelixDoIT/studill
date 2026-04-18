'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/common/Navbar'
import FlashcardGenerator from '@/components/flashcard/FlashcardGenerator'
import FlashcardViewer from '@/components/flashcard/FlashcardViewer'
import Spinner from '@/components/common/Spinner'
import { Flashcard, ApiResponse } from '@/types'

const FlashcardsPage = () => {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [cards, setCards] = useState<Flashcard[]>([])
  const [loadingCards, setLoadingCards] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

  useEffect(() => {
    if (status !== 'authenticated') return

    const fetchCards = async () => {
      const res = await fetch('/api/flashcards')
      const json = await res.json() as ApiResponse<Flashcard[]>
      if (json.data) setCards(json.data)
      setLoadingCards(false)
    }

    fetchCards()
  }, [status])

  const handleGenerated = (newCards: Flashcard[]) => {
    setCards((prev) => [...newCards, ...prev])
  }

  if (status === 'loading' || !session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">Flashcards</h1>
        <FlashcardGenerator onGenerated={handleGenerated} />
        {loadingCards ? (
          <div className="mt-10">
            <Spinner />
          </div>
        ) : (
          <FlashcardViewer cards={cards} />
        )}
      </main>
    </div>
  )
}

export default FlashcardsPage
