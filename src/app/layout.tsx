import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Providers from '@/components/common/Providers'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Studill – AI Learning Platform',
  description: 'Generate flashcards and quizzes with AI',
  icons: {
    icon: '/logo-studill.png',
    apple: '/logo-studill.png',
  },
}

const RootLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <html lang="en" suppressHydrationWarning>
        <body className={`${inter.className} bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 min-h-screen`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}

export default RootLayout
