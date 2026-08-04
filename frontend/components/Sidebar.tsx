"use client"

import { useAppStore } from "@/lib/store"
import {
  Database,
  FileText,
  Layers,
  Sliders,
  RotateCcw,
  Trash2,
  PanelLeftClose,
  PanelLeftOpen,
  BrainCircuit,
  Info,
  X,
} from "lucide-react"

interface SidebarProps {
  docsCount?: number
  chunksCount?: number
  onClearHistory?: () => void
  onResetStore?: () => void
}

export default function Sidebar({
  docsCount = 0,
  chunksCount = 0,
  onClearHistory,
  onResetStore,
}: SidebarProps) {
  const {
    sidebarCollapsed,
    toggleSidebar,
    mobileSidebarOpen,
    setMobileSidebarOpen,
  } = useAppStore()

  const sidebarContent = (
    <div className="flex flex-col justify-between h-full p-4 space-y-4">
      <div className="space-y-4">
        {/* Header & Close / Collapse Button */}
        <div className="flex items-center justify-between border-b border-black/10 dark:border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-graphite-900 dark:text-white" />
            <h3 className="text-sm font-semibold text-graphite-900 dark:text-white">Knowledge Base</h3>
          </div>

          {/* Desktop Collapse Button */}
          <button
            type="button"
            onClick={toggleSidebar}
            className="hidden lg:block magnetic-target rounded-lg p-1 text-graphite-500 dark:text-graphite-400 hover:text-graphite-950 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-all"
            title="Collapse sidebar"
          >
            <PanelLeftClose size={16} />
          </button>

          {/* Mobile Close Button */}
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(false)}
            className="lg:hidden rounded-lg p-1 text-graphite-500 dark:text-graphite-400 hover:text-graphite-950 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-all"
            title="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        {/* Dynamic Knowledge Base Stats Card */}
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-xl border border-black/10 dark:border-white/10 bg-white/40 dark:bg-graphite-900/60 p-2.5 shadow-sm">
              <div className="flex items-center gap-1.5 text-graphite-500 dark:text-graphite-400">
                <FileText className="h-3.5 w-3.5" />
                <span>Docs</span>
              </div>
              <p className="mt-1 text-base font-bold text-graphite-900 dark:text-white font-mono">{docsCount}</p>
            </div>
            <div className="rounded-xl border border-black/10 dark:border-white/10 bg-white/40 dark:bg-graphite-900/60 p-2.5 shadow-sm">
              <div className="flex items-center gap-1.5 text-graphite-500 dark:text-graphite-400">
                <Layers className="h-3.5 w-3.5" />
                <span>Chunks</span>
              </div>
              <p className="mt-1 text-base font-bold text-graphite-900 dark:text-white font-mono">{chunksCount}</p>
            </div>
          </div>

          <div className="rounded-xl border border-black/10 dark:border-white/10 bg-white/30 dark:bg-graphite-900/30 p-2.5 text-[11px] text-graphite-500 dark:text-graphite-400 flex items-start gap-2">
            <Info className="h-3.5 w-3.5 flex-shrink-0 mt-0.5" />
            <span>
              {docsCount > 0
                ? `${docsCount} document(s) indexed in vector store.`
                : "Store initialized. Upload documents to enable vector retrieval."}
            </span>
          </div>
        </div>

        {/* Agent Preferences */}
        <div className="rounded-xl border border-black/10 dark:border-white/10 bg-white/40 dark:bg-graphite-900/60 p-3 space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-xs">
            <span className="text-graphite-700 dark:text-graphite-300 flex items-center gap-1.5">
              <BrainCircuit className="h-3.5 w-3.5 text-graphite-500 dark:text-graphite-400" />
              Reasoning View
            </span>
            <span className="rounded-full bg-graphite-900 dark:bg-white text-white dark:text-graphite-950 px-2 py-0.5 text-[10px] font-mono font-bold">
              Active
            </span>
          </div>
        </div>
      </div>

      {/* System Actions */}
      <div className="space-y-2 pt-2 border-t border-black/10 dark:border-white/10 text-xs">
        <button
          type="button"
          onClick={() => {
            if (onClearHistory) onClearHistory()
            setMobileSidebarOpen(false)
          }}
          className="flex w-full items-center gap-2 rounded-xl border border-black/10 dark:border-white/10 bg-white/50 dark:bg-graphite-900/40 px-3 py-2 text-graphite-700 dark:text-graphite-300 hover:text-graphite-950 dark:hover:text-white hover:border-black/20 dark:hover:border-white/20 transition-all shadow-sm"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Clear Chat History</span>
        </button>
        <button
          type="button"
          onClick={() => {
            if (onResetStore) onResetStore()
            setMobileSidebarOpen(false)
          }}
          className="flex w-full items-center gap-2 rounded-xl border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-rose-700 dark:text-rose-300 hover:bg-rose-500/20 transition-all"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>Reset Vector Store</span>
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile Drawer Overlay */}
      {mobileSidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <div className="glass-panel relative w-[280px] max-w-[85vw] h-full shadow-2xl z-50 flex flex-col">
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Desktop Docked Sidebar */}
      {sidebarCollapsed ? (
        <div className="hidden lg:flex glass-panel rounded-2xl flex-shrink-0 flex-col items-center justify-between p-3 w-[60px] h-full transition-all duration-300">
          <div className="flex flex-col items-center gap-4 pt-2 text-graphite-500 dark:text-graphite-400">
            <Database size={18} />
            <FileText size={18} />
            <Sliders size={18} />
          </div>
          <button
            type="button"
            onClick={toggleSidebar}
            className="magnetic-target glass-panel rounded-full p-2 hover:scale-105 transition-transform text-graphite-600 dark:text-graphite-300 hover:text-graphite-950 dark:hover:text-white"
            title="Expand sidebar"
          >
            <PanelLeftOpen size={18} />
          </button>
        </div>
      ) : (
        <aside className="hidden lg:flex glass-panel rounded-2xl flex-shrink-0 flex-col justify-between w-[280px] h-full transition-all duration-300 overflow-y-auto shadow-xl">
          {sidebarContent}
        </aside>
      )}
    </>
  )
}
