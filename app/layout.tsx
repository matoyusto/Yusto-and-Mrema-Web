import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { LanguageProvider } from '@/lib/i18n/language-context'
import { Navbar } from '@/components/ui/navbar'
import { Toaster } from '@/components/ui/sonner'
import './globals.css'

const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'Fire Emergency System - Dar es Salaam',
  description: 'Web GIS-Based System for Fire Emergency Reporting and Management in Dar es Salaam. Mfumo wa Kudhibiti Dharura za Moto.',
  generator: 'v0.app',
  keywords: ['fire', 'emergency', 'zimamoto', 'dar es salaam', 'tanzania', 'GIS', 'fire hydrant'],
  authors: [{ name: 'Fire Emergency System' }],
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  themeColor: '#DC2626',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="sw">
      <body className={`${inter.variable} font-sans antialiased`}>
        <LanguageProvider>
          <Navbar />
          <main className="min-h-[calc(100vh-4rem)]">
            {children}
          </main>
          <Toaster />
        </LanguageProvider>
        <Analytics />
      </body>
    </html>
  )
}
