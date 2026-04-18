import Link from 'next/link'
import Image from 'next/image'

const HomePage = () => {
  return (
    <main className="flex flex-col items-center justify-center min-h-screen px-4 text-center">
      <Image src="/logo-studill.png" alt="Studill" width={100} height={100} className="rounded-2xl mb-6 shadow-md" />
      <h1 className="text-5xl font-bold text-primary-600 mb-4">Studill</h1>
      <p className="text-xl text-gray-600 dark:text-gray-400 mb-8 max-w-md">
        AI-powered flashcards and quizzes to supercharge your learning.
      </p>
      <div className="flex gap-4">
        <Link
          href="/login"
          className="px-6 py-3 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors"
        >
          Login
        </Link>
        <Link
          href="/register"
          className="px-6 py-3 border border-primary-600 text-primary-600 rounded-lg font-medium hover:bg-primary-50 transition-colors"
        >
          Register
        </Link>
      </div>
    </main>
  )
}

export default HomePage
