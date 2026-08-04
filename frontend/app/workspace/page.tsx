"use client"

import React, { useState, useEffect } from "react"
import Navbar from "@/components/Navbar"
import Sidebar from "@/components/Sidebar"
import CommandPalette from "@/components/CommandPalette"
import ChatPanel from "@/components/ChatPanel"
import { UploadPanel } from "@/components/upload/UploadPanel"
import { RetrievedDocsPanel } from "@/components/inspection/RetrievedDocsPanel"
import { AgentReasoningPanel } from "@/components/inspection/AgentReasoningPanel"
import { GlobeHero } from "@/components/hero/GlobeHero"
import { MagneticCursor } from "@/components/hero/MagneticCursor"
import { UploadedFile, RetrievedDoc, AgentReasoning, Message } from "@/lib/types"
import { fetchSystemStatus, resetBackendSystem } from "@/lib/api"
import { MessageSquare, UploadCloud } from "lucide-react"

export default function Workspace() {
  const [files, setFiles] = useState<UploadedFile[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [retrievedDocs, setRetrievedDocs] = useState<RetrievedDoc[]>([])
  const [agentReasoning, setAgentReasoning] = useState<AgentReasoning | undefined>(undefined)
  const [highlightedDocId, setHighlightedDocId] = useState<string | null>(null)
  const [mobileTab, setMobileTab] = useState<"chat" | "context">("chat")

  // Real Backend Stats
  const [systemStatus, setSystemStatus] = useState({
    ready: false,
    docsCount: 0,
    chunksCount: 0,
    isOffline: false,
  })

  const refreshStatus = async () => {
    const data = await fetchSystemStatus()
    if (data.status === "offline") {
      setSystemStatus((prev) => ({ ...prev, isOffline: true }))
    } else {
      setSystemStatus({
        ready: data.vector_store_ready,
        docsCount: data.docs_count,
        chunksCount: data.chunks_count,
        isOffline: false,
      })
    }
  }

  useEffect(() => {
    refreshStatus()
    const interval = setInterval(refreshStatus, 8000)
    return () => clearInterval(interval)
  }, [])

  const handleRemoveFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id))
  }

  const handleResetStore = async () => {
    await resetBackendSystem()
    setFiles([])
    setMessages([])
    setRetrievedDocs([])
    setAgentReasoning(undefined)
    await refreshStatus()
  }

  const handleClearHistory = () => {
    setMessages([])
  }

  const handleQueryResult = (docs: RetrievedDoc[], reasoning: AgentReasoning) => {
    setRetrievedDocs(docs)
    setAgentReasoning(reasoning)
    refreshStatus()
  }

  const handleSelectCitation = (source: string) => {
    setHighlightedDocId(source)
    setMobileTab("context")
    const element = document.getElementById(`doc-chunk-${source}`)
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "center" })
    }
    setTimeout(() => {
      setHighlightedDocId(null)
    }, 3000)
  }

  return (
    <div className="flex h-screen w-screen pt-16 lg:pt-20 pb-2 lg:pb-4 px-2 lg:px-4 gap-2 lg:gap-4 bg-graphite-50 dark:bg-graphite-950 relative overflow-hidden">
      {/* Background Visualizers */}
      <GlobeHero />
      <MagneticCursor />

      {/* Global Navbar & Command Palette */}
      <Navbar
        isStoreReady={systemStatus.ready}
        chunksCount={systemStatus.chunksCount}
        isOffline={systemStatus.isOffline}
      />
      <CommandPalette />

      {/* Left Pane: Connected Sidebar */}
      <Sidebar
        docsCount={systemStatus.docsCount}
        chunksCount={systemStatus.chunksCount}
        onClearHistory={handleClearHistory}
        onResetStore={handleResetStore}
      />

      {/* Mobile Tab Switcher (< lg only) */}
      <div className="lg:hidden flex-1 min-w-0 h-full flex flex-col gap-2 overflow-hidden">
        <div className="flex items-center p-1 rounded-xl glass-panel text-xs font-semibold">
          <button
            type="button"
            onClick={() => setMobileTab("chat")}
            className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg transition-all ${
              mobileTab === "chat"
                ? "bg-graphite-950 dark:bg-white text-white dark:text-graphite-950 shadow-md font-bold"
                : "text-graphite-600 dark:text-graphite-400 hover:text-graphite-950 dark:hover:text-white"
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span>Chat Thread</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileTab("context")}
            className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg transition-all ${
              mobileTab === "context"
                ? "bg-graphite-950 dark:bg-white text-white dark:text-graphite-950 shadow-md font-bold"
                : "text-graphite-600 dark:text-graphite-400 hover:text-graphite-950 dark:hover:text-white"
            }`}
          >
            <UploadCloud className="h-3.5 w-3.5" />
            <span>Docs & Context ({systemStatus.docsCount})</span>
          </button>
        </div>

        <div className="flex-1 min-h-0 flex overflow-hidden">
          {mobileTab === "chat" ? (
            <div className="flex-1 min-w-0 h-full flex flex-col gap-4 overflow-hidden">
              <div className="flex-1 min-h-0">
                <ChatPanel
                  messages={messages}
                  setMessages={setMessages}
                  onQueryResult={handleQueryResult}
                  onSelectCitation={handleSelectCitation}
                />
              </div>
            </div>
          ) : (
            <div className="w-full flex flex-col gap-4 h-full overflow-y-auto pr-1">
              <UploadPanel
                files={files}
                setFiles={setFiles}
                onUploadSuccess={refreshStatus}
                onRemoveFile={handleRemoveFile}
              />
              <RetrievedDocsPanel
                docs={retrievedDocs}
                highlightedDocId={highlightedDocId}
              />
              <AgentReasoningPanel reasoning={agentReasoning} />
            </div>
          )}
        </div>
      </div>

      {/* Desktop Main Container (>= lg: 100% exact original layout, flex-1 chat, w-[360px] right pane) */}
      <div className="hidden lg:flex flex-1 min-w-0 h-full gap-4 overflow-hidden">
        {/* Center Pane: Chat Panel */}
        <div className="flex-1 min-w-0 h-full flex flex-col gap-4 overflow-hidden">
          <div className="flex-1 min-h-0">
            <ChatPanel
              messages={messages}
              setMessages={setMessages}
              onQueryResult={handleQueryResult}
              onSelectCitation={handleSelectCitation}
            />
          </div>
        </div>

        {/* Right Pane: Document Management & Retrieval Context Inspection */}
        <div className="w-[360px] flex-shrink-0 flex flex-col gap-4 h-full overflow-y-auto pr-1">
          <UploadPanel
            files={files}
            setFiles={setFiles}
            onUploadSuccess={refreshStatus}
            onRemoveFile={handleRemoveFile}
          />
          <RetrievedDocsPanel
            docs={retrievedDocs}
            highlightedDocId={highlightedDocId}
          />
          <AgentReasoningPanel reasoning={agentReasoning} />
        </div>
      </div>
    </div>
  )
}
