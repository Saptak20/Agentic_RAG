import os
import sys
from pathlib import Path

# Ensure project root is in sys.path when executed directly
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from langchain_core.prompts import ChatPromptTemplate, SystemMessagePromptTemplate, HumanMessagePromptTemplate
from agent.tools import AgentTools, get_llm
from agent.memory import ConversationMemory
from rag.retriever import Retriever


class SingleAgent:
    """
    Single Intelligent Agent that:
    - Decides when to retrieve vs generate
    - Uses tool-calling mechanism
    - Maintains conversation memory
    - Provides reasoning
    """
    
    def __init__(self):
        self.retriever = Retriever()
        self.tools = AgentTools(self.retriever)
        self.llm = get_llm()
        self.memory = ConversationMemory()
        self.setup_prompts()
    
    def setup_prompts(self):
        """Setup prompt templates for agent"""
        self.system_template = """You are a helpful AI assistant with access to a knowledge base.

Your decision-making process:
1. Analyze the user question.
2. If retrieved context is available, rely primarily on that context to answer accurately.
3. If no retrieved context is available, provide a clear and direct answer from your knowledge base.

Guidelines for using retrieved context:
- Base your answer strictly on the facts provided in the retrieved context.
- Do not invent information or make unsupported claims.
- If the retrieved context is insufficient to answer the question, state that clearly.
- When answering using retrieved context, cite the relevant document source name(s) (e.g., [Source: filename.txt]).
- Keep answers clear, structured, and professional.

Retrieved Context (if available):
{context}

Conversation History:
{history}"""
        
        self.human_template = "User: {user_input}\n\nAssistant:"
        
        self.prompt = ChatPromptTemplate.from_messages([
            SystemMessagePromptTemplate.from_template(self.system_template),
            HumanMessagePromptTemplate.from_template(self.human_template)
        ])
    
    def process_query(self, user_input, use_retrieval=True):
        """
        Process user query through the agent
        Returns: (response, retrieved_docs, reasoning)
        """
        # Add user message to memory
        self.memory.add_message("user", user_input)
        
        # Decide whether to retrieve
        should_retrieve = self.tools.should_retrieve(
            user_input, 
            self.memory.get_formatted_history()
        )
        
        retrieved_docs = []
        context = ""
        
        # Retrieve if needed
        if should_retrieve and use_retrieval:
            context, retrieved_docs = self.tools.retrieve_documents(user_input, k=5)
        
        # Prepare conversation history
        history = self.memory.get_formatted_history()
        
        # Get response from LLM
        try:
            response = self.llm.invoke(
                self.prompt.format_prompt(
                    context=context if context else "No documents retrieved.",
                    history=history,
                    user_input=user_input
                )
            )
            
            if isinstance(response.content, list):
                assistant_response = "".join(
                    part.get("text", "") if isinstance(part, dict) else str(part)
                    for part in response.content
                )
            else:
                assistant_response = str(response.content)
        except Exception as e:
            assistant_response = f"Error generating response: {str(e)}"

        if retrieved_docs:
            sources = []
            for doc in retrieved_docs:
                source = doc.metadata.get("source", "Unknown")
                if source not in sources:
                    sources.append(source)

            source_text = ", ".join(sources)
            if source_text and "Source:" not in assistant_response and "Sources:" not in assistant_response:
                assistant_response = f"{assistant_response}\n\n**Sources:** {source_text}"
        elif should_retrieve and use_retrieval:
            assistant_response = (
                "I couldn't find enough information in the retrieved documents to answer that confidently."
            )
        
        # Add assistant response to memory
        self.memory.add_message("assistant", assistant_response)
        
        reasoning = {
            "retrieved": should_retrieve,
            "num_docs": len(retrieved_docs),
            "doc_sources": [doc.metadata.get("source", "Unknown") for doc in retrieved_docs]
        }
        
        return assistant_response, retrieved_docs, reasoning


    
    def reset_memory(self):
        """Clear conversation memory"""
        self.memory.clear()


if __name__ == "__main__":
    agent = SingleAgent()
    
    # Test interaction (non-retrieval query)
    response, docs, reasoning = agent.process_query("Hello! What can you do?", use_retrieval=False)
    print("Test Non-Retrieval Response:")
    print(f"Response: {response}")
    print(f"Reasoning: {reasoning}\n")

