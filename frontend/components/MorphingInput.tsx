"use client"

import { motion } from "framer-motion"
import { ArrowUp } from "lucide-react"
import { useState } from "react"

export default function MorphingInput({ onSend }: { onSend: (text: string) => void }) {
  const [isFocused, setIsFocused] = useState(false)
  const [value, setValue] = useState("")

  const handleSend = () => {
    if (value.trim()) {
      onSend(value.trim())
      setValue("")
    }
  }

  return (
    <div className="px-2 sm:px-4 pb-2 sm:pb-4 pt-2">
      <motion.div
        className={`glass-panel flex items-center px-3 sm:px-4 w-full transition-all duration-300 ${
          isFocused
            ? "border-black/25 dark:border-white/30 shadow-[0_0_30px_rgba(0,0,0,0.1)] dark:shadow-[0_0_30px_rgba(255,255,255,0.12)] bg-white/90 dark:bg-graphite-950/90"
            : "border-black/10 dark:border-white/10 shadow-xl bg-white/70 dark:bg-graphite-950/70"
        }`}
        animate={{
          height: isFocused ? 120 : 56,
          borderRadius: isFocused ? 20 : 28,
        }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
      >
        <textarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault()
              handleSend()
            }
          }}
          placeholder="Ask anything about your documents..."
          className={`flex-1 bg-transparent outline-none resize-none text-xs sm:text-sm placeholder:text-graphite-400 dark:placeholder:text-graphite-500 text-graphite-900 dark:text-white transition-opacity duration-200 ${
            isFocused ? "opacity-100 pt-3" : "opacity-100"
          }`}
          style={{ height: "100%" }}
        />
        <button
          type="button"
          onClick={handleSend}
          disabled={!value.trim()}
          className="magnetic-target p-2 sm:p-2.5 rounded-full bg-graphite-900 dark:bg-white text-white dark:text-graphite-950 hover:scale-105 transition-all self-end mb-2 sm:mb-2.5 disabled:opacity-30 disabled:hover:scale-100 shadow-md flex-shrink-0"
        >
          <ArrowUp size={16} />
        </button>
      </motion.div>
    </div>
  )
}
