'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/common/Navbar'
import Spinner from '@/components/common/Spinner'
import { QuizSession, Flashcard, ApiResponse } from '@/types'

const HistoryPage = () => {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [quizSessions, setQuizSessions] = useState<QuizSession[]>([])
  const [flashcards, setFlashcards] = useState<Flashcard[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'quiz' | 'flashcards'>('quiz')

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
  }, [status, router])

  useEffect(() => {
    if (status !== 'authenticated') return

    const fetchHistory = async () => {
      const [quizRes, flashRes] = await Promise.all([
        fetch('/api/quiz'),
        fetch('/api/flashcards'),
      ])
      const quizJson = await quizRes.json() as ApiResponse<QuizSession[]>
      const flashJson = await flashRes.json() as ApiResponse<Flashcard[]>
      if (quizJson.data) setQuizSessions(quizJson.data)
      if (flashJson.data) setFlashcards(flashJson.data)
      setLoading(false)
    }

    fetchHistory()
  }, [status])

  if (status === 'loading' || !session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    )
  }

  const groupedFlashcards = flashcards.reduce<Record<string, Flashcard[]>>((acc, card) => {
    if (!acc[card.topic]) acc[card.topic] = []
    acc[card.topic].push(card)
    return acc
  }, {})

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">History</h1>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setTab('quiz')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              tab === 'quiz'
                ? 'bg-primary-600 text-white'
                : 'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
            }`}
          >
            Quiz Sessions
          </button>
          <button
            onClick={() => setTab('flashcards')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              tab === 'flashcards'
                ? 'bg-primary-600 text-white'
                : 'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
            }`}
          >
            Flashcards
          </button>
        </div>

        {loading ? (
          <div className="mt-10"><Spinner /></div>
        ) : tab === 'quiz' ? (
          quizSessions.length === 0 ? (
            <p className="text-center text-gray-400 text-sm mt-10">No quiz sessions yet.</p>
          ) : (
            <div className="flex flex-col gap-3">
              {quizSessions.map((s) => {
                const percent = Math.round((s.score / s.total) * 100)
                return (
                  <div
                    key={s.id}
                    className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-4 flex items-center justify-between"
                  >
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">{s.topic}</p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {new Date(s.created_at).toLocaleDateString('vi-VN', {
                          day: '2-digit', month: '2-digit', year: 'numeric',
                          hour: '2-digit', minute: '2-digit',
                        })}
                      </p>
                    </div>
                    <div className="text-right">
                      <span
                        className={`text-xl font-bold ${
                          percent >= 80 ? 'text-green-500' : percent >= 50 ? 'text-yellow-500' : 'text-red-500'
                        }`}
                      >
                        {percent}%
                      </span>
                      <p className="text-xs text-gray-400">{s.score}/{s.total} correct</p>
                    </div>
                  </div>
                )
              })}
            </div>
          )
        ) : (
          Object.keys(groupedFlashcards).length === 0 ? (
            <p className="text-center text-gray-400 text-sm mt-10">No flashcards yet.</p>
          ) : (
            <div className="flex flex-col gap-3">
              {Object.entries(groupedFlashcards).map(([topic, cards]) => (
                <div
                  key={topic}
                  className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-4 flex items-center justify-between"
                >
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">{topic}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {new Date(cards[0].created_at).toLocaleDateString('vi-VN', {
                        day: '2-digit', month: '2-digit', year: 'numeric',
                      })}
                    </p>
                  </div>
                  <span className="text-sm font-medium text-primary-600 bg-primary-50 dark:bg-primary-900/20 px-3 py-1 rounded-full">
                    {cards.length} cards
                  </span>
                </div>
              ))}
            </div>
          )
        )}
      </main>
    </div>
  )
}

export default HistoryPage
