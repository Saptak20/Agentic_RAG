import os
from dotenv import load_dotenv

load_dotenv()

# Gemini Configuration
GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")
if not GOOGLE_API_KEY:
    raise ValueError("GOOGLE_API_KEY not found in .env file")

# Model Configuration
LLM_MODEL = "gemini-flash-latest"
EMBEDDING_MODEL = "models/gemini-embedding-001"

# Vector Store Configuration
VECTOR_STORE_PATH = "./data/vector_store"
CHUNK_SIZE = 500
CHUNK_OVERLAP = 100

# Agent Configuration
AGENT_TEMPERATURE = 0.7
MAX_TOKENS = 1024
