export type Role = "user" | "assistant" | "ai"

export interface Message {
  id: string
  role: Role
  content: string
  timestamp: string
  sources?: string[]
  retrievedDocs?: RetrievedDoc[]
  reasoning?: AgentReasoning
  isStreaming?: boolean
}


export interface UploadedFile {
  id: string
  name: string
  size: string
  type: "pdf" | "txt" | "csv"
  chunksCount: number
  status: "uploading" | "processing" | "ready" | "error"
}

export interface AgentReasoning {
  retrieved: boolean
  numDocs: number
  docSources: string[]
  decisionReason?: string
}

export interface RetrievedDoc {
  id: string
  source: string
  snippet: string
  score?: number
  pageNumber?: number
}

