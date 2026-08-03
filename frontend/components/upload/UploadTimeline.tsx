"use client"

import React from "react"
import { motion } from "framer-motion"
import { CheckCircle2, Loader2, FileText, Layers, Sparkles, Database } from "lucide-react"

export type ProcessingStage = "idle" | "uploading" | "chunking" | "embedding" | "indexed"

interface UploadTimelineProps {
  stage: ProcessingStage
  fileName?: string
}

export function UploadTimeline({ stage, fileName }: UploadTimelineProps) {
  if (stage === "idle") return null

  const steps = [
    { key: "uploading", label: "Uploaded File", icon: FileText },
    { key: "chunking", label: "Chunking Text", icon: Layers },
    { key: "embedding", label: "Generating Embeddings", icon: Sparkles },
    { key: "indexed", label: "Indexed Successfully", icon: Database },
  ]

  const getStepStatus = (stepKey: string) => {
    const order = ["uploading", "chunking", "embedding", "indexed"]
    const currentIndex = order.indexOf(stage)
    const stepIndex = order.indexOf(stepKey)

    if (stepIndex < currentIndex || stage === "indexed") return "completed"
    if (stepIndex === currentIndex) return "active"
    return "pending"
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="rounded-2xl border border-black/10 dark:border-white/10 bg-white/60 dark:bg-graphite-900/60 p-4 space-y-3 backdrop-blur-xl shadow-xl"
    >
      <div className="flex items-center justify-between border-b border-black/5 dark:border-white/10 pb-2">
        <span className="text-xs font-semibold text-graphite-900 dark:text-white flex items-center gap-1.5">
          <Database className="h-3.5 w-3.5 text-graphite-500 dark:text-graphite-400" />
          Indexing Pipeline {fileName ? `— ${fileName}` : ""}
        </span>
        <span className="text-[10px] font-mono text-graphite-500 dark:text-graphite-400">
          {stage.toUpperCase()}
        </span>
      </div>

      <div className="relative flex justify-between items-center px-2 pt-2">
        {/* Connecting Line */}
        <div className="absolute top-1/2 left-6 right-6 h-0.5 -translate-y-1/2 bg-black/10 dark:bg-white/10 -z-0" />

        {steps.map((step) => {
          const status = getStepStatus(step.key)
          const Icon = step.icon

          return (
            <div key={step.key} className="relative z-10 flex flex-col items-center gap-1.5">
              <motion.div
                animate={{
                  scale: status === "active" ? [1, 1.15, 1] : 1,
                }}
                transition={{ duration: 1.5, repeat: status === "active" ? Infinity : 0 }}
                className={`flex h-8 w-8 items-center justify-center rounded-xl border text-xs transition-all ${
                  status === "completed"
                    ? "bg-graphite-900 dark:bg-white border-graphite-900 dark:border-white text-white dark:text-graphite-950 shadow-md"
                    : status === "active"
                    ? "bg-white dark:bg-graphite-800 border-black/30 dark:border-white/40 text-graphite-950 dark:text-white shadow-lg"
                    : "bg-white/40 dark:bg-graphite-950/60 border-black/10 dark:border-white/10 text-graphite-400 dark:text-graphite-600"
                }`}
              >
                {status === "completed" ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : status === "active" ? (
                  <Loader2 className="h-4 w-4 animate-spin text-graphite-950 dark:text-white" />
                ) : (
                  <Icon className="h-3.5 w-3.5" />
                )}
              </motion.div>
              <span
                className={`text-[9px] font-medium text-center ${
                  status === "completed"
                    ? "text-graphite-900 dark:text-white font-semibold"
                    : status === "active"
                    ? "text-graphite-950 dark:text-white font-bold"
                    : "text-graphite-400 dark:text-graphite-600"
                }`}
              >
                {step.label}
              </span>
            </div>
          )
        })}
      </div>
    </motion.div>
  )
}
