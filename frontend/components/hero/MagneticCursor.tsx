"use client"

import React, { useEffect } from "react"
import { motion, useMotionValue, useSpring } from "framer-motion"

export function MagneticCursor() {
  const mouseX = useMotionValue(-100)
  const mouseY = useMotionValue(-100)

  const springConfig = { damping: 28, stiffness: 280, mass: 0.5 }
  const cursorX = useSpring(mouseX, springConfig)
  const cursorY = useSpring(mouseY, springConfig)

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX)
      mouseY.set(e.clientY)
    }

    window.addEventListener("mousemove", handleMouseMove)
    return () => window.removeEventListener("mousemove", handleMouseMove)
  }, [mouseX, mouseY])

  return (
    <motion.div
      style={{
        left: cursorX,
        top: cursorY,
      }}
      className="pointer-events-none fixed -translate-x-1/2 -translate-y-1/2 z-50 hidden md:block"
    >
      {/* Outer White Glow Ring */}
      <div className="h-8 w-8 rounded-full border border-white/30 bg-white/5 backdrop-blur-sm shadow-[0_0_20px_rgba(255,255,255,0.25)]" />
      {/* Inner Dot */}
      <div className="absolute top-1/2 left-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)]" />
    </motion.div>
  )
}
