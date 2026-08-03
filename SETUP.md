# Agentic RAG Setup Instructions

## 📋 Prerequisites
- Python 3.10+
- Google Gemini API Key (get from: https://makersuite.google.com/app/apikey)

## 🚀 Quick Start

### 1. Clone/Download Project
```bash
cd Agentic_RAG_Creation
```

### 2. Use Existing Conda Environment
```bash
conda activate ai
```

### 3. Install Dependencies
```bash
pip install -r requirements.txt
```

### 4. Setup Environment Variables
```bash
# Copy .env.example to .env
cp .env.example .env

# Edit .env and add your Gemini API key
GOOGLE_API_KEY=your_actual_key_here
```

### 5. Run the Application
```bash
streamlit run app.py
```

The app will open in your browser at `http://localhost:8501`

---

## 📚 How to Use

### Step 1: Upload Documents
1. Go to **Document Management** panel (left side)
2. Click "Upload documents"
3. Select PDF, TXT, or CSV files
4. Click "Process Documents"

### Step 2: Ask Questions
1. In the **Chat Interface** (right side)
2. Type your question in the input box
3. Press Enter
4. Agent will:
   - Decide if retrieval is needed
   - Retrieve relevant documents
   - Generate answer with context
   - Show sources

### Step 3: Optional Features
- **Show Agent Reasoning**: Toggle to see decision-making process
- **Clear Chat History**: Reset conversation

---

## 📁 Project Structure

```
agentic_rag/
├── app.py                 # Main Streamlit app
├── config.py              # Configuration
├── requirements.txt       # Dependencies
├── .env                   # API keys (create from .env.example)
│
├── agent/                 # Agent components
│   ├── agent.py          # Main agent logic
│   ├── tools.py          # Agent tools & LLM setup
│   ├── memory.py         # Conversation memory
│
├── rag/                   # RAG components
│   ├── ingestion.py      # Document loading
│   ├── embeddings.py     # Embedding models
│   ├── vector_store.py   # Vector DB management
│   ├── retriever.py      # Document retrieval
│
├── utils/                 # Utility functions
│   ├── file_handler.py   # File operations
│   ├── session_manager.py # Session state
│   ├── ui_components.py  # Streamlit UI helpers
│
├── data/                  # Data directory
│   └── vector_store/      # ChromaDB storage
│
└── temp_uploads/          # Temporary file storage
```

---

## 🔑 Agent Decision Making

The agent decides whether to retrieve documents based on:

1. **Question Keywords**: Detects if query contains "what", "how", "explain", etc.
2. **Conversation Context**: First message vs follow-up
3. **Query Complexity**: Questions get retrieval, statements don't

Once retrieved, the agent:
- Combines retrieved context with conversation history
- Uses Gemini to generate informed responses
- Cites document sources

---

## 🧪 Testing

### Test without uploading documents:
```bash
python agent/agent.py
# Tests basic LLM and memory
```

### Test document processing:
```bash
python rag/ingestion.py
# Tests document loading
```

### Test embeddings:
```bash
python rag/embeddings.py
# Tests embedding generation
```

### Test vector store:
```bash
python rag/vector_store.py
# Tests vector store operations
```

---

## 📝 Sample Documents to Test

Create these test files:

### test_ml.txt
```
Machine Learning is a subset of Artificial Intelligence that enables systems
to learn and improve from experience without being explicitly programmed.

Types of ML:
1. Supervised Learning: Learning from labeled data
2. Unsupervised Learning: Finding patterns in unlabeled data
3. Reinforcement Learning: Learning through rewards and penalties
```

### test_python.txt
```
Python is a high-level, interpreted programming language known for:
- Simple and readable syntax
- Extensive standard library
- Strong community support
- Versatile applications (web, data science, ML, automation)

Popular Python libraries:
- NumPy: Numerical computing
- Pandas: Data manipulation
- Scikit-learn: Machine learning
- TensorFlow: Deep learning
```

Upload these and ask questions like:
- "What is machine learning?"
- "Tell me about Python libraries"
- "Explain supervised learning"

---

## ⚙️ Configuration Tips

Edit `config.py` to customize:

```python
CHUNK_SIZE = 500              # Size of document chunks
CHUNK_OVERLAP = 100           # Overlap between chunks
AGENT_TEMPERATURE = 0.7       # LLM creativity (0-1)
MAX_TOKENS = 1024            # Max response length
```

---

## 🐛 Troubleshooting

### Issue: "GOOGLE_API_KEY not found"
**Solution**: Check `.env` file exists and has valid API key

### Issue: "No module named 'langchain'"
**Solution**: Run `pip install -r requirements.txt`

### Issue: "Vector store not loading"
**Solution**: Delete `data/vector_store/` folder to start fresh

### Issue: "Streamlit not found"
**Solution**: Make sure the Conda `ai` environment is activated, then reinstall

---

## 📊 Performance Notes

- **First run**: Slower (building embeddings)
- **Subsequent runs**: Cached embeddings (faster)
- **Vector retrieval**: ~100ms for 100+ documents
- **LLM response**: ~2-5s (depends on context size)

---

## 🎓 Learning Outcomes

After completing this project, you should understand:

1. ✅ How RAG systems work
2. ✅ Agent decision-making logic
3. ✅ Vector databases and embeddings
4. ✅ Prompt engineering
5. ✅ Tool-calling in LLM agents
6. ✅ Building production-ready systems
7. ✅ Conversation memory management
8. ✅ Multi-format document handling

---

## 🚀 Next Steps / Improvements

1. **Add Query Rewriting**: Reformulate queries for better retrieval
2. **Add Re-ranking**: Re-rank retrieved documents by relevance
3. **Add Source Citation**: Better source attribution
4. **Add Caching**: Cache embeddings to speed up
5. **Add Streaming**: Stream responses for better UX
6. **Add Evaluation**: Metrics for answer quality
7. **Add Multi-Agent**: Specialized agents for different tasks
8. **Persistent Storage**: Save chat history to database

---

## 📝 Notes

- All API calls go through Google Gemini API
- Documents stored locally in ChromaDB
- Chat history stored in Streamlit session state (resets on refresh)
- Temp files cleaned up after processing

---

## 📚 References

- [LangChain Docs](https://python.langchain.com/)
- [Google Gemini API](https://ai.google.dev/)
- [ChromaDB Docs](https://docs.trychroma.com/)
- [Streamlit Docs](https://docs.streamlit.io/)

---

**Built by:** Your Name  
**Date:** April 2026  
**Purpose:** Class Assignment - Agentic RAG System
