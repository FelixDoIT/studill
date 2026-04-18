import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { z } from 'zod'
import pool from '@/lib/db'
import { generateQuiz } from '@/lib/groq'
import { authOptions } from '@/lib/auth'
import { QuizQuestion, QuizSession, ApiResponse } from '@/types'
import { RowDataPacket } from 'mysql2'

interface QuizSessionRow extends RowDataPacket, QuizSession {}

const generateSchema = z.object({
  topic: z.string().min(1).max(200),
  count: z.number().int().min(1).max(20).optional(),
})

const submitSchema = z.object({
  topic: z.string().min(1).max(200),
  score: z.number().int().min(0),
  total: z.number().int().min(1),
})

export const GET = async (): Promise<NextResponse<ApiResponse<QuizSession[]>>> => {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const userId = (session.user as { id: string }).id

  const [rows] = await pool.query<QuizSessionRow[]>(
    'SELECT * FROM quiz_sessions WHERE user_id = ? ORDER BY created_at DESC',
    [userId]
  )

  return NextResponse.json({ data: rows })
}

export const POST = async (req: NextRequest): Promise<NextResponse<ApiResponse<QuizQuestion[]>>> => {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await req.json() as unknown
    const parsed = generateSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid input' }, { status: 400 })
    }

    const { topic, count } = parsed.data
    const questions = await generateQuiz(topic, count)

    return NextResponse.json({ data: questions }, { status: 201 })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    console.error('[quiz]', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export const PUT = async (req: NextRequest): Promise<NextResponse<ApiResponse<{ message: string }>>> => {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const userId = (session.user as { id: string }).id

  try {
    const body = await req.json() as unknown
    const parsed = submitSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid input' }, { status: 400 })
    }

    const { topic, score, total } = parsed.data

    await pool.query(
      'INSERT INTO quiz_sessions (user_id, topic, score, total) VALUES (?, ?, ?, ?)',
      [userId, topic, score, total]
    )

    return NextResponse.json({ data: { message: 'Quiz result saved' } })
  } catch {
    return NextResponse.json({ error: 'Failed to save quiz result' }, { status: 500 })
  }
}
