"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
  variant?: "default" | "hover" | "glowing"
  className?: string
}

export function GlassCard({
  children,
  variant = "default",
  className,
  ...props
}: GlassCardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border p-5 backdrop-blur-2xl transition-all duration-300",
        "bg-white/70 dark:bg-graphite-950/70 border-black/10 dark:border-white/10 shadow-xl text-graphite-900 dark:text-graphite-100",
        variant === "hover" && "hover:bg-white/90 dark:hover:bg-graphite-900/80 hover:border-black/20 dark:hover:border-white/20 hover:shadow-2xl hover:-translate-y-0.5",
        variant === "glowing" && "border-black/20 dark:border-white/25 shadow-2xl bg-white/85 dark:bg-graphite-950/85 shadow-black/10 dark:shadow-black/80",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}
