"use client"

import React, { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { GlassCard } from "@/components/ui/GlassCard"
import { UploadTimeline, ProcessingStage } from "@/components/upload/UploadTimeline"
import { UploadedFile } from "@/lib/types"
import { uploadDocumentsToBackend } from "@/lib/api"
import { Upload, FileText, FileSpreadsheet, CheckCircle2, Loader2, Trash2, ArrowUpRight, File, AlertCircle, Terminal } from "lucide-react"

interface UploadPanelProps {
  files: UploadedFile[]
  setFiles: React.Dispatch<React.SetStateAction<UploadedFile[]>>
  onUploadSuccess?: () => void
  onRemoveFile: (id: string) => void
}

export function UploadPanel({
  files,
  setFiles,
  onUploadSuccess,
  onRemoveFile,
}: UploadPanelProps) {
  const [isDragOver, setIsDragOver] = useState(false)
  const [showRipple, setShowRipple] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [processingStage, setProcessingStage] = useState<ProcessingStage>("idle")
  const [rawFiles, setRawFiles] = useState<File[]>([])
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [errorDetails, setErrorDetails] = useState<string | null>(null)
  const [showDebugLogs, setShowDebugLogs] = useState(false)

  const handleUploadFiles = (uploaded: File[]) => {
    setErrorMessage(null)
    setErrorDetails(null)

    console.log(`[UploadPanel] User selected ${uploaded.length} file(s):`)
    uploaded.forEach((f, i) =>
      console.log(`[UploadPanel] File ${i + 1}: name="${f.name}", size=${f.size} bytes, type="${f.type}"`)
    )

    setRawFiles((prev) => [...prev, ...uploaded])

    const newEntries: UploadedFile[] = uploaded.map((f, i) => ({
      id: `up-${Date.now()}-${i}`,
      name: f.name,
      size: `${(f.size / 1024).toFixed(1)} KB`,
      type: f.name.endsWith(".csv") ? "csv" : f.name.endsWith(".pdf") ? "pdf" : "txt",
      chunksCount: 0,
      status: "uploading",
    }))
    setFiles((prev) => [...prev, ...newEntries])
  }

  const handleFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragOver(false)
    setShowRipple(true)
    setTimeout(() => setShowRipple(false), 800)

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleUploadFiles(Array.from(e.dataTransfer.files))
    }
  }

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setShowRipple(true)
      setTimeout(() => setShowRipple(false), 800)
      handleUploadFiles(Array.from(e.target.files))
    }
  }

  const handleProcessFiles = async () => {
    if (rawFiles.length === 0 && files.length === 0) {
      console.warn("[UploadPanel] Process requested but file queue is empty.")
      return
    }

    const targetUrl = `${process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api"}/upload`
    console.log(`[UploadPanel] ==================================================`)
    console.log(`[UploadPanel] STARTING UPLOAD PIPELINE`)
    console.log(`[UploadPanel] Target API Endpoint URL: "${targetUrl}"`)
    console.log(`[UploadPanel] Total raw File objects to send: ${rawFiles.length}`)
    rawFiles.forEach((f, idx) =>
      console.log(`[UploadPanel]   - [${idx + 1}] Name: "${f.name}", Size: ${f.size} B, Type: "${f.type}"`)
    )
    console.log(`[UploadPanel] ==================================================`)

    setErrorMessage(null)
    setErrorDetails(null)
    setIsProcessing(true)
    setProcessingStage("uploading")

    setTimeout(() => {
      setProcessingStage("chunking")
    }, 800)

    try {
      const result = await uploadDocumentsToBackend(rawFiles)

      console.log(`[UploadPanel] Backend Response Object Received:`, result)

      if (!result.success) {
        console.error(`[UploadPanel] Upload pipeline failed:`, result.error)
        console.error(`[UploadPanel] Complete Error Details:`, result.rawErrorDetails)
        setErrorMessage(result.error || "Document upload failed on backend server.")
        setErrorDetails(result.rawErrorDetails || null)
        setIsProcessing(false)
        setProcessingStage("idle")
        return
      }

      setProcessingStage("embedding")

      setTimeout(() => {
        setProcessingStage("indexed")

        console.log(`[UploadPanel] Upload successful. Updating file queue ready status with backend chunk counts.`)
        setFiles((prev) =>
          prev.map((f) => {
            const match = result.files_processed.find((p) => p.name === f.name)
            return {
              ...f,
              status: "ready",
              chunksCount: match ? match.chunks : (f.chunksCount || 0),
            }
          })
        )

        if (onUploadSuccess) onUploadSuccess()
      }, 1000)

      setTimeout(() => {
        setIsProcessing(false)
        setProcessingStage("idle")
        setRawFiles([])
      }, 2500)
    } catch (err: any) {
      console.error(`[UploadPanel] Exception caught during handleProcessFiles:`, err)
      setIsProcessing(false)
      setProcessingStage("idle")
      setErrorMessage(err?.message || "Unexpected exception during upload process")
      setErrorDetails(String(err?.stack || err))
    }
  }

  return (
    <GlassCard className="space-y-5 border-black/10 dark:border-white/10 shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-black/10 dark:border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-black/5 dark:bg-white/10 text-graphite-900 dark:text-white">
            <Upload className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-graphite-900 dark:text-white">Document Management</h3>
            <p className="text-[11px] text-graphite-500 dark:text-graphite-400">
              Upload PDF, TXT, or CSV files to ChromaDB
            </p>
          </div>
        </div>
      </div>

      {/* Comprehensive Error Callout & Debugging Inspector */}
      {errorMessage && (
        <motion.div
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 space-y-2 text-xs text-rose-700 dark:text-rose-300 shadow-lg"
        >
          <div className="flex items-start justify-between gap-2 font-semibold">
            <div className="flex items-center gap-1.5">
              <AlertCircle className="h-4 w-4 text-rose-500 flex-shrink-0" />
              <span>Upload Failed: {errorMessage}</span>
            </div>
            {errorDetails && (
              <button
                type="button"
                onClick={() => setShowDebugLogs(!showDebugLogs)}
                className="flex items-center gap-1 text-[10px] font-mono underline hover:text-rose-900 dark:hover:text-white"
              >
                <Terminal className="h-3 w-3" />
                {showDebugLogs ? "Hide Logs" : "Inspect Logs"}
              </button>
            )}
          </div>

          {errorDetails && showDebugLogs && (
            <pre className="mt-2 p-2.5 rounded-lg bg-black/80 text-rose-200 font-mono text-[10px] whitespace-pre-wrap overflow-x-auto max-h-40 border border-rose-500/20">
              {errorDetails}
            </pre>
          )}
        </motion.div>
      )}

      {/* Drag & Drop Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault()
          setIsDragOver(true)
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleFileDrop}
        className={`relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition-all cursor-pointer overflow-hidden ${
          isDragOver
            ? "border-graphite-900 dark:border-white bg-black/5 dark:bg-white/10 shadow-2xl"
            : "border-black/15 dark:border-white/15 bg-white/40 dark:bg-graphite-950/40 hover:border-black/30 dark:hover:border-white/30 hover:bg-white/60 dark:hover:bg-graphite-950/60"
        }`}
      >
        <AnimatePresence>
          {showRipple && (
            <motion.div
              initial={{ scale: 0, opacity: 0.8 }}
              animate={{ scale: 2.5, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="absolute inset-0 bg-black/10 dark:bg-white/20 rounded-full pointer-events-none"
            />
          )}
        </AnimatePresence>

        <input
          type="file"
          multiple
          accept=".pdf,.txt,.csv"
          onChange={handleFileInput}
          className="absolute inset-0 z-10 opacity-0 cursor-pointer"
        />
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-black/10 dark:border-white/20 bg-white/60 dark:bg-white/5 text-graphite-900 dark:text-white mb-3 shadow-lg">
          <Upload className="h-6 w-6" />
        </div>
        <p className="text-xs font-semibold text-graphite-900 dark:text-zinc-200">
          Drag & drop documents here or <span className="underline underline-offset-4 decoration-black/30 dark:decoration-white/40">browse files</span>
        </p>
        <p className="mt-1 text-[10px] text-graphite-500 dark:text-zinc-400 font-mono">
          Supported: PDF, TXT, CSV (up to 10MB)
        </p>
      </div>

      {/* Indexing Pipeline Timeline */}
      <AnimatePresence>
        {isProcessing && <UploadTimeline stage={processingStage} />}
      </AnimatePresence>

      {/* Uploaded Files Queue */}
      {files.length === 0 ? (
        <div className="rounded-2xl border border-black/10 dark:border-white/10 bg-white/30 dark:bg-graphite-950/30 p-6 text-center space-y-2">
          <File className="h-8 w-8 mx-auto text-graphite-400 dark:text-graphite-500" />
          <p className="text-xs font-medium text-graphite-700 dark:text-graphite-300">
            No Documents In Queue
          </p>
          <p className="text-[10px] text-graphite-500 dark:text-graphite-400 max-w-xs mx-auto">
            Drop PDF, TXT, or CSV files above to begin chunking and vector storage.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-graphite-700 dark:text-zinc-300 font-medium px-1">
            <span>Selected Files ({files.length})</span>
            <span>Status</span>
          </div>

          <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
            {files.map((file) => (
              <motion.div
                key={file.id}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex items-center justify-between rounded-xl border border-black/10 dark:border-white/10 bg-white/60 dark:bg-graphite-900/60 p-3 transition-all hover:border-black/20 dark:hover:border-white/20 hover:-translate-y-0.5 shadow-sm"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-black/5 dark:bg-graphite-800 text-graphite-900 dark:text-white">
                    {file.type === "csv" ? (
                      <FileSpreadsheet className="h-4 w-4" />
                    ) : (
                      <FileText className="h-4 w-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-graphite-900 dark:text-white">{file.name}</p>
                    <p className="text-[10px] text-graphite-500 dark:text-zinc-400 font-mono">{file.size}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  {file.status === "ready" ? (
                    <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" />
                      {file.chunksCount} chunks
                    </span>
                  ) : file.status === "processing" || isProcessing ? (
                    <span className="flex items-center gap-1 rounded-full bg-black/10 dark:bg-white/10 border border-black/20 dark:border-white/20 px-2 py-0.5 text-[10px] font-semibold text-graphite-950 dark:text-white animate-pulse">
                      <Loader2 className="h-3 w-3 animate-spin" />
                      Vectorizing
                    </span>
                  ) : (
                    <span className="rounded-full bg-black/5 dark:bg-graphite-800 px-2 py-0.5 text-[10px] text-graphite-500 dark:text-zinc-400">
                      Pending
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => onRemoveFile(file.id)}
                    className="flex h-7 w-7 items-center justify-center rounded-lg text-graphite-400 hover:bg-rose-500/20 hover:text-rose-600 dark:hover:text-rose-300 transition-colors"
                    title="Remove file"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>

          <button
            type="button"
            onClick={handleProcessFiles}
            disabled={isProcessing}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-graphite-950 dark:bg-white px-4 py-3 text-xs font-bold text-white dark:text-graphite-950 shadow-xl transition-all hover:bg-graphite-800 dark:hover:bg-zinc-200 disabled:opacity-50"
          >
            {isProcessing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Indexing Document Chunks...</span>
              </>
            ) : (
              <>
                <ArrowUpRight className="h-4 w-4" />
                <span>Process & Store Chunks</span>
              </>
            )}
          </button>
        </div>
      )}
    </GlassCard>
  )
}
