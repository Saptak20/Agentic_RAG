# CODE EXPLANATIONS - Key Components

## 1. Agent Decision Logic (`agent/tools.py`)

### How the Agent Decides to Retrieve

```python
def should_retrieve(self, query, conversation_history=""):
    # Step 1: Check for question keywords
    keywords = ["what", "how", "explain", "describe", "tell", "define"]
    query_lower = query.lower()
    has_keywords = any(kw in query_lower for kw in keywords)
    
    # Step 2: Check if it's first message or follow-up
    is_followup = len(conversation_history) > 0
    
    # Step 3: Make decision
    should_retrieve = has_keywords or not is_followup
    
    return should_retrieve
```

**Logic:**
- Query like "What is ML?" → HAS keywords → RETRIEVE
- Query like "Thanks!" → NO keywords, is followup → DON'T retrieve
- First message always retrieves if it has keywords

**You can modify this logic!** Make it more sophisticated:
```python
# Example: Always retrieve on first message
def should_retrieve(self, query, conversation_history=""):
    return len(conversation_history) == 0
```

---

## 2. Agent Processing Loop (`agent/agent.py`)

### The Heart of the System

```python
def process_query(self, user_input, use_retrieval=True):
    # 1. Add user message to memory
    self.memory.add_message("user", user_input)
    
    # 2. Decide: should we retrieve?
    should_retrieve = self.tools.should_retrieve(
        user_input, 
        self.memory.get_formatted_history()
    )
    
    # 3. Retrieve if needed
    retrieved_docs = []
    context = ""
    if should_retrieve and use_retrieval:
        context, retrieved_docs = self.tools.retrieve_documents(user_input, k=5)
    
    # 4. Prepare prompt with context and history
    history = self.memory.get_formatted_history()
    
    # 5. Call LLM
    response = self.llm.invoke(
        self.prompt.format_prompt(
            context=context if context else "No documents retrieved.",
            history=history,
            user_input=user_input
        )
    )
    
    # 6. Store response in memory
    assistant_response = response.content
    self.memory.add_message("assistant", assistant_response)
    
    # 7. Return results
    return assistant_response, retrieved_docs, reasoning
```

**Flow:**
```
Input: "What is ML?"
  ↓
Add to memory
  ↓
Check: should_retrieve? → YES (has "what")
  ↓
Retrieve top 5 docs
  ↓
Format prompt: [context] + [history] + [question]
  ↓
Call Gemini
  ↓
Get response
  ↓
Add to memory
  ↓
Return (response, docs, reasoning)
```

---

## 3. Vector Store Search (`rag/vector_store.py`)

### How Documents Are Retrieved

```python
def search(self, query, k=5):
    if self.vector_store is None:
        return []
    
    # 1. Compute embedding of query
    query_embedding = embeddings.embed_query(query)
    
    # 2. Find k most similar documents using ChromaDB
    results = self.vector_store.similarity_search(query, k=k)
    
    # 3. Return documents
    return results
```

**What happens internally:**
```
Query: "What is Python?"
  ↓
Generate embedding (768-dim vector)
  ↓
Compare with all stored embeddings
  ↓
Sort by similarity (cosine distance)
  ↓
Return top 5 most similar
  ↓
Result: Chunks about Python, sorted by relevance
```

**Example distances:**
- Python chunk: 0.92 (very similar) ✓
- ML chunk: 0.65 (somewhat similar)
- Random text: 0.25 (very different)

---

## 4. Document Chunking (`rag/ingestion.py`)

### Why We Split Documents

```python
# Split text into chunks
self.text_splitter = RecursiveCharacterTextSplitter(
    chunk_size=500,       # Each chunk ~500 tokens
    chunk_overlap=100     # 100 tokens overlap
)

chunks = self.text_splitter.split_text(text)
```

**Why this matters:**

Without chunking:
```
Input: Entire 50-page document
Embedding: Single huge vector
Search: Too general, poor relevance
```

With chunking:
```
Input: Split into 100 chunks of 500 tokens each
Embedding: 100 specific vectors
Search: Finds exact relevant sections
```

**Example:**
```
Original page:
"Python is a language. ML uses algorithms. Data science uses Python and stats."

After chunking:
Chunk 1: "Python is a language. ML uses algorithms."
Chunk 2: "ML uses algorithms. Data science uses Python and stats."
```

Note the overlap! Prevents cutting sentences.

---

## 5. Conversation Memory (`agent/memory.py`)

