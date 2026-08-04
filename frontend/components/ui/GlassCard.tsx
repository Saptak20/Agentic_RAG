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
        "rounded-2xl border p-5 backdrop-blur-3xl transition-all duration-300",
        "bg-white/75 dark:bg-graphite-950/75 border-white/60 dark:border-white/10 text-graphite-900 dark:text-graphite-100",
        "shadow-[0_8px_32px_0_rgba(0,0,0,0.06)] dark:shadow-[0_16px_40px_0_rgba(0,0,0,0.6)]",
        "ring-1 ring-black/5 dark:ring-white/10",
        variant === "hover" && "hover:bg-white/90 dark:hover:bg-graphite-900/85 hover:border-white/80 dark:hover:border-white/20 hover:shadow-[0_16px_40px_0_rgba(0,0,0,0.12)] dark:hover:shadow-[0_24px_50px_0_rgba(0,0,0,0.8)] hover:-translate-y-0.5",
        variant === "glowing" && "border-white/80 dark:border-white/25 bg-white/90 dark:bg-graphite-950/90 shadow-[0_12px_36px_0_rgba(0,0,0,0.1)] dark:shadow-[0_20px_48px_0_rgba(0,0,0,0.85)]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}
