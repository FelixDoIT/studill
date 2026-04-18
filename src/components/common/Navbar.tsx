'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useSession, signOut } from 'next-auth/react'
import ThemeToggle from '@/components/common/ThemeToggle'

const Navbar = () => {
  const { data: session } = useSession()

  return (
    <nav className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-6 py-4 flex items-center justify-between">
      <Link href="/" className="flex items-center gap-2">
        <Image src="/logo-studill.png" alt="Studill" width={36} height={36} className="rounded-lg" />
        <span className="text-xl font-bold text-primary-600">Studill</span>
      </Link>

      <div className="flex items-center gap-4">
        {session ? (
          <>
            <Link href="/flashcards" className="text-gray-600 dark:text-gray-300 hover:text-primary-600 font-medium transition-colors">
              Flashcards
            </Link>
            <Link href="/quiz" className="text-gray-600 dark:text-gray-300 hover:text-primary-600 font-medium transition-colors">
              Quiz
            </Link>
            <Link href="/history" className="text-gray-600 dark:text-gray-300 hover:text-primary-600 font-medium transition-colors">
              History
            </Link>
            <span className="text-sm text-gray-400 dark:text-gray-500">{session.user?.name}</span>
            <ThemeToggle />
            <button
              onClick={() => signOut({ callbackUrl: '/' })}
              className="px-4 py-2 text-sm bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg transition-colors"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <ThemeToggle />
            <Link href="/login" className="text-gray-600 dark:text-gray-300 hover:text-primary-600 font-medium">
              Login
            </Link>
            <Link href="/register" className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors">
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  )
}

export default Navbar
