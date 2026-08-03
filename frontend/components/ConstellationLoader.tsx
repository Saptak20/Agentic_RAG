"use client"

import { motion } from "framer-motion"
import { useEffect, useState } from "react"

interface Node {
  id: number
  x: number
  y: number
}

export default function ConstellationLoader() {
  const [nodes, setNodes] = useState<Node[]>([])

  useEffect(() => {
    // Generate 16 nodes for the monochrome constellation animation
    const generatedNodes = Array.from({ length: 16 }).map((_, i) => ({
      id: i,
      x: 10 + (i % 8) * 11 + Math.random() * 6,
      y: 10 + Math.floor(i / 8) * 20 + Math.random() * 8,
    }))
    setNodes(generatedNodes)
  }, [])

  return (
    <div className="relative w-full h-20 flex items-center justify-center overflow-hidden">
      <svg className="absolute w-full h-full overflow-visible">
        {nodes.map((node, i) =>
          nodes.slice(i + 1, i + 4).map((otherNode, j) => (
            <motion.line
              key={`${i}-${j}`}
              x1={`${node.x}%`}
              y1={`${node.y}px`}
              x2={`${otherNode.x}%`}
              y2={`${otherNode.y}px`}
              stroke="currentColor"
              strokeWidth="0.5"
              className="text-graphite-300 dark:text-graphite-500"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: [0, 1, 0], opacity: [0, 0.4, 0] }}
              transition={{ duration: 3, repeat: Infinity, delay: (i + j) * 0.2 }}
            />
          ))
        )}
      </svg>
      {nodes.map((node) => (
        <motion.div
          key={node.id}
          className="absolute w-1.5 h-1.5 rounded-full bg-graphite-700 dark:bg-white shadow-[0_0_8px_rgba(255,255,255,0.6)]"
          style={{ left: `${node.x}%`, top: `${node.y}px` }}
          animate={{ scale: [1, 1.4, 1], opacity: [0.3, 0.9, 0.3] }}
          transition={{ duration: 2.5, repeat: Infinity, delay: node.id * 0.15 }}
        />
      ))}
    </div>
  )
}
