"use client"

import React from "react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import remarkMath from "remark-math"
import rehypeKatex from "rehype-katex"

import "katex/dist/katex.min.css"

interface MarkdownRendererProps {
  content: string
}

const preprocessLaTeX = (text: string): string => {
  if (!text) return ""
  // Convert \[ ... \] block math delimiters to $$ ... $$
  let result = text.replace(/\\\[([\s\S]*?)\\\]/g, (_, math) => `\n$$\n${math.trim()}\n$$\n`)
  // Convert \( ... \) inline math delimiters to $ ... $
  result = result.replace(/\\\(([\s\S]*?)\\\)/g, (_, math) => `$${math.trim()}$`)
  return result
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  const formattedContent = preprocessLaTeX(content)

  return (
    <div className="prose dark:prose-invert prose-xs max-w-none space-y-2 text-xs leading-relaxed overflow-x-auto">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          h1: ({ children }) => (
            <h1 className="text-sm font-bold text-graphite-900 dark:text-white mt-3 mb-1.5 border-b border-black/10 dark:border-white/10 pb-1">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-xs font-bold text-graphite-900 dark:text-white mt-2.5 mb-1">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-xs font-semibold text-graphite-900 dark:text-white mt-2 mb-1">
              {children}
            </h3>
          ),
          p: ({ children }) => (
            <p className="mb-2 last:mb-0 leading-relaxed text-graphite-800 dark:text-zinc-200">
              {children}
            </p>
          ),
          strong: ({ children }) => (
            <strong className="font-bold text-graphite-950 dark:text-white">
              {children}
            </strong>
          ),
          em: ({ children }) => (
            <em className="italic text-graphite-800 dark:text-zinc-300">
              {children}
            </em>
          ),
          ul: ({ children }) => (
            <ul className="list-disc list-inside space-y-1 my-2 pl-2 text-graphite-800 dark:text-zinc-200">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal list-inside space-y-1 my-2 pl-2 text-graphite-800 dark:text-zinc-200">
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="leading-relaxed">{children}</li>,
          blockquote: ({ children }) => (
            <blockquote className="border-l-2 border-graphite-400 dark:border-white/30 pl-3 py-1 my-2 italic text-graphite-600 dark:text-zinc-400 bg-black/5 dark:bg-white/5 rounded-r-lg">
              {children}
            </blockquote>
          ),
          code({ node, inline, className, children, ...props }: any) {
            const match = /language-(\w+)/.exec(className || "")
            if (!inline && match) {
              return (
                <div className="relative my-3 rounded-xl overflow-hidden border border-black/10 dark:border-white/10 bg-black/90 dark:bg-graphite-950 p-3 font-mono text-[11px] text-zinc-100 shadow-lg">
                  <div className="flex items-center justify-between text-[9px] text-zinc-400 border-b border-white/10 pb-1.5 mb-2 uppercase font-sans">
                    <span>{match[1]}</span>
                  </div>
                  <pre className="overflow-x-auto whitespace-pre font-mono text-zinc-200">
                    <code>{String(children).replace(/\n$/, "")}</code>
                  </pre>
                </div>
              )
            }
            return (
              <code
                className="rounded bg-black/10 dark:bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-graphite-900 dark:text-zinc-100 font-semibold"
                {...props}
              >
                {children}
              </code>
            )
          },
          hr: () => (
            <hr className="my-3 border-t border-black/10 dark:border-white/10" />
          ),
        }}
      >
        {formattedContent}
      </ReactMarkdown>
    </div>
  )
}
