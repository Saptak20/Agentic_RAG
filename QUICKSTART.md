# ⚡ QUICK START - 5 Minutes

## Step 1: Get API Key (1 min)
1. Go to https://makersuite.google.com/app/apikey
2. Click "Create API Key" 
3. Copy your key

## Step 2: Setup (2 min)
```bash
# Navigate to project folder
cd Agentic_RAG_Creation

# Activate the existing Conda environment
conda activate ai

# Install dependencies
pip install -r requirements.txt
```

## Step 3: Configure (1 min)
```bash
# Create .env file
cp .env.example .env

# Edit .env and paste your API key:
GOOGLE_API_KEY=paste_your_key_here
```

## Step 4: Run (1 min)
```bash
streamlit run app.py
```

App opens at `http://localhost:8501` 🎉

---

## First Use:

1. **Upload Sample Documents**
   - Files provided in `/data/` folder
   - Upload `sample_ml.txt` and `sample_python.txt`
   - Click "Process Documents"

2. **Ask Questions**
   - "What is machine learning?"
   - "Tell me about Python libraries"
   - "Explain supervised learning"

3. **View Results**
   - See AI response
   - Click "Retrieved Documents" to see sources
   - Toggle "Show Agent Reasoning" to see decision process

---

## ✅ Checklist

- [ ] API key obtained from Google
- [ ] Conda environment `ai` activated
- [ ] Dependencies installed (`pip install -r requirements.txt`)
- [ ] `.env` file created with API key
- [ ] Streamlit running (`streamlit run app.py`)
- [ ] Sample documents uploaded and processed
- [ ] Questions answered successfully

---

## 🆘 Quick Troubleshooting

| Problem | Solution |
|---------|----------|
| "GOOGLE_API_KEY not found" | Check `.env` file exists with your key |
| "No module named 'streamlit'" | Activate Conda env: `conda activate ai` |
| "Port 8501 already in use" | Run: `streamlit run app.py --logger.level=debug --client.serverAddress=localhost --client.serverPort=8502` |
| Vector store error | Delete `data/vector_store/` folder |
| Slow first response | Normal - building embeddings first time |

---

## 📚 What Just Happened?

1. **Document Upload** → Loaded into vector database
2. **Your Question** → Agent decides to retrieve documents
3. **Retrieval** → Found similar chunks from documents
4. **Generation** → Gemini AI created answer using context
5. **Response** → Shown in chat with sources

That's **RAG in action**! 🚀