### How Multi-Turn Works

```python
class ConversationMemory:
    def __init__(self, max_history=10):
        self.history = deque(maxlen=10)
    
    def add_message(self, role, content):
        self.history.append({
            "role": role,
            "content": content,
            "timestamp": datetime.now()
        })
    
    def get_formatted_history(self):
        formatted = ""
        for msg in self.history:
            formatted += f"{msg['role'].upper()}: {msg['content']}\n"
        return formatted
```

**Example flow:**
```
Turn 1:
  User: "What is ML?"
  Memory: ["user: What is ML?"]
  Agent retrieves + answers about ML
  Memory: ["user: What is ML?", "assistant: ML is..."]

Turn 2:
  User: "Tell me about supervised learning"
  Memory: ["user: What is ML?", "assistant: ML is...", 
           "user: Tell me about supervised..."]
  Context includes: Previous conversation about ML!
  Agent: "You asked about ML. Supervised learning is a type of ML where..."

Turn 3:
  User: "Give an example"
  Memory includes Turn 1 & 2
  Agent: "Here's a supervised learning example..."
```

This context enables understanding of follow-ups!

---

## 6. Streamlit UI Flow (`app.py`)

### How the UI Works

```python
def main():
    # 1. Initialize
    SessionStateManager.initialize_session(st.session_state)
    
    # 2. Sidebar controls
    show_reasoning = UIComponents.render_sidebar()
    
    # 3. Left panel: Document upload
    uploaded_files = st.file_uploader(...)
    if uploaded_files:
        for file in uploaded_files:
            process_uploaded_file(file, vector_store)
    
    # 4. Right panel: Chat
    for message in st.session_state.messages:
        UIComponents.render_message(...)
    
    user_input = st.chat_input("Ask question...")
    if user_input:
        # Process query
        response, docs, reasoning = agent.process_query(user_input)
        
        # Display response
        st.chat_message("assistant").write(response)
        
        # Show documents if retrieved
        UIComponents.render_retrieved_docs(docs)
        
        # Show reasoning if enabled
        if show_reasoning:
            UIComponents.render_reasoning(reasoning)
```

**UI Architecture:**
```
┌─────────────────────────────────────────┐
│ Sidebar (Controls)                      │
│ ├─ Show Reasoning (toggle)              │
│ ├─ Clear Chat (button)                  │
│ └─ Info (text)                          │
└─────────────────────────────────────────┘
┌──────────────┬──────────────────────────┐
│ Documents    │ Chat                     │
│ (left)       │ (right)                  │
│              │                          │
│ Upload ▼     │ Messages ↕              │
│ Process ►    │ Input □                 │
└──────────────┴──────────────────────────┘
```

---

## 7. Prompt Engineering (`agent/agent.py`)

### The System Prompt

```python
system_template = """You are a helpful AI assistant with access to a knowledge base.

Your decision-making process:
1. Analyze the user question
2. Decide: Should I retrieve documents or answer from my knowledge?
3. If retrieving: Use the retrieved context to answer
4. If generating: Provide a direct answer based on your training

Guidelines:
- For factual questions about uploaded documents, retrieve and cite sources
- For general questions, you can answer directly
- Always be accurate and cite sources when using retrieved documents
- If unsure, acknowledge it
- Keep responses concise and helpful

Retrieved Context (if available):
{context}

Conversation History:
{history}"""
```

**Why each part matters:**

| Part | Purpose |
|------|---------|
| Role definition | Tells LLM what it is |
| Decision process | Explains thinking |
| Guidelines | Sets rules |
| Context | Provides knowledge |
| History | Enables continuity |

**When LLM sees this prompt with values:**
```
You are a helpful AI assistant...

Retrieved Context:
[Chunk 1 from document about ML]
[Chunk 2 from document about ML]

Conversation History:
USER: What is ML?
ASSISTANT: ML is a subset of AI...

User: Tell me more about supervised learning
Assistant: [LLM generates informed response using context]
```

---

## 8. File Upload Handling (`utils/file_handler.py`)

### Document Upload Flow

```python
@staticmethod
def save_upload(uploaded_file):
    # 1. Get file extension
    file_ext = Path(file_name).suffix.lower()
    
    # 2. Validate format
    if file_ext not in {".pdf", ".txt", ".csv"}:
        raise ValueError("Unsupported format")
    
    # 3. Create temp directory
    os.makedirs("./temp_uploads", exist_ok=True)
    
    # 4. Save file
    file_path = os.path.join("./temp_uploads", file_name)
    with open(file_path, "wb") as f:
        f.write(uploaded_file.getbuffer())
    
    return file_path
```

