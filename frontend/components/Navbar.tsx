"use client"

import React, { useEffect } from "react"
import { useAppStore } from "@/lib/store"
import { Bot, Database, Sparkles, Github, AlertTriangle, Menu, Sun, Moon } from "lucide-react"

interface NavbarProps {
  isStoreReady?: boolean
  chunksCount?: number
  isOffline?: boolean
}

export default function Navbar({ isStoreReady = false, chunksCount = 0, isOffline = false }: NavbarProps) {
  const { toggleCommandPalette, theme, toggleTheme, setTheme, toggleMobileSidebar } = useAppStore()

  // Sync saved theme preference on initial mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("agentic_rag_theme") as "dark" | "light" | null
      if (saved === "dark" || saved === "light") {
        setTheme(saved)
      } else {
        setTheme("light") // Default to Light Mode on first-time visit
      }
    }
  }, [setTheme])

  // Apply dark class to <html> element
  useEffect(() => {
    const root = document.documentElement
    if (theme === "dark") {
      root.classList.add("dark")
    } else {
      root.classList.remove("dark")
    }
  }, [theme])

  return (
    <header className="fixed top-2 lg:top-4 left-2 lg:left-4 right-2 lg:right-4 z-40 mx-auto max-w-7xl">
      <div className="glass-panel flex h-14 items-center justify-between rounded-2xl px-3 lg:px-6">
        {/* Brand & Mobile Sidebar Toggle */}
        <div className="flex items-center gap-2 lg:gap-3">
          <button
            type="button"
            onClick={toggleMobileSidebar}
            className="lg:hidden flex h-9 w-9 items-center justify-center rounded-xl border border-black/10 dark:border-white/10 bg-white/60 dark:bg-graphite-900/60 text-graphite-700 dark:text-graphite-300 hover:text-graphite-950 dark:hover:text-white transition-all shadow-sm"
            title="Open Knowledge Base menu"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-graphite-900 dark:bg-white text-white dark:text-graphite-950 font-bold shadow-md">
            <Bot className="h-4 w-4" />
          </div>
          <span className="text-xs sm:text-sm lg:text-sm font-bold tracking-tight text-graphite-900 dark:text-white">
            Agentic <span className="text-gradient">RAG</span>
          </span>
        </div>

        {/* Status Indicators */}
        <div className="flex items-center gap-2 lg:gap-4">
          {isOffline ? (
            <div className="flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 lg:px-3.5 py-1 text-[11px] lg:text-xs text-amber-600 dark:text-amber-300">
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>Offline</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 lg:gap-2.5 rounded-full border border-black/10 dark:border-white/10 bg-white/40 dark:bg-graphite-900/60 px-2.5 lg:px-3.5 py-1 lg:py-1.5 text-[11px] lg:text-xs font-medium backdrop-blur-md">
              <Database className="h-3.5 w-3.5 text-graphite-700 dark:text-zinc-300" />
              <span className="text-graphite-500 dark:text-graphite-400 hidden md:inline">Vector Store:</span>
              <div className="flex items-center gap-1.5">
                <span
                  className={`h-2 w-2 rounded-full ${
                    isStoreReady
                      ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)] animate-pulse"
                      : "bg-graphite-400"
                  }`}
                />
                <span className={isStoreReady ? "text-emerald-600 dark:text-emerald-400 font-semibold" : "text-graphite-500 dark:text-graphite-400"}>
                  {isStoreReady ? `${chunksCount} Chunks` : "Empty"}
                </span>
              </div>
            </div>
          )}

          <div className="hidden xl:flex items-center gap-1.5 rounded-full border border-black/10 dark:border-white/10 bg-white/50 dark:bg-white/5 px-3 py-1 text-xs text-graphite-700 dark:text-zinc-300 font-mono">
            <Sparkles className="h-3.5 w-3.5 text-graphite-500 dark:text-zinc-300" />
            <span>Gemini Flash</span>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-black/10 dark:border-white/10 bg-white/60 dark:bg-graphite-900/60 text-graphite-700 dark:text-graphite-300 hover:text-graphite-950 dark:hover:text-white transition-all shadow-sm"
            title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="hidden sm:flex h-9 w-9 items-center justify-center rounded-xl border border-black/10 dark:border-white/10 bg-white/60 dark:bg-graphite-900/60 text-graphite-600 dark:text-graphite-400 transition-all hover:bg-black/5 dark:hover:bg-graphite-800 hover:text-graphite-950 dark:hover:text-white"
            title="GitHub Repository"
          >
            <Github className="h-4 w-4" />
          </a>
        </div>
      </div>
    </header>
  )
}
