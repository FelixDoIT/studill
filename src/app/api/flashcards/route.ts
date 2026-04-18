import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { z } from 'zod'
import pool from '@/lib/db'
import { generateFlashcards } from '@/lib/groq'
import { authOptions } from '@/lib/auth'
import { Flashcard, ApiResponse } from '@/types'
import { RowDataPacket } from 'mysql2'

interface FlashcardRow extends RowDataPacket, Flashcard {}

const generateSchema = z.object({
  topic: z.string().min(1).max(200),
  count: z.number().int().min(1).max(20).optional(),
})

export const GET = async (): Promise<NextResponse<ApiResponse<Flashcard[]>>> => {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const userId = (session.user as { id: string }).id

  const [rows] = await pool.query<FlashcardRow[]>(
    'SELECT * FROM flashcards WHERE user_id = ? ORDER BY created_at DESC',
    [userId]
  )

  return NextResponse.json({ data: rows })
}

export const POST = async (req: NextRequest): Promise<NextResponse<ApiResponse<Flashcard[]>>> => {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const userId = (session.user as { id: string }).id

  try {
    const body = await req.json() as unknown
    const parsed = generateSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid input' }, { status: 400 })
    }

    const { topic, count } = parsed.data
    const cards = await generateFlashcards(topic, count)

    const insertPromises = cards.map((card) =>
      pool.query(
        'INSERT INTO flashcards (user_id, topic, question, answer) VALUES (?, ?, ?, ?)',
        [userId, card.topic, card.question, card.answer]
      )
    )
    await Promise.all(insertPromises)

    const [rows] = await pool.query<FlashcardRow[]>(
      'SELECT * FROM flashcards WHERE user_id = ? ORDER BY created_at DESC LIMIT ?',
      [userId, count ?? 5]
    )

    return NextResponse.json({ data: rows }, { status: 201 })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    console.error('[flashcards]', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
