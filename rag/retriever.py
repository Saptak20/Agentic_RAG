from rag.vector_store import VectorStoreManager


class Retriever:
    """Handles document retrieval from vector store"""
    
    def __init__(self):
        self.vector_store = VectorStoreManager()
    
    def retrieve(self, query, k=5):
        """Retrieve relevant documents for query"""
        documents = self.vector_store.search(query, k=k)
        return documents
    
    def format_context(self, documents):
        """Format retrieved documents into context string"""
        if not documents:
            return "No relevant documents found."
        
        context = "Retrieved Documents:\n"
        for i, doc in enumerate(documents):
            context += f"\n[Document {i+1}]\n"
            context += f"{doc.page_content}\n"
            if doc.metadata:
                context += f"Source: {doc.metadata.get('source', 'Unknown')}\n"
        
        return context
    
    def get_relevant_context(self, query, k=5):
        """Retrieve and format context for agent"""
        documents = self.retrieve(query, k=k)
        context = self.format_context(documents)
        return context, documents


if __name__ == "__main__":
    retriever = Retriever()
    query = "Tell me about Python"
    context, docs = retriever.get_relevant_context(query)
    print(context)
