const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api"

export interface APIStatusResponse {
  status: string
  vector_store_ready: boolean
  docs_count: number
  chunks_count: number
  error?: string
}

export interface APIUploadResponse {
  success: boolean
  files_processed: { name: string; size: number; chunks: number }[]
  new_chunks: number
  docs_count: number
  chunks_count: number
  error?: string
}

export interface APIQueryResponse {
  response: string
  sources: string[]
  retrieved_docs: {
    id: string
    source: string
    snippet: string
    score: number
    pageNumber: number
  }[]
  reasoning: {
    retrieved: boolean
    num_docs: number
    doc_sources: string[]
  }
  error?: string
}

export async function fetchSystemStatus(): Promise<APIStatusResponse> {
  try {
    const res = await fetch(`${API_BASE_URL}/status`, { cache: "no-store" })
    if (!res.ok) throw new Error(`HTTP error ${res.status}`)
    return await res.json()
  } catch (err: any) {
    return {
      status: "offline",
      vector_store_ready: false,
      docs_count: 0,
      chunks_count: 0,
      error: err.message || "API server unavailable",
    }
  }
}

export async function uploadDocumentsToBackend(files: File[]): Promise<APIUploadResponse> {
  try {
    const formData = new FormData()
    files.forEach((file) => formData.append("files", file))

    const res = await fetch(`${API_BASE_URL}/upload`, {
      method: "POST",
      body: formData,
    })
    if (!res.ok) throw new Error(`Upload failed with status ${res.status}`)
    return await res.json()
  } catch (err: any) {
    return {
      success: false,
      files_processed: [],
      new_chunks: 0,
      docs_count: 0,
      chunks_count: 0,
      error: err.message || "Failed to upload documents to server",
    }
  }
}

export async function sendQueryToBackend(
  query: string,
  useRetrieval: boolean = true
): Promise<APIQueryResponse> {
  try {
    const res = await fetch(`${API_BASE_URL}/query`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, use_retrieval: useRetrieval }),
    })
    if (!res.ok) throw new Error(`Agent query failed with status ${res.status}`)
    return await res.json()
  } catch (err: any) {
    return {
      response: `Connection error: Unable to reach AI backend server (${err.message}). Please ensure api_server.py is running.`,
      sources: [],
      retrieved_docs: [],
      reasoning: { retrieved: false, num_docs: 0, doc_sources: [] },
      error: err.message,
    }
  }
}

export async function resetBackendSystem(): Promise<{ success: boolean; message?: string; error?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/reset`, { method: "POST" })
    if (!res.ok) throw new Error(`Reset failed with status ${res.status}`)
    return await res.json()
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}
