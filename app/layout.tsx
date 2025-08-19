import React from 'react';
import './globals.css'
import type { Metadata } from 'next'
import Navbar from './components/Navbar'
import { LanguageProvider } from './contexts/LanguageContext'

export const metadata: Metadata = {
  title: 'E-commerce Website',
  description: 'E-commerce website built with Next.js and Tailwind CSS',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <LanguageProvider>
          <Navbar />
          <main>{children}</main>
        </LanguageProvider>
      </body>
    </html>
  )
} 