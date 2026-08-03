# Project Handoff: Agentic RAG Creation

This document is a complete handoff for another AI coding assistant. It summarizes the project purpose, architecture, file responsibilities, implementation status, remaining work, runtime requirements, and known issues so development can continue without rereading the entire codebase.

## 1. Project Objective

Build a beginner-friendly, single-agent Retrieval-Augmented Generation (RAG) application in Streamlit that lets a user upload documents, store them in a local vector database, and ask Gemini-powered questions that may or may not retrieve document context before answering.

The intended behavior is:

- Accept PDF, TXT, and CSV uploads.
- Split uploaded text into chunks.
- Embed chunks with Gemini embeddings.
- Store chunks in ChromaDB locally.
- Let a single agent decide whether retrieval is needed.
- Generate answers with Gemini using retrieved context plus short conversation history.
- Show retrieved sources and optional reasoning in the UI.

## 2. Overall Architecture

The architecture is intentionally small and modular.

1. `app.py` is the Streamlit entry point and UI orchestrator.
2. `utils/` contains upload handling, session-state helpers, and reusable UI rendering helpers.
3. `rag/` contains ingestion, embeddings, vector store management, and retrieval logic.
4. `agent/` contains the reasoning layer, retrieval decision heuristic, and memory.
5. `config.py` centralizes environment and runtime constants.

High-level flow:

1. User uploads documents in Streamlit.
2. `utils.file_handler.FileHandler` saves each upload into a temp folder.
3. `rag.ingestion.DocumentLoader` reads and chunks the file.
4. `rag.vector_store.VectorStoreManager` embeds and stores the chunks in Chroma.
5. User asks a question in chat.
6. `agent.agent.SingleAgent` decides whether to retrieve using `agent.tools.AgentTools.should_retrieve()`.
7. If retrieval is needed, `rag.retriever.Retriever` fetches top-k similar chunks.
8. Gemini generates the final answer with context and history.
9. Streamlit displays the answer, optional retrieved docs, and optional reasoning.

## 3. Folder Structure

```text
Agentic_RAG_Creation/
├── app.py
├── config.py
├── requirements.txt
├── .env.example
├── .gitignore
├── render.yaml
├── README.md
├── QUICKSTART.md
├── SETUP.md
├── TROUBLESHOOTING.md
├── PROJECT_SUMMARY.md
├── IMPLEMENTATION_NOTES.md
├── CODE_EXPLANATIONS.md
├── test_system.py
├── PROJECT_HANDOFF.md
├── agent/
├── rag/
├── utils/
└── data/
```

Local/generated items may exist during development, but they are not part of the intended source-of-truth repository content:

- `.env`
- `__pycache__/`
- `temp_uploads/`
- `data/vector_store/`

## 4. Purpose of Every File

### Root files

- `app.py`: Main Streamlit application. Handles page setup, file upload, processing, chat input, response display, retrieved docs display, and reasoning display.
- `config.py`: Loads `.env`, validates `GOOGLE_API_KEY`, and defines model and vector-store constants.
- `requirements.txt`: Python dependencies for the app.
- `.env.example`: Template showing the required environment variable(s), currently `GOOGLE_API_KEY`.
- `.gitignore`: Prevents committing caches, envs, temp uploads, vector stores, and editor artifacts.
- `render.yaml`: Render deployment config for a Streamlit web service.
- `README.md`: Main project overview and usage guide.
- `QUICKSTART.md`: Short setup/run guide.
- `SETUP.md`: More detailed setup guide.
- `TROUBLESHOOTING.md`: Common runtime and setup problems.
- `PROJECT_SUMMARY.md`: High-level project summary and structure.
- `IMPLEMENTATION_NOTES.md`: Architecture and implementation deep dive.
- `CODE_EXPLANATIONS.md`: Module-level explanation of important code paths.
- `test_system.py`: End-to-end component verification script.
- `PROJECT_HANDOFF.md`: This document.

### `agent/`

- `agent/__init__.py`: Empty package initializer.
- `agent/agent.py`: Main agent orchestration. Handles memory, retrieval decision, prompt assembly, Gemini invocation, and returns response plus reasoning metadata.
- `agent/tools.py`: Retrieves docs and decides whether retrieval should happen. Also creates the Gemini chat model.
- `agent/memory.py`: Conversation history storage and formatting.

