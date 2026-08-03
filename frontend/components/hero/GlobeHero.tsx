"use client"

import React from "react"
import { motion } from "framer-motion"

export function GlobeHero() {
  return (
    <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none flex items-center justify-center">
      {/* Ambient Backdrop Gradients */}
      <div className="absolute h-[600px] w-[600px] rounded-full bg-zinc-800/10 blur-[140px]" />
      <div className="absolute h-[400px] w-[400px] rounded-full bg-white/5 blur-[100px]" />

      {/* Monochrome SVG 3D Globe Visualizer */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 0.25, scale: 1 }}
        transition={{ duration: 2, ease: "easeOut" }}
        className="relative flex items-center justify-center h-[550px] w-[550px]"
      >
        {/* Concentric Spherical Rings */}
        <div className="absolute inset-0 rounded-full border border-white/10 animate-[spin_60s_linear_infinite]" />
        <div className="absolute inset-8 rounded-full border border-dashed border-white/10 animate-[spin_40s_linear_infinite_reverse]" />
        <div className="absolute inset-20 rounded-full border border-white/5 animate-[spin_90s_linear_infinite]" />

        {/* Latitudes & Longitudes */}
        <svg
          className="h-full w-full text-white/20 stroke-current fill-none"
          viewBox="0 0 200 200"
        >
          <ellipse cx="100" cy="100" rx="90" ry="30" strokeWidth="0.5" />
          <ellipse cx="100" cy="100" rx="90" ry="60" strokeWidth="0.5" />
          <ellipse cx="100" cy="100" rx="30" ry="90" strokeWidth="0.5" />
          <ellipse cx="100" cy="100" rx="60" ry="90" strokeWidth="0.5" />
          <line x1="10" y1="100" x2="190" y2="100" strokeWidth="0.5" strokeDasharray="2 2" />
          <line x1="100" y1="10" x2="100" y2="190" strokeWidth="0.5" strokeDasharray="2 2" />
        </svg>

        {/* Ambient Orbiting Node Points */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 flex items-center justify-center"
        >
          <div className="h-2 w-2 rounded-full bg-white/60 shadow-[0_0_12px_rgba(255,255,255,0.8)] -translate-x-[220px]" />
          <div className="h-1.5 w-1.5 rounded-full bg-white/40 shadow-[0_0_8px_rgba(255,255,255,0.5)] translate-x-[180px] -translate-y-[80px]" />
        </motion.div>
      </motion.div>
    </div>
  )
}
