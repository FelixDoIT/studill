import Groq from 'groq-sdk'
import { Flashcard, QuizQuestion } from '@/types'

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

const extractJSON = (text: string): string => {
  const match = text.match(/\[[\s\S]*\]/)
  if (!match) throw new Error('No JSON array found in response')
  return match[0]
}

export const generateFlashcards = async (topic: string, count = 5): Promise<Omit<Flashcard, 'id' | 'user_id' | 'created_at'>[]> => {
  const completion = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [
      {
        role: 'user',
        content: `Generate ${count} flashcards about "${topic}".
Return ONLY a valid JSON array, no explanation, no markdown. Format:
[{"topic":"${topic}","question":"...","answer":"..."}]`,
      },
    ],
  })

  const text = completion.choices[0]?.message?.content ?? ''
  return JSON.parse(extractJSON(text)) as Omit<Flashcard, 'id' | 'user_id' | 'created_at'>[]
}

export const generateQuiz = async (topic: string, count = 5): Promise<QuizQuestion[]> => {
  const completion = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [
      {
        role: 'user',
        content: `Generate ${count} multiple choice quiz questions about "${topic}".
Return ONLY a valid JSON array, no explanation, no markdown. Format:
[{"question":"...","options":["A","B","C","D"],"correct_index":0}]`,
      },
    ],
  })

  const text = completion.choices[0]?.message?.content ?? ''
  return JSON.parse(extractJSON(text)) as QuizQuestion[]
}
