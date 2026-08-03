#!/usr/bin/env python3
"""
Test script to verify all components are working correctly
Run: python test_system.py
"""

import os
import sys
from pathlib import Path

# Add project root to path
sys.path.insert(0, str(Path(__file__).parent))

def test_config():
    """Test configuration loading"""
    print("🔧 Testing configuration...")
    try:
        from config import GOOGLE_API_KEY, LLM_MODEL
        if not GOOGLE_API_KEY or GOOGLE_API_KEY == "your_gemini_api_key_here":
            print("   ⚠️  API Key not configured. Set it in .env file")
            return False
        print("   ✓ Configuration loaded")
        return True
    except Exception as e:
        print(f"   ✗ Error: {e}")
        return False

def test_embeddings():
    """Test embedding model"""
    print("🔤 Testing embeddings...")
    try:
        from rag.embeddings import get_embeddings
        embeddings = get_embeddings()
        test_embedding = embeddings.embed_query("test")
        print(f"   ✓ Embeddings working (dimension: {len(test_embedding)})")
        return True
    except Exception as e:
        print(f"   ✗ Error: {e}")
        return False

def test_document_loader():
    """Test document loading"""
    print("📄 Testing document loader...")
    try:
        from rag.ingestion import DocumentLoader
        loader = DocumentLoader()
        
        # Test with sample text
        sample_text = "This is a test. " * 100
        chunks = loader.split_text(sample_text)
        print(f"   ✓ Document loader working ({len(chunks)} chunks created)")
        return True
    except Exception as e:
        print(f"   ✗ Error: {e}")
        return False

def test_vector_store():
    """Test vector store"""
    print("🗄️  Testing vector store...")
    try:
        from rag.vector_store import VectorStoreManager
        manager = VectorStoreManager()
        
        # Test with sample documents
        test_chunks = [
            "Python is a programming language",
            "Machine learning uses algorithms",
            "Artificial intelligence is powerful"
        ]
        manager.add_documents(test_chunks)
        
        # Test retrieval
        results = manager.search("What is Python?", k=1)
        print(f"   ✓ Vector store working ({len(results)} results found)")
        return True
    except Exception as e:
        print(f"   ✗ Error: {e}")
        return False

def test_retriever():
    """Test retriever"""
    print("🔍 Testing retriever...")
    try:
        from rag.retriever import Retriever
        retriever = Retriever()
        context, docs = retriever.get_relevant_context("test query", k=3)
        print("   ✓ Retriever working")
        return True
    except Exception as e:
        print(f"   ✗ Error: {e}")
        return False

def test_memory():
    """Test conversation memory"""
    print("💾 Testing memory...")
    try:
        from agent.memory import ConversationMemory
        memory = ConversationMemory()
        memory.add_message("user", "Hello")
        memory.add_message("assistant", "Hi there!")
        
        history = memory.get_history()
        if len(history) == 2:
            print("   ✓ Memory working")
            return True
        else:
            print("   ✗ Memory not storing correctly")
            return False
    except Exception as e:
        print(f"   ✗ Error: {e}")
        return False

def test_tools():
    """Test agent tools"""
    print("🛠️  Testing agent tools...")
    try:
        from agent.tools import get_llm
        llm = get_llm()
        print("   ✓ LLM initialized")
        return True
    except Exception as e:
        print(f"   ✗ Error: {e}")
        return False

def test_agent():
    """Test main agent"""
    print("🤖 Testing agent...")
    try:
        from agent.agent import SingleAgent
        agent = SingleAgent()
        
        # Test without retrieval
        response, docs, reasoning = agent.process_query("Hello!", use_retrieval=False)
        if response and len(response) > 0:
            print("   ✓ Agent working")
            return True
        else:
            print("   ✗ Agent not generating responses")
            return False
    except Exception as e:
        print(f"   ✗ Error: {e}")
        return False

def main():
    print("\n" + "="*50)
    print("   AGENTIC RAG SYSTEM - COMPONENT TEST")
    print("="*50 + "\n")
    
    tests = [
        test_config,
        test_embeddings,
        test_document_loader,
        test_vector_store,
        test_retriever,
        test_memory,
        test_tools,
        test_agent,
    ]
    
    results = []
    for test in tests:
        try:
            results.append(test())
        except Exception as e:
            print(f"   Unexpected error: {e}")
            results.append(False)
    
    print("\n" + "="*50)
    passed = sum(results)
    total = len(results)
    print(f"   RESULTS: {passed}/{total} tests passed")
    print("="*50 + "\n")
    
    if passed == total:
        print("✅ All systems operational! Ready to run: streamlit run app.py\n")
        return 0
    else:
        print("⚠️  Some tests failed. Check errors above.\n")
        return 1

if __name__ == "__main__":
    sys.exit(main())