### `rag/`

- `rag/__init__.py`: Empty package initializer.
- `rag/embeddings.py`: Creates Gemini embeddings client.
- `rag/ingestion.py`: Loads PDF/TXT/CSV files and splits text into chunks.
- `rag/vector_store.py`: Creates, loads, writes, searches, and clears the local Chroma store.
- `rag/retriever.py`: Retrieves similar chunks and formats them as context.

### `utils/`

- `utils/__init__.py`: Empty package initializer.
- `utils/file_handler.py`: Saves uploads to temp files and validates supported formats.
- `utils/session_manager.py`: Initializes Streamlit session state and clears chat history.
- `utils/ui_components.py`: Renders chat messages, retrieved docs, reasoning, and the sidebar.

### `data/`

- `data/sample_ml.txt`: Sample machine-learning source document.
- `data/sample_python.txt`: Sample Python source document.

## 5. Which Modules Are Complete

These are functionally implemented and usable as-is:

- `config.py`
- `agent/memory.py`
- `rag/embeddings.py`
- `rag/ingestion.py`
- `rag/retriever.py`
- `utils/file_handler.py`
- `utils/session_manager.py`
- `utils/ui_components.py`

Notes:

- `rag/ingestion.py` has been hardened for encoding fallback and safer CSV reading.
- These modules are complete in the sense that they provide their intended functionality without requiring additional files.

## 6. Which Modules Are Partially Complete

These work, but still have limitations or known issues:

- `app.py`
  - The UI and control flow exist.
  - The app is still a simple prototype, not a polished production UI.
  - It relies on session state and assumes the vector store is ready after document processing.
- `agent/tools.py`
  - Retrieval decision logic is heuristic-only (`should_retrieve()` checks keywords/history).
  - No real tool-calling graph or advanced planner exists yet.
- `agent/agent.py`
  - Core chat flow works.
  - Prompting is simple and does not yet enforce advanced citations or structured tool use.
  - `MAX_TOKENS` from config is currently not wired into the model call.
- `rag/vector_store.py`
  - Core persistence and search work.
  - `clear()` can hit a Windows file-lock issue if Chroma still holds files open.
  - Explicit `persist()` now emits a deprecation warning in newer Chroma versions.
- `test_system.py`
  - Good for smoke testing, but it depends on live Gemini access and current environment state.
  - It is not yet split cleanly into offline and online test phases.

## 7. Which Modules Are Not Started

There are no major runtime modules that are truly unstarted. The only intentionally empty modules are the package initializers:

- `agent/__init__.py`
- `rag/__init__.py`
- `utils/__init__.py`

These are normal and do not need implementation.

## 8. Current Implementation Status

Current state as of this handoff:

- The app structure is in place and the main execution flow exists.
- Document ingestion works and now handles more TXT/CSV edge cases.
- Vector-store creation/search works, but cleanup is still fragile on Windows.
- The agent can answer with or without retrieval.
- Conversation memory works.
- The repository has documentation and deployment config.
- Workspace-level mitigation for noisy folders has already been applied in VS Code settings, but that is outside the source code and should not be changed further unless explicitly requested.

Important current limitations:

- A full end-to-end smoke run can still fail on environment-specific issues.
- Chroma cleanup on Windows may fail with a file lock when clearing the store.
- Some dependencies are implicit through transitive imports rather than explicitly pinned in `requirements.txt`.

## 9. Remaining TODOs in Order

Recommended order for the next assistant:

1. Fix `rag/vector_store.py` cleanup so `clear()` closes/releases Chroma safely before deleting files.
2. Remove or gate the deprecated `persist()` usage in `rag/vector_store.py` if the Chroma version does not need it.
3. Improve `agent/tools.py` retrieval selection heuristics so obvious non-retrieval prompts do not hit the vector store unnecessarily.
4. Improve `agent/agent.py` prompt construction to better use retrieved context, possibly with clearer source citation formatting.
5. Decide whether `MAX_TOKENS` should be wired into the Gemini call and whether the chosen model wrapper supports it directly.
6. Re-run `test_system.py` in the active `ai` environment after each dependency-sensitive change.
7. Verify the Streamlit app end-to-end with the sample documents.
8. Revisit `requirements.txt` and add any missing explicit runtime dependencies if they are still absent.
9. Polish README/deployment guidance only after runtime behavior is stable.

