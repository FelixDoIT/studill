export interface User {
  id: number
  name: string
  email: string
  created_at: string
}

export interface Flashcard {
  id: number
  user_id: number
  topic: string
  question: string
  answer: string
  created_at: string
}

export interface QuizQuestion {
  question: string
  options: [string, string, string, string]
  correct_index: number
}

export interface QuizSession {
  id: number
  user_id: number
  topic: string
  score: number
  total: number
  created_at: string
}

export interface ApiResponse<T> {
  data?: T
  error?: string
}
