"use client"

import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import MorphingInput from "./MorphingInput"
import ConstellationLoader from "./ConstellationLoader"
import { MarkdownRenderer } from "./MarkdownRenderer"
import { Message, RetrievedDoc, AgentReasoning } from "@/lib/types"
import { sendQueryToBackend } from "@/lib/api"
import { Bot, User, FileText, UploadCloud, Cpu, Search, CheckCircle2 } from "lucide-react"

interface ChatPanelProps {
  messages: Message[]
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>
  onQueryResult?: (docs: RetrievedDoc[], reasoning: AgentReasoning) => void
  onSelectCitation?: (source: string) => void
}

export default function ChatPanel({
  messages,
  setMessages,
  onQueryResult,
  onSelectCitation,
}: ChatPanelProps) {
  const [isThinking, setIsThinking] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  const onboardingSteps = [
    {
      step: "1",
      icon: UploadCloud,
      title: "Upload a Document",
      desc: "Drag & drop PDF, TXT, or CSV files into the Document Management panel.",
    },
    {
      step: "2",
      icon: Cpu,
      title: "Wait for Indexing",
      desc: "Files are chunked, vectorized, and stored securely in ChromaDB.",
    },
    {
      step: "3",
      icon: Search,
      title: "Ask Questions",
      desc: "Type your query to trigger real-time vector search & Gemini reasoning.",
    },
    {
      step: "4",
      icon: CheckCircle2,
      title: "Review Sources",
      desc: "Explore retrieved document context cards & clickable citation pills.",
    },
  ]

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" })
    }
  }, [messages, isThinking])

  const handleSend = async (text: string) => {
    const userMsg: Message = {
      id: `msg-${Date.now()}`,
      role: "user",
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    }

    setMessages((prev) => [...prev, userMsg])
    setIsThinking(true)

    try {
      const data = await sendQueryToBackend(text, true)
      setIsThinking(false)

      const realDocs: RetrievedDoc[] = (data.retrieved_docs || []).map((d, i) => ({
        id: d.id || `doc-${i}`,
        source: d.source,
        snippet: d.snippet,
        score: d.score,
        pageNumber: d.pageNumber,
      }))

      const realReasoning: AgentReasoning = {
        retrieved: data.reasoning?.retrieved ?? false,
        numDocs: data.reasoning?.num_docs ?? realDocs.length,
        docSources: data.reasoning?.doc_sources ?? (data.sources || []),
      }

      if (onQueryResult) {
        onQueryResult(realDocs, realReasoning)
      }

      // Stream real response word by word
      const fullText = data.response || "No response received from agent."
      const words = fullText.split(" ")
      let currentText = ""

      setMessages((prev) => [
        ...prev,
        {
          id: `msg-${Date.now() + 1}`,
          role: "ai",
          content: "",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          sources: data.sources,
          retrievedDocs: realDocs,
          reasoning: realReasoning,
          isStreaming: true,
        },
      ])

      words.forEach((word, index) => {
        setTimeout(() => {
          currentText += (index === 0 ? "" : " ") + word
          setMessages((prev) => {
            const newMessages = [...prev]
            const lastIdx = newMessages.length - 1
            newMessages[lastIdx] = {
              ...newMessages[lastIdx],
              content: currentText,
              isStreaming: index < words.length - 1,
            }
            return newMessages
          })
        }, 40)
      })
    } catch (err: any) {
      setIsThinking(false)
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-err-${Date.now()}`,
          role: "ai",
          content: `Error invoking agent backend: ${err.message || "Server unreachable"}`,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ])
    }
  }

  return (
    <div className="glass-panel rounded-2xl flex flex-col h-full overflow-hidden shadow-2xl">
      {/* Chat Scroll Area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
        {messages.length === 0 ? (
          // Document RAG Onboarding Empty State
          <div className="h-full flex flex-col items-center justify-center text-center p-4 max-w-xl mx-auto space-y-6">
            <motion.div
              className="w-20 h-20 rounded-2xl glass-panel flex items-center justify-center shadow-[0_12px_32px_rgba(15,23,42,0.12)] border border-black/12 dark:border-white/15"
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
              <div className="w-10 h-10 rounded-xl bg-graphite-950 dark:bg-white flex items-center justify-center text-white dark:text-graphite-950 shadow-md">
                <FileText className="h-5 w-5" />
              </div>
            </motion.div>

            <div className="space-y-2">
              <h2 className="text-2xl font-bold tracking-tight text-graphite-900 dark:text-white">
                Chat with Your Documents
              </h2>
              <p className="text-xs sm:text-sm text-graphite-600 dark:text-graphite-300 max-w-md leading-relaxed">
                Upload a PDF, TXT, or CSV file to build a searchable knowledge base. Then ask questions and receive grounded answers with citations and retrieved context.
              </p>
            </div>

            {/* Workflow Step Cards */}
            <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-left">
              {onboardingSteps.map((item) => {
                const IconComponent = item.icon
                return (
                  <div
                    key={item.step}
                    className="rounded-2xl border border-black/12 dark:border-white/12 bg-white/80 dark:bg-graphite-900/60 p-4 space-y-1.5 shadow-[0_8px_24px_rgba(15,23,42,0.08),0_2px_6px_rgba(15,23,42,0.05)] dark:shadow-[0_16px_40px_rgba(0,0,0,0.6)] backdrop-blur-2xl transition-all duration-300 ease-out hover:-translate-y-[2px] hover:shadow-[0_14px_32px_rgba(15,23,42,0.12)] dark:hover:shadow-[0_24px_50px_rgba(0,0,0,0.8)] hover:border-black/20 dark:hover:border-white/25 hover:bg-white/95 dark:hover:bg-graphite-900/85 ring-1 ring-black/5 dark:ring-white/10"
                  >
                    <div className="flex items-center gap-2">
                      <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-black/5 dark:bg-white/10 text-graphite-900 dark:text-white text-xs font-bold font-mono">
                        {item.step}
                      </div>
                      <IconComponent className="h-4 w-4 text-graphite-700 dark:text-zinc-300" />
                      <h4 className="text-xs font-bold text-graphite-900 dark:text-white">
                        {item.title}
                      </h4>
                    </div>
                    <p className="text-[11px] text-graphite-500 dark:text-graphite-400 leading-normal pl-8">
                      {item.desc}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>
        ) : (
          // Messages Thread
          <div className="max-w-3xl mx-auto space-y-6">
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                className={`flex gap-3.5 ${
                  msg.role === "user" ? "flex-row-reverse" : "flex-row"
                }`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                {/* Avatar */}
                <div
                  className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl border ${
                    msg.role === "user"
                      ? "bg-graphite-900 dark:bg-white border-graphite-900 dark:border-white text-white dark:text-graphite-950 shadow-md"
                      : "bg-white/60 dark:bg-zinc-900 border-white/60 dark:border-white/15 text-graphite-900 dark:text-zinc-300 shadow-sm backdrop-blur-xl"
                  }`}
                >
                  {msg.role === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                </div>

                {/* Message Bubble */}
                <div
                  className={`max-w-[88%] sm:max-w-[82%] rounded-2xl border p-4 text-xs leading-relaxed space-y-2.5 backdrop-blur-2xl ${
                    msg.role === "user"
                      ? "bg-graphite-950 dark:bg-zinc-900/95 border-graphite-950 dark:border-white/20 text-white shadow-lg"
                      : "bg-white/85 dark:bg-graphite-950/85 border-white/60 dark:border-white/12 text-graphite-900 dark:text-zinc-100 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-[0_16px_40px_rgb(0,0,0,0.7)] ring-1 ring-black/5 dark:ring-white/10"
                  }`}
                >
                  {msg.role === "user" ? (
                    <div className="whitespace-pre-wrap font-medium">{msg.content}</div>
                  ) : (
                    <MarkdownRenderer content={msg.content} />
                  )}

                  {/* Clickable Backend Citations */}
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="pt-2.5 border-t border-black/10 dark:border-white/10 flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] font-semibold text-graphite-600 dark:text-zinc-400 flex items-center gap-1">
                        <FileText className="h-3 w-3" /> Sources:
                      </span>
                      {msg.sources.map((src, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => onSelectCitation && onSelectCitation(src)}
                          className="magnetic-target rounded-full bg-black/5 dark:bg-white/10 border border-black/10 dark:border-white/15 px-2.5 py-0.5 text-[10px] text-graphite-800 dark:text-zinc-200 font-mono hover:bg-black/10 dark:hover:bg-white/20 transition-all cursor-pointer flex items-center gap-1"
                          title="Click to highlight context card"
                        >
                          <span>{src}</span>
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="text-[9px] text-graphite-400 dark:text-zinc-500 text-right font-mono">{msg.timestamp}</div>
                </div>
              </motion.div>
            ))}

            <AnimatePresence>
              {isThinking && (
                <motion.div
                  className="flex justify-start"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <div className="glass-panel rounded-[24px] p-4 w-full max-w-md shadow-xl">
                    <ConstellationLoader />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Morphing Input Bar */}
      <MorphingInput onSend={handleSend} />
    </div>
  )
}
