import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Agentic RAG — AI Knowledge Assistant",
  description: "Next-generation single-agent Retrieval-Augmented Generation platform powered by Gemini & ChromaDB",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} min-h-screen bg-slate-950 text-slate-100 overflow-x-hidden`}>
        {children}
      </body>
    </html>
  )
}
