'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/common/Navbar'
import QuizGenerator from '@/components/quiz/QuizGenerator'
import QuizViewer from '@/components/quiz/QuizViewer'
import Spinner from '@/components/common/Spinner'
import { QuizQuestion } from '@/types'

const QuizPage = () => {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [topic, setTopic] = useState('')
  const [quizKey, setQuizKey] = useState(0)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

  const handleGenerated = (qs: QuizQuestion[], t: string) => {
    setQuestions(qs)
    setTopic(t)
    setQuizKey((prev) => prev + 1)
  }

  const handleReset = () => {
    setQuestions([])
    setTopic('')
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
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">Quiz</h1>

        {questions.length === 0 ? (
          <QuizGenerator onGenerated={handleGenerated} />
        ) : (
          <QuizViewer
            key={quizKey}
            questions={questions}
            topic={topic}
            onReset={handleReset}
          />
        )}
      </main>
    </div>
  )
}

export default QuizPage
