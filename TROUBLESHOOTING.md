# Common Issues & Solutions

## 🚨 Startup Issues

### Issue: "ModuleNotFoundError: No module named 'streamlit'"
**Cause:** Dependencies not installed or the Conda environment is not active

**Solution:**
```bash
# Make sure the Conda environment is activated
conda activate ai

# Reinstall dependencies
pip install -r requirements.txt

# Verify installation
pip list | grep streamlit
```

### Issue: "GOOGLE_API_KEY not found in .env file"
**Cause:** .env file missing or not configured

**Solution:**
```bash
# Check if .env exists
cat .env  # Linux/Mac
type .env  # Windows

# If not, create it
cp .env.example .env

# Edit .env with your API key
# Windows: notepad .env
# Mac/Linux: nano .env
```

### Issue: "Port 8501 already in use"
**Cause:** Another Streamlit instance running

**Solution:**
```bash
# Option 1: Kill the process using port 8501
# Windows: netstat -ano | findstr :8501
# Then: taskkill /PID <pid> /F

# Option 2: Use different port
streamlit run app.py --server.port 8502

# Option 3: Check what's using port
lsof -i :8501  # Mac/Linux
```

---

## 🔴 API & Authentication Issues

### Issue: "Error 401: Invalid API key"
**Cause:** API key is wrong or expired

**Solution:**
```bash
# Get new key from: https://makersuite.google.com/app/apikey
# Make sure you:
# 1. Logged in with Google account
# 2. Created new key (not old one)
# 3. Copied entire key (sometimes truncated in display)
# 4. Pasted exactly in .env (no extra spaces)
```

### Issue: "Error 403: Quota exceeded"
**Cause:** Hit API usage limits

**Solution:**
- Check quota at https://console.cloud.google.com/
- Wait for quota reset (usually daily)
- Test with small inputs first
- Use caching to reduce API calls

### Issue: "Connection timeout after 30 seconds"
**Cause:** Slow network or API overloaded

**Solution:**
```bash
# Option 1: Increase timeout
# Edit config.py
MAX_TIMEOUT = 60  # seconds

# Option 2: Check internet connection
ping google.com

# Option 3: Try again (temporary issue)
```

---

## 📚 Vector Store Issues

### Issue: "Vector store not found"
**Cause:** First run or deleted by accident

**Solution:**
```bash
# Completely normal on first run
# Just upload documents and it'll be created automatically

# If you want to reset:
# 1. Delete data/vector_store/ folder
# 2. Restart app
# 3. Re-upload documents
```

### Issue: "Dimension mismatch error"
**Cause:** Different embedding models or corrupted store

**Solution:**
```bash
# Delete and rebuild vector store
import shutil
shutil.rmtree("data/vector_store")

# Restart app and re-upload documents
```

### Issue: "Retrieved documents are irrelevant"
**Cause:** Poor embedding or bad chunks

**Solution:**
```bash
# Increase chunk overlap
CHUNK_OVERLAP = 200  # was 100

# Reduce chunk size for more granular search
CHUNK_SIZE = 300  # was 500

# Re-upload documents after changing config
```

---

## 💬 Chat & Response Issues

### Issue: "Agent not generating any response"
**Cause:** LLM error or API issue

**Solution:**
1. Check API key is valid
2. Check internet connection
3. Look at Streamlit terminal for error
4. Try simpler question first
5. Clear chat history

### Issue: "Responses are too short/generic"
**Cause:** Low temperature or small context

**Solution:**
```python
# In config.py, increase creativity
AGENT_TEMPERATURE = 0.9  # was 0.7

# Or increase max tokens
MAX_TOKENS = 2048  # was 1024

# Or ensure documents are being retrieved
# Check "Show Agent Reasoning" toggle
```

### Issue: "Retrieved documents don't match query"
**Cause:** Query not specific enough

**Solution:**
- Use more specific questions
- Include keywords from documents
- Ask in sequence (context builds up)
- Check retrieved docs to understand vector DB

### Issue: "Agent answers without retrieving when it should"
**Cause:** Decision logic issue

**Solution:**
```python
# In agent/tools.py, adjust should_retrieve() logic
# Add more keywords
keywords = ["what", "how", "explain", "describe", 
            "tell", "define", "summarize", "list"]

# Or make it always retrieve
def should_retrieve(self, query, conversation_history=""):
    return True  # Always retrieve
```

---

## 📄 Document Processing Issues

### Issue: "PDF not reading correctly"
**Cause:** Password-protected or scanned PDF

**Solution:**
```bash
# For scanned PDFs (images), you'd need OCR:
# pip install pytesseract

# For password-protected, unlock first:
# Use online PDF unlocker or
# Use PyPDF2 with password
```

### Issue: "CSV shows as gibberish text"
**Cause:** Wrong encoding or delimiters

**Solution:**
```python
# In rag/ingestion.py, specify encoding
with open(file_path, 'r', encoding='utf-8') as file:
    # Try different encodings
    # 'utf-8', 'latin-1', 'cp1252', 'iso-8859-1'

# Or use pandas for better CSV handling
import pandas as pd
df = pd.read_csv(file_path)
```

