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

export default function Workspace() {
  const [files, setFiles] = useState<UploadedFile[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [retrievedDocs, setRetrievedDocs] = useState<RetrievedDoc[]>([])
  const [agentReasoning, setAgentReasoning] = useState<AgentReasoning | undefined>(undefined)
  const [highlightedDocId, setHighlightedDocId] = useState<string | null>(null)

  // Real Backend Stats
  const [systemStatus, setSystemStatus] = useState({
    ready: false,
    docsCount: 0,
    chunksCount: 0,
    isOffline: false,
  })

  // Poll real backend status on mount and after uploads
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
    const element = document.getElementById(`doc-chunk-${source}`)
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "center" })
    }
    setTimeout(() => {
      setHighlightedDocId(null)
    }, 3000)
  }

  return (
    <div className="flex h-screen w-screen pt-20 pb-4 px-4 gap-4 bg-graphite-50 dark:bg-graphite-950 relative overflow-hidden">
      {/* Background Globe Visualizer & Magnetic Cursor */}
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

      {/* Center Pane: Real Chat Experience connected to Python Agent */}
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
      <div className="w-[360px] flex-shrink-0 hidden lg:flex flex-col gap-4 h-full overflow-y-auto pr-1">
        {/* Document Management Panel */}
        <UploadPanel
          files={files}
          setFiles={setFiles}
          onUploadSuccess={refreshStatus}
          onRemoveFile={handleRemoveFile}
        />

        {/* Real Retrieved Context Cards */}
        <RetrievedDocsPanel
          docs={retrievedDocs}
          highlightedDocId={highlightedDocId}
        />

        {/* Real Agent Reasoning Panel */}
        <AgentReasoningPanel reasoning={agentReasoning} />
      </div>
    </div>
  )
}
