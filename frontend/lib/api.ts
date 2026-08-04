const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api"
).replace(/\/$/, "")

export interface APIStatusResponse {
  status: string
  vector_store_ready: boolean
  docs_count: number
  chunks_count: number
  error?: string
  rawErrorDetails?: string
}

export interface APIUploadResponse {
  success: boolean
  files_processed: { name: string; size: number; chunks: number }[]
  new_chunks: number
  docs_count: number
  chunks_count: number
  error?: string
  rawErrorDetails?: string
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
  rawErrorDetails?: string
}

export async function fetchSystemStatus(): Promise<APIStatusResponse> {
  const url = `${API_BASE_URL}/status`
  try {
    const res = await fetch(url, { cache: "no-store" })
    if (!res.ok) {
      let backendErrorMsg = `HTTP Error ${res.status}: ${res.statusText}`
      let rawDetails = ""
      try {
        const errJson = await res.json()
        if (errJson && (errJson.error || errJson.message)) {
          backendErrorMsg = errJson.error || errJson.message
        }
        rawDetails = JSON.stringify(errJson, null, 2)
      } catch {
        const text = await res.text()
        if (text) backendErrorMsg = text
        rawDetails = text
      }
      return {
        status: "offline",
        vector_store_ready: false,
        docs_count: 0,
        chunks_count: 0,
        error: backendErrorMsg,
        rawErrorDetails: rawDetails,
      }
    }
    return await res.json()
  } catch (err: any) {
    return {
      status: "offline",
      vector_store_ready: false,
      docs_count: 0,
      chunks_count: 0,
      error: err?.message || "Failed to connect to API server",
      rawErrorDetails: String(err),
    }
  }
}

export async function uploadDocumentsToBackend(files: File[]): Promise<APIUploadResponse> {
  const url = `${API_BASE_URL}/upload`
  console.log(`[API Upload] Starting upload of ${files.length} file(s) to ${url}`)
  files.forEach((f, i) =>
    console.log(`[API Upload] File ${i + 1}: ${f.name} (${f.size} bytes, type: ${f.type})`)
  )

  try {
    const formData = new FormData()
    files.forEach((file) => formData.append("files", file))

    const res = await fetch(url, {
      method: "POST",
      body: formData,
    })

    if (!res.ok) {
      let backendErrorMsg = `HTTP Upload Error ${res.status}: ${res.statusText}`
      let rawDetails = ""
      try {
        const errJson = await res.json()
        console.error(`[API Upload] Server returned JSON error response (Status ${res.status}):`, errJson)
        if (errJson && (errJson.error || errJson.message)) {
          backendErrorMsg = errJson.error || errJson.message
        }
        rawDetails = JSON.stringify(errJson, null, 2)
      } catch {
        const text = await res.text()
        console.error(`[API Upload] Server returned non-JSON error text (Status ${res.status}):`, text)
        if (text) backendErrorMsg = text
        rawDetails = text
      }

      return {
        success: false,
        files_processed: [],
        new_chunks: 0,
        docs_count: 0,
        chunks_count: 0,
        error: backendErrorMsg,
        rawErrorDetails: rawDetails,
      }
    }

    const data: APIUploadResponse = await res.json()
    console.log(`[API Upload] Success response from server:`, data)

    if (!data.success) {
      console.warn(`[API Upload] Server returned 200 OK but success is false:`, data.error)
    }

    return data
  } catch (err: any) {
    console.error(`[API Upload] Fetch exception caught during upload:`, err)
    return {
      success: false,
      files_processed: [],
      new_chunks: 0,
      docs_count: 0,
      chunks_count: 0,
      error: err?.message || "Network error while uploading documents to server",
      rawErrorDetails: String(err),
    }
  }
}

export async function sendQueryToBackend(
  query: string,
  useRetrieval: boolean = true
): Promise<APIQueryResponse> {
  const url = `${API_BASE_URL}/query`
  console.log(`[API Query] Sending prompt query to ${url}:`, query)

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, use_retrieval: useRetrieval }),
    })

    if (!res.ok) {
      let backendErrorMsg = `HTTP Query Error ${res.status}: ${res.statusText}`
      let rawDetails = ""
      try {
        const errJson = await res.json()
        console.error(`[API Query] Server returned JSON error response (Status ${res.status}):`, errJson)
        if (errJson && (errJson.error || errJson.message)) {
          backendErrorMsg = errJson.error || errJson.message
        }
        rawDetails = JSON.stringify(errJson, null, 2)
      } catch {
        const text = await res.text()
        console.error(`[API Query] Server returned non-JSON error text (Status ${res.status}):`, text)
        if (text) backendErrorMsg = text
        rawDetails = text
      }

      return {
        response: `Connection error: Unable to reach AI backend server (${backendErrorMsg}).`,
        sources: [],
        retrieved_docs: [],
        reasoning: { retrieved: false, num_docs: 0, doc_sources: [] },
        error: backendErrorMsg,
        rawErrorDetails: rawDetails,
      }
    }

    const data: APIQueryResponse = await res.json()
    console.log(`[API Query] Success response from server:`, data)
    return data
  } catch (err: any) {
    console.error(`[API Query] Fetch exception caught during query:`, err)
    return {
      response: `Connection error: Unable to reach AI backend server (${err?.message || "Network offline"}).`,
      sources: [],
      retrieved_docs: [],
      reasoning: { retrieved: false, num_docs: 0, doc_sources: [] },
      error: err?.message || "Failed to reach backend",
      rawErrorDetails: String(err),
    }
  }
}

export async function resetBackendSystem(): Promise<{
  success: boolean
  message?: string
  error?: string
  rawErrorDetails?: string
}> {
  const url = `${API_BASE_URL}/reset`
  console.log(`[API Reset] Sending reset request to ${url}`)

  try {
    const res = await fetch(url, { method: "POST" })
    if (!res.ok) {
      let backendErrorMsg = `HTTP Reset Error ${res.status}: ${res.statusText}`
      let rawDetails = ""
      try {
        const errJson = await res.json()
        if (errJson && (errJson.error || errJson.message)) {
          backendErrorMsg = errJson.error || errJson.message
        }
        rawDetails = JSON.stringify(errJson, null, 2)
      } catch {
        const text = await res.text()
        if (text) backendErrorMsg = text
        rawDetails = text
      }
      return { success: false, error: backendErrorMsg, rawErrorDetails: rawDetails }
    }

    const data = await res.json()
    console.log(`[API Reset] Success response:`, data)
    return data
  } catch (err: any) {
    console.error(`[API Reset] Fetch exception:`, err)
    return { success: false, error: err?.message || "Reset request failed", rawErrorDetails: String(err) }
  }
}
