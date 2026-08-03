"use client"

import React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { LunarGravityCard } from "@/components/inspection/LunarGravityCard"
import { RetrievedDoc } from "@/lib/types"
import { Layers, FileText, Bookmark } from "lucide-react"

interface RetrievedDocsPanelProps {
  docs: RetrievedDoc[]
  highlightedDocId?: string | null
}

export function RetrievedDocsPanel({ docs, highlightedDocId }: RetrievedDocsPanelProps) {
  if (!docs || docs.length === 0) {
    return (
      <div className="glass-panel rounded-2xl p-6 text-center space-y-3 shadow-xl">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-black/10 dark:border-white/10 bg-white/40 dark:bg-graphite-900/60 mx-auto shadow-md">
          <Layers className="h-6 w-6 text-graphite-400" />
        </div>
        <p className="text-xs font-semibold text-graphite-800 dark:text-graphite-200">
          No Chunks Retrieved Yet
        </p>
        <p className="text-[11px] text-graphite-500 dark:text-graphite-400 max-w-xs mx-auto leading-relaxed">
          Submit a factual prompt or document query to trigger vector search and inspect top-k retrieved chunks.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-graphite-900 dark:text-white" />
          <h3 className="text-xs font-semibold text-graphite-900 dark:text-white">
            Retrieved Context (k={docs.length})
          </h3>
        </div>
        <span className="rounded-full bg-black/5 dark:bg-white/10 px-2 py-0.5 text-[10px] text-graphite-600 dark:text-graphite-300 border border-black/10 dark:border-white/10 font-mono">
          Chroma Top-K
        </span>
      </div>

      <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
        <AnimatePresence>
          {docs.map((doc, idx) => {
            const isHighlighted = highlightedDocId === doc.id || highlightedDocId === doc.source

            return (
              <motion.div
                key={doc.id || idx}
                id={`doc-chunk-${doc.id || doc.source}`}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3, delay: idx * 0.1 }}
              >
                <LunarGravityCard
                  className={`transition-all duration-500 ${
                    isHighlighted
                      ? "border-black dark:border-white ring-2 ring-black/30 dark:ring-white/40 shadow-[0_0_30px_rgba(0,0,0,0.15)] dark:shadow-[0_0_30px_rgba(255,255,255,0.25)] bg-white dark:bg-graphite-900"
                      : ""
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between border-b border-black/5 dark:border-white/10 pb-2">
                      <span className="flex items-center gap-1.5 text-[11px] font-semibold text-graphite-900 dark:text-white">
                        <FileText className="h-3.5 w-3.5 text-graphite-500 dark:text-graphite-400" />
                        {doc.source}
                      </span>

                      <div className="flex items-center gap-2">
                        <span className="flex items-center gap-1 text-[10px] font-mono text-graphite-500 dark:text-graphite-400 bg-black/5 dark:bg-white/5 px-2 py-0.5 rounded-full border border-black/5 dark:border-white/10">
                          <Bookmark className="h-2.5 w-2.5" />
                          Page {doc.pageNumber || Math.floor(idx * 2) + 1}
                        </span>

                        {doc.score && (
                          <span className="text-[10px] text-emerald-600 dark:text-emerald-300 font-mono font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                            {(doc.score * 100).toFixed(1)}% match
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="text-[11px] text-graphite-800 dark:text-graphite-200 leading-relaxed font-mono bg-black/5 dark:bg-black/40 p-3 rounded-xl border border-black/5 dark:border-white/5">
                      "{doc.snippet}"
                    </p>
                  </div>
                </LunarGravityCard>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </div>
  )
}
