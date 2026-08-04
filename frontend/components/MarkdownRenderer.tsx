"use client"

import React, { useState } from "react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import remarkMath from "remark-math"
import rehypeKatex from "rehype-katex"
import { Copy, Check } from "lucide-react"

import "katex/dist/katex.min.css"

interface MarkdownRendererProps {
  content: string
}

/**
 * CodeBlock component with syntax badge and one-click copy button
 */
function CodeBlock({ language, code }: { language: string; code: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div className="relative my-3.5 rounded-xl overflow-hidden border border-black/10 dark:border-white/10 bg-graphite-950 dark:bg-black/90 shadow-xl font-mono text-[11px] text-zinc-100">
      <div className="flex items-center justify-between px-3.5 py-1.5 bg-white/5 border-b border-white/10 text-[10px] text-zinc-400 font-sans">
        <span className="font-mono uppercase font-semibold text-zinc-300">{language || "code"}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-white/10 hover:bg-white/20 text-zinc-200 transition-all font-sans text-[10px]"
          title="Copy code to clipboard"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-emerald-400" />
              <span className="text-emerald-400 font-medium">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3 text-zinc-300" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-3.5 overflow-x-auto whitespace-pre font-mono text-zinc-200 leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  )
}

/**
 * Normalizes and cleans Markdown + LaTeX output from Gemini:
 * 1. Strips duplicate inline source annotations like [Source: doc.pdf]
 * 2. Cleans excessive blank lines and duplicate separators
 * 3. Normalizes LaTeX math delimiters: \[...\] -> $$...$$, \(...\) -> $...$
 * 4. Fixes escaped backslashes in math commands (\frac, \sum, \alpha, \mathbf, \operatorname)
 * 5. Ensures block math $$...$$ has proper blank line spacing for remark-math
 */
const sanitizeAndNormalizeMarkdown = (text: string): string => {
  if (!text) return ""

  let cleaned = text

  // 1. Remove duplicate inline source annotations
  cleaned = cleaned.replace(/\[Source:\s*[^\]]+\]/gi, "")
  cleaned = cleaned.replace(/\(Source:\s*[^)]+\)/gi, "")
  cleaned = cleaned.replace(/Source:\s*[^\n\r]+/gi, "")

  // 2. Normalize LaTeX block math delimiters \[ ... \] to $$ ... $$
  cleaned = cleaned.replace(/\\\[([\s\S]*?)\\\]/g, (_, math) => `\n\n$$\n${math.trim()}\n$$\n\n`)

  // 3. Normalize LaTeX inline math delimiters \( ... \) to $ ... $
  cleaned = cleaned.replace(/\\\(([\s\S]*?)\\\)/g, (_, math) => `$${math.trim()}$`)

  // 4. Unescape double backslashes in common LaTeX commands
  cleaned = cleaned.replace(/\\\\(frac|sum|prod|int|sqrt|alpha|beta|gamma|delta|epsilon|theta|lambda|mu|pi|sigma|tau|phi|omega|Gamma|Delta|Theta|Lambda|Sigma|Phi|Omega|partial|nabla|infty|times|div|pm|le|ge|neq|approx|equiv|forall|exists|text|operatorname|mathbf|mathcal|mathbb|left|right)/g, "\\$1")

  // 5. Ensure block math $$ ... $$ has proper newline isolation for remark-math
  cleaned = cleaned.replace(/([^\n])\$\$/g, "$1\n\n$$")
  cleaned = cleaned.replace(/\$\$([^\n])/g, "$$\n\n$1")

  // 6. Collapse 3+ consecutive newlines
  cleaned = cleaned.replace(/\n{3,}/g, "\n\n")

  // 7. Collapse duplicate horizontal rule separators
  cleaned = cleaned.replace(/(?:\n\s*---+\s*){2,}/g, "\n\n---\n\n")

  return cleaned.trim()
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  const formattedContent = sanitizeAndNormalizeMarkdown(content)

  return (
    <div className="prose dark:prose-invert prose-xs max-w-none text-xs leading-relaxed text-graphite-900 dark:text-zinc-200 overflow-x-auto space-y-2">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[[rehypeKatex, { strict: false, throwOnError: false }]]}
        components={{
          h1: ({ children }) => (
            <h1 className="text-sm font-bold text-graphite-950 dark:text-white mt-4 mb-2 border-b border-black/10 dark:border-white/10 pb-1.5 tracking-tight">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-xs font-bold text-graphite-900 dark:text-white mt-3.5 mb-1.5 tracking-tight">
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
            <ul className="list-disc pl-4 space-y-1.5 my-2.5 text-graphite-800 dark:text-zinc-200">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal pl-4 space-y-1.5 my-2.5 text-graphite-800 dark:text-zinc-200">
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
            <div className="overflow-x-auto my-3.5 rounded-xl border border-black/10 dark:border-white/10 shadow-sm">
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
          th: ({ children }) => <th className="p-2.5 font-semibold">{children}</th>,
          td: ({ children }) => <td className="p-2.5 text-graphite-800 dark:text-zinc-200">{children}</td>,
          code({ node, inline, className, children, ...props }: any) {
            const match = /language-(\w+)/.exec(className || "")
            const codeString = String(children).replace(/\n$/, "")

            if (!inline && match) {
              return <CodeBlock language={match[1]} code={codeString} />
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
