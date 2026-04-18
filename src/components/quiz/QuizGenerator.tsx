'use client'

import { useState, FormEvent } from 'react'
import { QuizQuestion, ApiResponse } from '@/types'
import Spinner from '@/components/common/Spinner'

interface QuizGeneratorProps {
  onGenerated: (questions: QuizQuestion[], topic: string) => void
}

const QuizGenerator = ({ onGenerated }: QuizGeneratorProps) => {
  const [topic, setTopic] = useState('')
  const [count, setCount] = useState(5)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const res = await fetch('/api/quiz', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic, count }),
    })

    const json = await res.json() as ApiResponse<QuizQuestion[]>
    setLoading(false)

    if (!res.ok || !json.data) {
      setError(json.error ?? 'Failed to generate quiz')
      return
    }

    onGenerated(json.data, topic)
    setTopic('')
  }

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Generate Quiz</h2>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label htmlFor="topic" className="block text-sm font-medium text-gray-700 mb-1">
            Topic
          </label>
          <input
            id="topic"
            type="text"
            required
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
            placeholder="e.g. Data Structures, CSS Flexbox"
          />
        </div>

        <div>
          <label htmlFor="count" className="block text-sm font-medium text-gray-700 mb-1">
            Number of questions ({count})
          </label>
          <input
            id="count"
            type="range"
            min={1}
            max={20}
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            className="w-full accent-primary-600"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors disabled:opacity-60 flex justify-center"
        >
          {loading ? <Spinner size="sm" /> : 'Generate Quiz'}
        </button>
      </form>
    </div>
  )
}

export default QuizGenerator