## 10. Required Dependencies

Current `requirements.txt` lists:

- `langchain>=0.1.0`
- `langchain-google-genai>=2.0.0`
- `google-generativeai>=0.3.0`
- `python-dotenv>=1.0.0`
- `chromadb>=0.4.10`
- `streamlit>=1.28.0`
- `PyPDF2>=3.0.1`
- `pydantic>=2.5.0`
- `requests>=2.31.0`

Additional packages that are effectively required by the current code path or its transitive imports:

- `langchain-community`
- `numpy`

Notes:

- `langchain_community.vectorstores.Chroma` is used directly in `rag/vector_store.py`.
- The active `ai` Conda environment currently has `numpy` installed and the vector-store import works there.
- If another environment is used, these packages must be present for the vector store path to work.

## 11. Environment Variables

Currently required:

- `GOOGLE_API_KEY`

Behavior:

- `config.py` loads `.env` using `python-dotenv`.
- If `GOOGLE_API_KEY` is missing, `config.py` raises immediately.
- `.env.example` contains a placeholder example value.

Possible future variables, if needed later:

- A separate model name override
- A vector store path override
- A Streamlit-specific deployment config override

At present, only `GOOGLE_API_KEY` is required by the code.

## 12. Database / Vector Store Design

### Storage backend

- Local ChromaDB persistence at `./data/vector_store`

### Data model

Each uploaded file is split into chunks, and each chunk is stored as one vector entry with metadata.

Typical metadata:

- `source`: original uploaded filename

### Embeddings

- Gemini embeddings from `models/embedding-001`

### Write behavior

1. If the persist directory does not exist, it is created.
2. If a Chroma store already exists, it is loaded.
3. Otherwise, a new store is created when documents are first added.
4. Chunks are stored with metadata.

### Search behavior

- `similarity_search(query, k=5)` returns the top-k nearest chunks.
- The retriever converts those chunks into a formatted context string for the agent.

### Known design issue

- Clearing the store on Windows can fail if Chroma still has open file handles.

## 13. Retrieval Pipeline

End-to-end retrieval flow:

1. User uploads a PDF/TXT/CSV file.
2. `FileHandler.save_upload()` writes it to `./temp_uploads`.
3. `DocumentLoader.load_document()` reads the file.
4. `DocumentLoader.split_text()` chunk-splits the text.
5. `VectorStoreManager.add_documents()` stores chunks in Chroma with metadata.
6. User asks a question.
7. `SingleAgent.process_query()` calls `AgentTools.should_retrieve()`.
8. If retrieval is requested and retrieval is enabled, `Retriever.get_relevant_context()` runs.
9. `VectorStoreManager.search()` performs top-k similarity search.
10. `Retriever.format_context()` formats the retrieved chunks for the prompt.
11. The agent sends the prompt to Gemini.
12. The response plus reasoning is returned to Streamlit.

## 14. Agent Workflow

`agent/agent.py` workflow:

1. Add the user message to memory.
2. Decide whether retrieval should happen using `AgentTools.should_retrieve()`.
3. If retrieval is enabled and needed, fetch document context.
4. Read the conversation history from memory.
5. Build the system + human prompt.
6. Call Gemini through `ChatGoogleGenerativeAI`.
7. Store the assistant response back into memory.
8. Return:
   - response text
   - retrieved documents
   - reasoning summary

Current decision heuristic in `agent/tools.py`:

- Retrieves for keyword-heavy question prompts.
- Skips retrieval for some follow-ups or casual inputs.

Important limitation:

- This is not a formal multi-step agent planner; it is a single-agent heuristic wrapper around retrieval and generation.

## 15. How the Application Starts

Startup sequence:

1. Run `streamlit run app.py`.
2. Streamlit loads `app.py`.
3. `sys.path` is updated to include the project root.
4. `SessionStateManager.initialize_session()` sets up chat state.
5. The sidebar, upload pane, and chat pane are rendered.
6. `initialize_agent()` lazily creates `SingleAgent()` when chat is first used.
7. If the user uploads documents, the upload pipeline creates or updates the local vector store.
8. If the user submits a question, the agent processes it and renders the answer.

