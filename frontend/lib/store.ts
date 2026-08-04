import { create } from "zustand"

interface AppState {
  sidebarCollapsed: boolean
  toggleSidebar: () => void
  mobileSidebarOpen: boolean
  toggleMobileSidebar: () => void
  setMobileSidebarOpen: (open: boolean) => void
  commandPaletteOpen: boolean
  toggleCommandPalette: () => void
  setCommandPaletteOpen: (open: boolean) => void
  theme: "dark" | "light"
  toggleTheme: () => void
  setTheme: (theme: "dark" | "light") => void
}

const getInitialTheme = (): "dark" | "light" => {
  if (typeof window !== "undefined") {
    const saved = localStorage.getItem("agentic_rag_theme")
    if (saved === "dark" || saved === "light") {
      return saved
    }
  }
  return "light" // Default to Light Mode when no saved preference exists
}

export const useAppStore = create<AppState>((set) => ({
  sidebarCollapsed: false,
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  mobileSidebarOpen: false,
  toggleMobileSidebar: () => set((state) => ({ mobileSidebarOpen: !state.mobileSidebarOpen })),
  setMobileSidebarOpen: (open: boolean) => set({ mobileSidebarOpen: open }),
  commandPaletteOpen: false,
  toggleCommandPalette: () => set((state) => ({ commandPaletteOpen: !state.commandPaletteOpen })),
  setCommandPaletteOpen: (open: boolean) => set({ commandPaletteOpen: open }),
  theme: getInitialTheme(),
  toggleTheme: () =>
    set((state) => {
      const nextTheme = state.theme === "dark" ? "light" : "dark"
      if (typeof window !== "undefined") {
        localStorage.setItem("agentic_rag_theme", nextTheme)
      }
      return { theme: nextTheme }
    }),
  setTheme: (theme: "dark" | "light") => {
    if (typeof window !== "undefined") {
      localStorage.setItem("agentic_rag_theme", theme)
    }
    set({ theme })
  },
}))
