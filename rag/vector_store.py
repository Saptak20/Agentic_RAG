import gc
import os
import shutil
import warnings
from langchain_community.vectorstores import Chroma
from rag.embeddings import get_embeddings
from config import VECTOR_STORE_PATH


class VectorStoreManager:
    """Manage vector store operations (store, retrieve, clear)"""
    
    def __init__(self):
        self.vector_store_path = VECTOR_STORE_PATH
        self.embeddings = get_embeddings()
        self.vector_store = self._load_or_create_store()

    def _ensure_store_path(self):
        """Create the persist directory if it does not exist."""
        os.makedirs(self.vector_store_path, exist_ok=True)

    def _has_existing_store(self):
        """Check for Chroma persistence files before loading."""
        if not os.path.isdir(self.vector_store_path):
            return False

        expected_files = {"chroma.sqlite3", "index"}
        existing_entries = set(os.listdir(self.vector_store_path))
        return bool(existing_entries & expected_files) or bool(existing_entries)
    
    def _load_or_create_store(self):
        """Load existing vector store or create new one"""
        self._ensure_store_path()

        if self._has_existing_store():
            print("Loading existing vector store...")
            return Chroma(
                persist_directory=self.vector_store_path,
                embedding_function=self.embeddings
            )
        else:
            print("Creating new vector store...")
            return None
    
    def add_documents(self, chunks, metadata=None):
        """Add document chunks to vector store"""
        if not chunks:
            print("No chunks to add")
            return
        
        # Create metadata for each chunk
        if metadata is None:
            metadata = [{"source": "Document"} for _ in chunks]

        elif not isinstance(metadata, list):
            metadata = [metadata] * len(chunks)
        
        # Create or update vector store
        if self.vector_store is None:
            self.vector_store = Chroma.from_texts(
                texts=chunks,
                embedding=self.embeddings,
                persist_directory=self.vector_store_path,
                metadatas=metadata
            )
        else:
            self.vector_store.add_texts(texts=chunks, metadatas=metadata)

        # Gate deprecated persist() call for newer ChromaDB versions
        if hasattr(self.vector_store, "persist"):
            try:
                with warnings.catch_warnings():
                    warnings.simplefilter("ignore", category=DeprecationWarning)
                    warnings.simplefilter("ignore", category=UserWarning)
                    self.vector_store.persist()
            except Exception:
                pass
        
        print(f"✓ Added {len(chunks)} chunks to vector store")
    
    def search(self, query, k=5):
        """Retrieve top-k relevant documents"""
        if self.vector_store is None:
            if self._has_existing_store():
                self.vector_store = self._load_or_create_store()
            else:
                return []
        
        results = self.vector_store.similarity_search(query, k=k)
        return results




    def _close_vector_store(self):
        """Best-effort shutdown of Chroma internals before deleting files."""
        if self.vector_store is None:
            return

        client = getattr(self.vector_store, "_client", None)
        if client is None:
            return

        if hasattr(client, "_system") and hasattr(client._system, "stop"):
            try:
                client._system.stop()
            except Exception:
                pass

        if hasattr(client, "reset"):
            try:
                client.reset()
            except Exception:
                pass

        if hasattr(client, "close"):
            try:
                client.close()
            except Exception:
                pass
    
    def clear(self):
        """Clear vector store safely across operating systems"""
        self._close_vector_store()
        self.vector_store = None

        # Force garbage collection to release open file handles on Windows
        gc.collect()

        if os.path.exists(self.vector_store_path):
            import time
            for attempt in range(5):
                try:
                    shutil.rmtree(self.vector_store_path)
                    print("✓ Vector store cleared")
                    break
                except Exception as e:
                    if attempt < 4:
                        time.sleep(0.2)
                        gc.collect()
                    else:
                        print(f"Warning: Could not fully clear vector store directory: {e}")




if __name__ == "__main__":
    manager = VectorStoreManager()
    
    # Test adding documents
    test_chunks = [
        "Python is a programming language",
        "Machine learning is about learning from data",
        "RAG combines retrieval and generation"
    ]
    manager.add_documents(test_chunks)
    
    # Test search
    results = manager.search("What is Python?", k=2)
    for i, doc in enumerate(results):
        print(f"{i+1}. {doc.page_content[:80]}...")

    # Test clear
    manager.clear()