## 16. How to Run the Project

### Local setup

Use the existing Conda environment named `ai`.

```powershell
conda activate ai
pip install -r requirements.txt
```

Create a local `.env` file from `.env.example` and set `GOOGLE_API_KEY`.

### Run Streamlit

```powershell
conda activate ai
streamlit run app.py
```

### Run component verification

```powershell
conda activate ai
python test_system.py
```

### Run module-level smoke checks

- `python rag/ingestion.py`
- `python rag/vector_store.py`
- `python agent/agent.py`

Note:

- These module checks may still depend on a valid API key and the active environment.

## 17. Known Bugs

1. `rag/vector_store.py` `clear()` can fail on Windows with `WinError 32` because Chroma may still hold files open.
2. `rag/vector_store.py` calling `.persist()` can emit a Chroma deprecation warning in newer versions.
3. `requirements.txt` does not explicitly list every transitive dependency currently used by the code path, especially `langchain-community` and `numpy`.
4. `agent/tools.py` uses a simple heuristic instead of a more robust agent decision system.
5. `agent/agent.py` does not yet use `MAX_TOKENS` from config in a meaningful way.
6. `test_system.py` is tied to live Gemini access and can fail when the key is missing or quota is unavailable.
7. The UI is functional but still basic; it is not a polished final showcase UI yet.

## 18. Suggested Implementation Order

If another assistant continues, the safest order is:

1. Fix `rag/vector_store.py` cleanup behavior on Windows.
2. Remove deprecated Chroma persistence usage if it is no longer needed.
3. Stabilize `requirements.txt` so all required runtime packages are explicit.
4. Improve agent retrieval heuristics in `agent/tools.py`.
5. Improve prompt quality and source citation in `agent/agent.py`.
6. Run `test_system.py` and the app end-to-end.
7. Only after runtime stability, polish UI and deployment details.

## 19. Testing Checklist

Run these checks after changes:

- `python test_system.py`
- `python rag/ingestion.py`
- `python rag/vector_store.py`
- `python agent/agent.py`
- `streamlit run app.py`

Functional checks:

- Upload `sample_ml.txt` and `sample_python.txt`.
- Confirm document processing succeeds.
- Ask a factual question and confirm retrieval happens.
- Ask a casual greeting and confirm the agent can answer without retrieval.
- Confirm retrieved documents are displayed.
- Confirm the reasoning panel works when enabled.
- Restart the app and confirm the vector store is reused.

Edge-case checks:

- TXT file with non-UTF-8 encoding.
- CSV with BOM or empty cells.
- No documents uploaded yet.
- Missing `.env` file / missing API key.
- Windows vector store cleanup after use.

## 20. Deployment Checklist

### Render

The repo already contains `render.yaml`. Before deploying:

- Verify `GOOGLE_API_KEY` is set in Render environment variables.
- Verify the build command installs dependencies from `requirements.txt`.
- Verify the start command is still `streamlit run app.py --server.address 0.0.0.0 --server.port $PORT`.
- Verify any missing Python dependencies are added explicitly before deployment.
- Test the app locally one more time in the same environment used for deployment.

### Vercel

Vercel is not the best fit for this project as-is because:

- The project is a Python Streamlit app, not a static frontend.
- It expects a long-running server process.
- ChromaDB persistence and Gemini-backed server logic are more naturally hosted on a Python-friendly platform.

Recommended platform:

- Render is the best match from the current setup.

### Deployment validation steps

1. Confirm the app starts locally with the production-like environment.
2. Confirm `GOOGLE_API_KEY` is set in the host environment.
3. Confirm document upload and retrieval work.
4. Confirm the vector store directory persists correctly in the deployment environment.
5. Confirm the host can write to the Chroma persistence path.

## Final Notes for the Next Assistant

- Do not change VS Code settings further unless explicitly asked.
- Do not modify project source files unless you are continuing development intentionally.
- The next most important technical issue to fix in code is the Windows cleanup behavior in `rag/vector_store.py`.
- The next most important project-quality issue is making dependency requirements explicit and reliable.
