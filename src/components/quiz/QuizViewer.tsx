'use client'

import { useState } from 'react'
import { QuizQuestion, ApiResponse } from '@/types'
import Spinner from '@/components/common/Spinner'

interface QuizViewerProps {
  questions: QuizQuestion[]
  topic: string
  onReset: () => void
}

const LABELS = ['A', 'B', 'C', 'D']

const QuizViewer = ({ questions, topic, onReset }: QuizViewerProps) => {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const [answers, setAnswers] = useState<number[]>([])
  const [finished, setFinished] = useState(false)
  const [saving, setSaving] = useState(false)

  if (questions.length === 0) return null

  const question = questions[currentIndex]
  const isLast = currentIndex === questions.length - 1

  const handleSelect = (idx: number) => {
    if (selectedIndex !== null) return
    setSelectedIndex(idx)
  }

  const handleNext = async () => {
    const updatedAnswers = [...answers, selectedIndex ?? -1]
    setAnswers(updatedAnswers)

    if (isLast) {
      const score = updatedAnswers.filter(
        (ans, i) => ans === questions[i].correct_index
      ).length

      setSaving(true)
      await fetch('/api/quiz', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, score, total: questions.length }),
      }) as Response & { json: () => Promise<ApiResponse<{ message: string }>> }
      setSaving(false)
      setFinished(true)
      return
    }

    setSelectedIndex(null)
    setCurrentIndex((prev) => prev + 1)
  }

  const getOptionClass = (idx: number) => {
    const base = 'w-full text-left px-4 py-3 rounded-xl border text-sm font-medium transition-colors'
    if (selectedIndex === null) {
      return `${base} border-gray-200 hover:border-primary-400 hover:bg-primary-50`
    }
    if (idx === question.correct_index) {
      return `${base} border-green-400 bg-green-50 text-green-700`
    }
    if (idx === selectedIndex && idx !== question.correct_index) {
      return `${base} border-red-400 bg-red-50 text-red-700`
    }
    return `${base} border-gray-200 text-gray-400`
  }

  if (finished) {
    const score = answers.filter((ans, i) => ans === questions[i].correct_index).length
    const percent = Math.round((score / questions.length) * 100)

    return (
      <div className="mt-8 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-8 text-center shadow-sm">
        <div className="text-5xl font-bold text-primary-600 mb-2">{percent}%</div>
        <p className="text-gray-600 dark:text-gray-400 mb-1">
          {score} / {questions.length} correct
        </p>
        <p className="text-sm text-gray-400 dark:text-gray-500 mb-6">Topic: {topic}</p>

        <div className="flex flex-col gap-2 mb-8 text-left">
          {questions.map((q, i) => (
            <div
              key={i}
              className={`flex items-start gap-2 text-sm p-3 rounded-lg ${
                answers[i] === q.correct_index ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
              }`}
            >
              <span className="font-bold shrink-0">{answers[i] === q.correct_index ? '✓' : '✗'}</span>
              <span>{q.question}</span>
            </div>
          ))}
        </div>

        <button
          onClick={onReset}
          className="px-6 py-2.5 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors"
        >
          New Quiz
        </button>
      </div>
    )
  }

  return (
    <div className="mt-8 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 shadow-sm">
      <div className="flex justify-between items-center mb-4">
        <span className="text-xs text-gray-400 uppercase tracking-wide">
          Question {currentIndex + 1} / {questions.length}
        </span>
        <span className="text-xs font-medium text-primary-600">{topic}</span>
      </div>

      <p className="text-gray-900 dark:text-white font-semibold text-base mb-6">{question.question}</p>

      <div className="flex flex-col gap-3 mb-6">
        {question.options.map((option, idx) => (
          <button
            key={idx}
            onClick={() => handleSelect(idx)}
            className={getOptionClass(idx)}
          >
            <span className="font-bold mr-2 text-gray-400">{LABELS[idx]}.</span>
            {option}
          </button>
        ))}
      </div>

      <button
        onClick={handleNext}
        disabled={selectedIndex === null || saving}
        className="w-full py-2.5 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors disabled:opacity-40 flex justify-center"
      >
        {saving ? <Spinner size="sm" /> : isLast ? 'Finish' : 'Next →'}
      </button>
    </div>
  )
}

export default QuizViewer