**Flow:**
```
User uploads file.pdf
  ↓
Validate: Is it PDF/TXT/CSV? → YES
  ↓
Save to ./temp_uploads/file.pdf
  ↓
Pass path to document loader
  ↓
Load + chunk + embed
  ↓
Add to vector store
  ↓
Delete temp file
  ↓
Done!
```

---

## 9. Configuration Management (`config.py`)

### Single Source of Truth

```python
# All settings in one place
LLM_MODEL = "gemini-pro"
EMBEDDING_MODEL = "models/embedding-001"
VECTOR_STORE_PATH = "./data/vector_store"
CHUNK_SIZE = 500
CHUNK_OVERLAP = 100
AGENT_TEMPERATURE = 0.7
MAX_TOKENS = 1024
```

**Why centralized config?**
- Change one value, affects everywhere
- Easy to understand system parameters
- No magic numbers scattered in code
- Easy to test different values

**To tune system:**
```python
# More creative responses
AGENT_TEMPERATURE = 0.9  # was 0.7

# Longer responses
MAX_TOKENS = 2048  # was 1024

# More granular chunks
CHUNK_SIZE = 300  # was 500

# More context overlap
CHUNK_OVERLAP = 150  # was 100
```

Restart app and changes apply globally!

---

## 10. Error Handling Pattern

### Safe API Calls

```python
def process_query(self, user_input, use_retrieval=True):
    try:
        # Retrieval
        context, retrieved_docs = self.tools.retrieve_documents(...)
    except Exception as e:
        context = ""
        retrieved_docs = []
    
    try:
        # LLM call
        response = self.llm.invoke(...)
    except Exception as e:
        response = f"Error: {str(e)}"
    
    return response, retrieved_docs, reasoning
```

**Pattern:**
```
try:
    # risky operation
except Exception as e:
    # graceful fallback
    return default_value
```

This prevents crashes from API timeouts, invalid inputs, etc.

---

## 11. Testing Strategy (`test_system.py`)

### Test Each Component

```python
def test_agent():
    agent = SingleAgent()
    response, docs, reasoning = agent.process_query("Hello!", 
                                                     use_retrieval=False)
    if response and len(response) > 0:
        print("✓ Agent working")
        return True
```

**Test progression:**
1. Config loads → Basic setup works
2. Embeddings work → Model available
3. Ingestion works → Can load files
4. Vector store works → Storage OK
5. Retriever works → Search works
6. Memory works → History tracking
7. Tools work → LLM accessible
8. Agent works → Full system works

If any fails, you know what's broken!

---

## 12. Session Management (`utils/session_manager.py`)

### Streamlit State Persistence

```python
@staticmethod
def initialize_session(session_state):
    if "messages" not in session_state:
        session_state.messages = []
    
    if "agent" not in session_state:
        session_state.agent = None
    
    if "vector_store_ready" not in session_state:
        session_state.vector_store_ready = False
```

**Why needed:**
- Streamlit reruns entire script on input
- Session state preserves variables
- Without it, chat history would disappear!

**Example:**
```
User types message
  ↓
Streamlit reruns script
  ↓
session_state.messages persists (not cleared!)
  ↓
Chat history appears
  ↓
New message added
  ↓
Display updated chat
```

---

## KEY TAKEAWAY

**Each module has ONE job:**

| Module | Job |
|--------|-----|
| `app.py` | Orchestrate UI |
| `agent/agent.py` | Make decisions |
| `agent/tools.py` | Provide tools to agent |
| `agent/memory.py` | Remember conversations |
| `rag/ingestion.py` | Load documents |
| `rag/embeddings.py` | Convert to vectors |
| `rag/vector_store.py` | Store & search vectors |
| `rag/retriever.py` | Format retrieved docs |
| `utils/*` | Helper functions |

**Together they create a complete system!**

---

## MODIFY & EXPERIMENT

Now that you understand the code:

1. **Change decision logic** → `agent/tools.py`
2. **Change chunk size** → `config.py`
3. **Change prompt** → `agent/agent.py`
4. **Add new tool** → `agent/tools.py`
5. **Change UI layout** → `app.py`
6. **Add new document type** → `rag/ingestion.py`

Each change will have immediate effect. This is how you learn!

---

**Happy coding! You now understand every line!** 🚀
