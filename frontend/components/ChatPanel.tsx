"use client"

import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import MorphingInput from "./MorphingInput"
import ConstellationLoader from "./ConstellationLoader"
import { Message, RetrievedDoc, AgentReasoning } from "@/lib/types"
import { sendQueryToBackend } from "@/lib/api"
import { Bot, User, FileText, ArrowRight } from "lucide-react"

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

  const samplePrompts = [
    "What is machine learning?",
    "Explain Python programming language",
    "How does Retrieval-Augmented Generation work?",
    "What are vector embeddings?",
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
        }, index * 40)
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
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.length === 0 ? (
          // Empty State
          <div className="h-full flex flex-col items-center justify-center text-center p-4">
            <motion.div
              className="w-20 h-20 rounded-full glass-panel flex items-center justify-center mb-6 shadow-2xl"
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
              <div className="w-8 h-8 rounded-full bg-graphite-900 dark:bg-white opacity-80 blur-sm shadow-[0_0_20px_rgba(255,255,255,0.8)]" />
            </motion.div>
            <h2 className="text-2xl font-semibold text-graphite-900 dark:text-graphite-50 mb-2">
              What would you like to know?
            </h2>
            <p className="text-sm text-graphite-500 dark:text-graphite-400 max-w-md mb-8">
              Your AI has indexed your knowledge base. Ask a question to retrieve precise context and reasoning.
            </p>

            {/* Prompt Suggestion Chips */}
            <div className="w-full max-w-md grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {samplePrompts.map((prompt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(prompt)}
                  className="magnetic-target flex items-center justify-between rounded-xl border border-black/10 dark:border-white/10 bg-white/50 dark:bg-graphite-900/40 p-3 text-left text-xs text-graphite-700 dark:text-graphite-300 hover:border-black/20 dark:hover:border-white/25 hover:bg-white/80 dark:hover:bg-graphite-900/80 hover:text-graphite-950 dark:hover:text-white transition-all shadow-sm group"
                >
                  <span className="truncate">{prompt}</span>
                  <ArrowRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          // Messages Thread
          <div className="max-w-3xl mx-auto space-y-6">
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                className={`flex gap-3 ${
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
                      ? "bg-graphite-900 dark:bg-white border-graphite-900 dark:border-white text-white dark:text-graphite-950"
                      : "bg-white/40 dark:bg-zinc-900 border-black/10 dark:border-white/15 text-graphite-900 dark:text-zinc-300"
                  }`}
                >
                  {msg.role === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                </div>

                {/* Message Bubble */}
                <div
                  className={`max-w-[82%] rounded-2xl border p-4 text-xs leading-relaxed space-y-2 backdrop-blur-xl ${
                    msg.role === "user"
                      ? "bg-graphite-900 dark:bg-zinc-900/90 border-graphite-900 dark:border-white/20 text-white shadow-lg"
                      : "bg-white/80 dark:bg-zinc-950/90 border-black/10 dark:border-white/10 text-graphite-900 dark:text-zinc-200 shadow-md"
                  }`}
                >
                  <div className="whitespace-pre-wrap">{msg.content}</div>

                  {/* Clickable Backend Citations */}
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="pt-2 border-t border-black/10 dark:border-white/10 flex flex-wrap items-center gap-1.5">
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

                  <div className="text-[9px] text-graphite-400 dark:text-zinc-500 text-right">{msg.timestamp}</div>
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
