import os
import re
import sys
from pathlib import Path

# Ensure project root is in sys.path when executed directly
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from langchain_google_genai import ChatGoogleGenerativeAI
from config import GOOGLE_API_KEY, LLM_MODEL, AGENT_TEMPERATURE, MAX_TOKENS


class AgentTools:
    """Tools available to the agent"""
    
    def __init__(self, retriever):
        self.retriever = retriever
    
    def retrieve_documents(self, query, k=5):
        """Tool: Retrieve relevant documents from knowledge base"""
        context, documents = self.retriever.get_relevant_context(query, k=k)
        return context, documents
    
    def _is_small_talk(self, query):
        """Return True for obvious greetings, acknowledgements, and meta AI queries."""
        # Strip trailing/leading whitespace and common punctuation
        cleaned_query = re.sub(r"[^\w\s]", "", query.strip().lower())
        
        exact_small_talk = {
            "hi",
            "hello",
            "hey",
            "greetings",
            "good morning",
            "good afternoon",
            "good evening",
            "howdy",
            "sup",
            "bye",
            "goodbye",
            "see ya",
            "cya",
            "thanks",
            "thank you",
            "ok",
            "okay",
            "cool",
            "great",
            "nice",
            "awesome",
            "got it",
            "perfect",
            "makes sense",
            "understood",
            "alright",
            "who are you",
            "what is your name",
            "whats your name",
            "how are you",
            "how are you doing",
            "what can you do",
            "what are your capabilities",
            "are you an ai",
            "who created you",
            "who made you",
            "can you help me",
            "help",
        }

        if cleaned_query in exact_small_talk:
            return True

        if cleaned_query.endswith((" thanks", " thank you")):
            return True

        return False

    def _has_retrieval_signal(self, query):
        """Return True when the query looks like it needs document context."""
        query_lower = query.lower()

        # Document specific terms or explicit requests for knowledge
        doc_signals = (
            "uploaded document",
            "document",
            "file",
            "pdf",
            "csv",
            "txt",
            "source",
            "context",
            "according to",
            "based on",
        )
        if any(signal in query_lower for signal in doc_signals):
            return True

        # Informational question intents
        retrieval_signals = (
            "what is",
            "what are",
            "how does",
            "how do",
            "why does",
            "why do",
            "define",
            "describe",
            "explain",
            "summarize",
            "compare",
            "list",
            "tell me about",
        )
        if any(signal in query_lower for signal in retrieval_signals):
            return True

        # General question mark if not small talk
        return "?" in query_lower

    def should_retrieve(self, query, conversation_history=""):
        """Decide if agent should retrieve documents"""
        # Avoid retrieval for obvious greetings, acknowledgements, or general meta questions
        if self._is_small_talk(query):
            return False

        # Retrieve when the user is asking for facts, definitions, or document-grounded context
        if self._has_retrieval_signal(query):
            return True

        # For follow-up messages, only retrieve if they reference prior context
        if conversation_history:
            follow_up_signals = (
                "more about",
                "more detail",
                "that",
                "this",
                "it",
                "those",
                "they",
                "previous",
                "earlier",
                "continue",
                "elaborate",
            )
            query_lower = query.lower()
            return any(signal in query_lower for signal in follow_up_signals)

        return False


def get_llm():
    """Initialize Gemini LLM"""
    return ChatGoogleGenerativeAI(
        model=LLM_MODEL,
        temperature=AGENT_TEMPERATURE,
        max_tokens=MAX_TOKENS,
        google_api_key=GOOGLE_API_KEY
    )


if __name__ == "__main__":
    tools = AgentTools(retriever=None)
    
    test_queries = [
        ("hi!", False),
        ("how are you?", False),
        ("what is machine learning?", True),
        ("explain neural networks", True),
        ("thanks for your help", False),
        ("according to the document, what is python?", True),
    ]

    print("Testing should_retrieve heuristics:")
    for q, expected in test_queries:
        res = tools.should_retrieve(q)
        status = "✓" if res == expected else "✗"
        print(f" {status} Query: '{q}' -> Retrieve: {res} (Expected: {expected})")

    llm = get_llm()
    print("✓ LLM initialized successfully")

