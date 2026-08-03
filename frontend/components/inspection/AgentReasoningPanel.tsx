"use client"

import React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { LunarGravityCard } from "@/components/inspection/LunarGravityCard"
import { AgentReasoning } from "@/lib/types"
import { BrainCircuit, CheckCircle2, MessageSquare, Search, Filter, Cpu, Check } from "lucide-react"

interface AgentReasoningPanelProps {
  reasoning?: AgentReasoning
}

export function AgentReasoningPanel({ reasoning }: AgentReasoningPanelProps) {
  if (!reasoning) {
    return (
      <div className="glass-panel rounded-2xl p-6 text-center space-y-3 shadow-xl">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-black/10 dark:border-white/10 bg-white/40 dark:bg-graphite-900/60 mx-auto shadow-md">
          <BrainCircuit className="h-6 w-6 text-graphite-400" />
        </div>
        <p className="text-xs font-semibold text-graphite-800 dark:text-graphite-200">
          No Reasoning Available
        </p>
        <p className="text-[11px] text-graphite-500 dark:text-graphite-400 max-w-xs mx-auto leading-relaxed">
          Submit a query to observe the step-by-step single-agent decision timeline and heuristic scoring metrics.
        </p>
      </div>
    )
  }

  const timelineSteps = [
    { key: "query", label: "User Query Received", icon: MessageSquare, detail: "Input prompt captured" },
    { key: "analysis", label: "Query Analysis", icon: BrainCircuit, detail: reasoning.retrieved ? "Retrieval signal detected" : "Direct response route" },
    { key: "retrieval", label: "Document Retrieval", icon: Search, detail: `${reasoning.numDocs} top-k chunks fetched` },
    { key: "ranking", label: "Chunk Ranking", icon: Filter, detail: "Cosine similarity scoring applied" },
    { key: "generation", label: "Response Generation", icon: Cpu, detail: "Gemini model prompt constructed" },
  ]

  return (
    <LunarGravityCard className="space-y-4">
      <div className="flex items-center justify-between border-b border-black/10 dark:border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <BrainCircuit className="h-4 w-4 text-graphite-900 dark:text-white" />
          <h3 className="text-xs font-semibold text-graphite-900 dark:text-white">
            Agent Reasoning Timeline
          </h3>
        </div>
        <span className="rounded-full bg-black/5 dark:bg-white/10 px-2 py-0.5 text-[10px] text-graphite-600 dark:text-graphite-300 border border-black/10 dark:border-white/10 font-mono">
          Agent Heuristics
        </span>
      </div>

      {/* Reasoning Timeline Steps */}
      <div className="relative space-y-3 pl-4 border-l-2 border-black/10 dark:border-white/10">
        <AnimatePresence>
          {timelineSteps.map((step, idx) => {
            const Icon = step.icon

            return (
              <motion.div
                key={step.key}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.1 }}
                className="relative flex items-start gap-3"
              >
                {/* Timeline Dot */}
                <div className="absolute -left-[23px] top-1 flex h-4 w-4 items-center justify-center rounded-full bg-graphite-950 dark:bg-white text-white dark:text-graphite-950 shadow-md">
                  <Check className="h-2.5 w-2.5" />
                </div>

                <div className="flex-1 rounded-xl border border-black/5 dark:border-white/10 bg-black/5 dark:bg-graphite-900/50 p-2.5 space-y-0.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-graphite-900 dark:text-white flex items-center gap-1.5">
                      <Icon className="h-3.5 w-3.5 text-graphite-500 dark:text-graphite-400" />
                      {step.label}
                    </span>
                    <span className="text-[9px] font-mono text-emerald-600 dark:text-emerald-300 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                      Step {idx + 1}
                    </span>
                  </div>
                  <p className="text-[10px] text-graphite-500 dark:text-graphite-400 font-mono">
                    {step.detail}
                  </p>
                </div>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>

      {/* Consulted Documents Summary */}
      {reasoning.docSources && reasoning.docSources.length > 0 && (
        <div className="rounded-xl border border-black/10 dark:border-white/10 bg-white/40 dark:bg-graphite-900/60 p-2.5 space-y-1 text-xs">
          <span className="text-[10px] text-graphite-500 dark:text-graphite-400 font-medium">
            Sources Consulted:
          </span>
          <div className="flex flex-wrap gap-1 pt-0.5">
            {reasoning.docSources.map((src, i) => (
              <span
                key={i}
                className="rounded-full bg-black/5 dark:bg-white/10 border border-black/10 dark:border-white/15 px-2 py-0.5 text-[10px] text-graphite-800 dark:text-zinc-200 font-mono"
              >
                {src}
              </span>
            ))}
          </div>
        </div>
      )}
    </LunarGravityCard>
  )
}
