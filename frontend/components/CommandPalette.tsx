"use client"

import React, { useEffect } from "react"
import { useAppStore } from "@/lib/store"
import { motion, AnimatePresence } from "framer-motion"
import { Search, FileText, Trash2, RotateCcw, X } from "lucide-react"

export default function CommandPalette() {
  const { commandPaletteOpen, setCommandPaletteOpen } = useAppStore()

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault()
        setCommandPaletteOpen(!commandPaletteOpen)
      }
      if (e.key === "Escape" && commandPaletteOpen) {
        setCommandPaletteOpen(false)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [commandPaletteOpen, setCommandPaletteOpen])

  if (!commandPaletteOpen) return null

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4 bg-black/70 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="glass-panel w-full max-w-lg rounded-2xl p-4 shadow-2xl space-y-4"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2.5 flex-1">
              <Search className="h-4 w-4 text-graphite-400" />
              <input
                type="text"
                autoFocus
                placeholder="Type a command or search..."
                className="w-full bg-transparent text-xs text-white placeholder-graphite-500 focus:outline-none"
              />
            </div>
            <button
              onClick={() => setCommandPaletteOpen(false)}
              className="text-graphite-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-1 text-xs text-graphite-300">
            <p className="text-[10px] font-semibold text-graphite-500 uppercase tracking-wider px-2">
              Quick Actions
            </p>
            <button
              onClick={() => setCommandPaletteOpen(false)}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-white/10 hover:text-white transition-all text-left"
            >
              <FileText className="h-4 w-4 text-graphite-400" />
              <span>Search Document Chunks</span>
            </button>
            <button
              onClick={() => setCommandPaletteOpen(false)}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-white/10 hover:text-white transition-all text-left"
            >
              <RotateCcw className="h-4 w-4 text-graphite-400" />
              <span>Reset Chat Thread</span>
            </button>
            <button
              onClick={() => setCommandPaletteOpen(false)}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-rose-500/20 hover:text-rose-300 transition-all text-left text-rose-400"
            >
              <Trash2 className="h-4 w-4" />
              <span>Clear Knowledge Base</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
