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

/**
 * Preprocesses Markdown text:
 * 1. Removes inline duplicate source labels like [Source: filename.pdf]
 * 2. Cleans excessive blank lines and duplicate hr separators
 * 3. Normalizes LaTeX math delimiters (\(...\) -> $...$, \[...\] -> $$...$$)
 * 4. Fixes escaped backslashes in math expressions
 */
const cleanAndFormatMarkdown = (text: string): string => {
  if (!text) return ""

  let cleaned = text

  // 1. Remove duplicate inline source annotations like [Source: filename.pdf] or (Source: filename.txt)
  cleaned = cleaned.replace(/\[Source:\s*[^\]]+\]/gi, "")
  cleaned = cleaned.replace(/\(Source:\s*[^)]+\)/gi, "")

  // 2. Collapse 3+ consecutive newlines into double newlines
  cleaned = cleaned.replace(/\n{3,}/g, "\n\n")

  // 3. Collapse repeated horizontal separators like --- --- into a single ---
  cleaned = cleaned.replace(/(?:\n\s*---+\s*){2,}/g, "\n\n---\n\n")

  // 4. Normalize LaTeX block math: \[ ... \] -> $$ ... $$
  cleaned = cleaned.replace(/\\\[([\s\S]*?)\\\]/g, (_, math) => `\n\n$$\n${math.trim()}\n$$\n\n`)

  // 5. Normalize LaTeX inline math: \( ... \) -> $ ... $
  cleaned = cleaned.replace(/\\\(([\s\S]*?)\\\)/g, (_, math) => `$${math.trim()}$`)

  // 6. Ensure block math $$ ... $$ has surrounding newlines for remark-math detection
  cleaned = cleaned.replace(/([^\n])\$\$/g, "$1\n$$")
  cleaned = cleaned.replace(/\$\$([^\n])/g, "$$\n$1")

  return cleaned.trim()
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  const formattedContent = cleanAndFormatMarkdown(content)

  return (
    <div className="prose dark:prose-invert prose-xs max-w-none text-xs leading-relaxed overflow-x-auto">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[[rehypeKatex, { strict: false, throwOnError: false }]]}
        components={{
          h1: ({ children }) => (
            <h1 className="text-sm font-bold text-graphite-950 dark:text-white mt-4 mb-2 border-b border-black/10 dark:border-white/10 pb-1 tracking-tight">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-xs font-bold text-graphite-900 dark:text-white mt-3 mb-1.5 tracking-tight">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-xs font-semibold text-graphite-900 dark:text-white mt-2.5 mb-1">
              {children}
            </h3>
          ),
          p: ({ children }) => (
            <p className="mb-2.5 last:mb-0 leading-relaxed text-graphite-800 dark:text-zinc-200">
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
            <ul className="list-disc pl-4 space-y-1 my-2.5 text-graphite-800 dark:text-zinc-200">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal pl-4 space-y-1 my-2.5 text-graphite-800 dark:text-zinc-200">
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="leading-relaxed my-0.5">{children}</li>,
          blockquote: ({ children }) => (
            <blockquote className="border-l-3 border-graphite-500 dark:border-white/40 pl-3.5 py-1.5 my-3 italic text-graphite-700 dark:text-zinc-300 bg-black/5 dark:bg-white/5 rounded-r-xl">
              {children}
            </blockquote>
          ),
          table: ({ children }) => (
            <div className="overflow-x-auto my-3 rounded-xl border border-black/10 dark:border-white/10">
              <table className="w-full text-left border-collapse text-xs">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-black/5 dark:bg-white/10 border-b border-black/10 dark:border-white/10 text-graphite-950 dark:text-white font-bold">
              {children}
            </thead>
          ),
          tbody: ({ children }) => (
            <tbody className="divide-y divide-black/5 dark:divide-white/5">
              {children}
            </tbody>
          ),
          tr: ({ children }) => <tr>{children}</tr>,
          th: ({ children }) => <th className="p-2 font-semibold">{children}</th>,
          td: ({ children }) => <td className="p-2 text-graphite-800 dark:text-zinc-200">{children}</td>,
          code({ node, inline, className, children, ...props }: any) {
            const match = /language-(\w+)/.exec(className || "")
            if (!inline && match) {
              return (
                <div className="relative my-3 rounded-xl overflow-hidden border border-black/10 dark:border-white/10 bg-black/90 dark:bg-graphite-950 p-3.5 font-mono text-[11px] text-zinc-100 shadow-lg">
                  <div className="flex items-center justify-between text-[9px] text-zinc-400 border-b border-white/10 pb-1.5 mb-2 uppercase font-sans tracking-wider">
                    <span>{match[1]}</span>
                  </div>
                  <pre className="overflow-x-auto whitespace-pre font-mono text-zinc-200 leading-relaxed">
                    <code>{String(children).replace(/\n$/, "")}</code>
                  </pre>
                </div>
              )
            }
            return (
              <code
                className="rounded bg-black/10 dark:bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-graphite-950 dark:text-zinc-100 font-semibold"
                {...props}
              >
                {children}
              </code>
            )
          },
          hr: () => (
            <hr className="my-4 border-t border-black/10 dark:border-white/10" />
          ),
        }}
      >
        {formattedContent}
      </ReactMarkdown>
    </div>
  )
}