### Issue: "Large files cause memory error"
**Cause:** Processing entire file at once

**Solution:**
```python
# Already handled - chunking reduces memory
# But if still issues:

# 1. Reduce chunk size
CHUNK_SIZE = 250  # was 500

# 2. Process fewer files
# Upload in batches

# 3. Increase available RAM
```

---

## 🎨 UI Issues

### Issue: "Chat not updating/freezing"
**Cause:** Long-running process

**Solution:**
```bash
# Session state rebuild (auto in Streamlit)
# Just wait for response

# If really stuck:
# Ctrl+C in terminal to stop
# Restart app: streamlit run app.py
```

### Issue: "Sidebar elements not showing"
**Cause:** Streamlit rendering issue

**Solution:**
```bash
# Clear cache
streamlit cache clear

# Or in browser:
# Hard refresh (Ctrl+Shift+R on Windows)
# Cmd+Shift+R on Mac

# Or restart browser tab
```

### Issue: "File uploader not working"
**Cause:** Permission or size issue

**Solution:**
```bash
# Check file size (default 200MB limit)
# For larger files, configure:
# streamlit run app.py --client.maxUploadSize=500

# Check folder permissions on disk
# temp_uploads folder must be writable
```

---

## 🔧 Performance Issues

### Issue: "First response is very slow (5+ seconds)"
**Cause:** Building embeddings for first time

**Solution:**
- This is normal! First run always slower
- Subsequent runs use cached embeddings (~1-2s)
- Nothing to fix

### Issue: "Slow with many documents"
**Cause:** Large vector store

**Solution:**
```python
# In retriever, reduce k (number of docs to retrieve)
results = self.vector_store.search(query, k=3)  # was 5

# Or use filtering
# Or implement caching

# Or use indexed vector DB instead of ChromaDB
```

### Issue: "High memory usage"
**Cause:** Large embeddings or documents

**Solution:**
```python
# Reduce chunk size
CHUNK_SIZE = 300  # was 500

# Reduce chunk overlap
CHUNK_OVERLAP = 50  # was 100

# Clear old vector stores
rm -rf data/vector_store/
```

---

## 🧪 Testing & Debugging

### Testing Individual Components

```bash
# Test embeddings
python rag/embeddings.py

# Test ingestion
python rag/ingestion.py

# Test vector store
python rag/vector_store.py

# Test agent
python agent/agent.py

# Test all components
python test_system.py
```

### Enable Debug Logging

```python
# Add to any file
import logging
logging.basicConfig(
    level=logging.DEBUG,
    format='%(name)s - %(levelname)s - %(message)s'
)
```

### Inspect Data at Each Step

```python
# In agent/agent.py, add prints
print(f"Query: {user_input}")
print(f"Should retrieve: {should_retrieve}")
print(f"Retrieved docs: {len(retrieved_docs)}")
print(f"Context length: {len(context)}")
print(f"Response length: {len(response)}")
```

---

## 🌐 Deployment Issues

### Issue: Works locally but not on server
**Cause:** Environment differences

**Solution:**
```bash
# Test on server with same Python version
python --version

# Check all dependencies installed
pip list

# Check API key accessible
python -c "import os; print(os.getenv('GOOGLE_API_KEY'))"

# Test individually
python test_system.py
```

### Issue: "Module not found on production"
**Cause:** Missing from requirements.txt

**Solution:**
```bash
# Regenerate requirements
pip freeze > requirements.txt

# Make sure all imports are there
grep -r "^import\|^from" *.py
```

---

## 📞 Getting Help

### Check These First:
1. ✓ Is .env configured? (`GOOGLE_API_KEY` set?)
2. ✓ Are dependencies installed? (`pip install -r requirements.txt`)
3. ✓ Is the Conda environment activated? (terminal shows `(ai)`)
4. ✓ Did you read error message? (usually explains problem)
5. ✓ Run `python test_system.py` to diagnose

### Debugging Steps:
1. Read error message carefully
2. Check line number mentioned
3. Look at inputs to that line
4. Print intermediate values
5. Test in isolation
6. Compare with working examples

### Common Errors Summary:
| Error | Likely Cause | Solution |
|-------|--------------|----------|
| `ModuleNotFoundError` | Not installed | `pip install` |
| `KeyError: GOOGLE_API_KEY` | .env missing | Create `.env` file |
| `ConnectionError` | Network issue | Check internet |
| `ValueError` | Wrong input type | Check data types |
| `FileNotFoundError` | Path wrong | Check file exists |
| `MemoryError` | Too much data | Reduce chunk size |

---

## 🎓 Learning Debugging

Debugging is a skill! When you encounter errors:

1. **Read**: Understand the error message
2. **Trace**: Follow the code path
3. **Hypothesize**: What could be wrong?
4. **Test**: Add print statements or use debugger
5. **Fix**: Make minimal change
6. **Verify**: Test the fix

This approach works for all programming problems!

---

**Remember:** Every error is a learning opportunity! Good luck! 🚀
