from langchain_google_genai import GoogleGenerativeAIEmbeddings
from config import EMBEDDING_MODEL, GOOGLE_API_KEY


def get_embeddings():
    """Initialize and return Gemini embeddings model"""
    return GoogleGenerativeAIEmbeddings(
        model=EMBEDDING_MODEL,
        google_api_key=GOOGLE_API_KEY
    )


if __name__ == "__main__":
    embeddings = get_embeddings()
    test_embedding = embeddings.embed_query("Test text")
    print(f"Embedding dimension: {len(test_embedding)}")
    print("✓ Embeddings working correctly")
