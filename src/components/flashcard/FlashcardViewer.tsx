'use client'

import { useState } from 'react'
import { Flashcard } from '@/types'

interface FlashcardViewerProps {
  cards: Flashcard[]
}

const FlashcardViewer = ({ cards }: FlashcardViewerProps) => {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)

  if (cards.length === 0) {
    return (
      <p className="text-center text-gray-400 text-sm mt-8">
        No flashcards yet. Generate some above!
      </p>
    )
  }

  const card = cards[currentIndex]

  const goNext = () => {
    setFlipped(false)
    setCurrentIndex((prev) => (prev + 1) % cards.length)
  }

  const goPrev = () => {
    setFlipped(false)
    setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length)
  }

  return (
    <div className="flex flex-col items-center gap-6 mt-6">
      <p className="text-sm text-gray-500">
        Card {currentIndex + 1} / {cards.length} &mdash;{' '}
        <span className="font-medium text-primary-600">{card.topic}</span>
      </p>

      {/* Flip card */}
      <div
        className="card-scene w-full max-w-lg h-56 cursor-pointer"
        onClick={() => setFlipped((prev) => !prev)}
      >
        <div className={`card-inner relative w-full h-full${flipped ? ' flipped' : ''}`}>
          {/* Front */}
          <div className="card-face absolute inset-0 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-sm flex flex-col items-center justify-center p-6 text-center">
            <span className="text-xs text-gray-400 uppercase tracking-wide mb-3">Question</span>
            <p className="text-gray-900 dark:text-white font-medium text-lg">{card.question}</p>
            <p className="text-xs text-gray-400 mt-4">Click to reveal answer</p>
          </div>

          {/* Back */}
          <div className="card-face card-back absolute inset-0 bg-primary-600 rounded-2xl shadow-sm flex flex-col items-center justify-center p-6 text-center">
            <span className="text-xs text-primary-200 uppercase tracking-wide mb-3">Answer</span>
            <p className="text-white font-medium text-lg">{card.answer}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex gap-4">
        <button
          onClick={goPrev}
          className="px-5 py-2 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
        >
          ← Prev
        </button>
        <button
          onClick={goNext}
          className="px-5 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors"
        >
          Next →
        </button>
      </div>
    </div>
  )
}

export default FlashcardViewer
