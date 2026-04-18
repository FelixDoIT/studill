import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import pool from '@/lib/db'
import { RowDataPacket } from 'mysql2'
import { ApiResponse } from '@/types'

const registerSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(6),
})

interface ExistingUser extends RowDataPacket {
  id: number
}

export const POST = async (req: NextRequest): Promise<NextResponse<ApiResponse<{ message: string }>>> => {
  try {
    const body = await req.json() as unknown
    const parsed = registerSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid input' }, { status: 400 })
    }

    const { name, email, password } = parsed.data

    const [existing] = await pool.query<ExistingUser[]>(
      'SELECT id FROM users WHERE email = ?',
      [email]
    )

    if (existing.length > 0) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 409 })
    }

    const hashed = await bcrypt.hash(password, 12)

    await pool.query(
      'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
      [name, email, hashed]
    )

    return NextResponse.json({ data: { message: 'Account created successfully' } }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
