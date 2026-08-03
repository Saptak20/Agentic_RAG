# Test comment
import streamlit as st
import os
import sys
from pathlib import Path

# Add project root to path
sys.path.insert(0, str(Path(__file__).parent))

from agent.agent import SingleAgent
from rag.ingestion import DocumentLoader
from rag.vector_store import VectorStoreManager
from utils.file_handler import FileHandler
from utils.session_manager import SessionStateManager
from utils.ui_components import UIComponents


def initialize_agent():
    """Initialize the agent"""
    if st.session_state.agent is None:
        st.session_state.agent = SingleAgent()
    return st.session_state.agent


def process_uploaded_file(uploaded_file, vector_store):
    """Process and add uploaded file to vector store"""
    try:
        with st.spinner(f"Processing {uploaded_file.name}..."):
            # Save file temporarily
            file_path = FileHandler.save_upload(uploaded_file)
            
            # Load and process document
            loader = DocumentLoader()
            chunks = loader.process_document(file_path)
            
            # Add to vector store
            metadata = [{"source": uploaded_file.name} for _ in chunks]
            vector_store.add_documents(chunks, metadata=metadata)
            
            # Clean up
            os.remove(file_path)
            
            st.success(f"✓ {uploaded_file.name} processed ({len(chunks)} chunks)")
            return True
    except Exception as e:
        st.error(f"Error processing file: {str(e)}")
        return False


def main():
    # Page config
    st.set_page_config(
        page_title="Agentic RAG System",
        page_icon="🤖",
        layout="wide",
        initial_sidebar_state="expanded"
    )

    st.markdown(
        """
        <style>
            .stApp {
                background: linear-gradient(180deg, #f8fafc 0%, #eef2ff 100%);
            }

            .block-container {
                padding-top: 2rem;
                padding-bottom: 2rem;
                max-width: 1200px;
            }

            h1, h2, h3 {
                letter-spacing: -0.03em;
            }

            .stSidebar {
                border-right: 1px solid rgba(15, 23, 42, 0.08);
            }

            div[data-testid="stChatMessage"] {
                border-radius: 16px;
            }
        </style>
        """,
        unsafe_allow_html=True,
    )
    
    # Initialize session state
    SessionStateManager.initialize_session(st.session_state)
    
    # Title and description
    st.title("🤖 Single-Agent Agentic RAG System")
    st.markdown("""
    A simple AI assistant that decides when to retrieve document context before answering.
    - **Upload documents** (PDF, TXT, CSV)
    - **Ask questions** and get intelligent responses
    - **Automatic retrieval** when needed
    """)
    
    # Sidebar
    show_reasoning = UIComponents.render_sidebar()
    
    # Main content
    col1, col2 = st.columns([1, 2])
    
    with col1:
        st.subheader("📁 Document Management")
        
        # File uploader
        uploaded_files = st.file_uploader(
            "Upload documents",
            type=["pdf", "txt", "csv"],
            accept_multiple_files=True,
            key="file_uploader"
        )
        
        if uploaded_files:
            if st.button("📤 Process Documents"):
                # Initialize vector store
                vector_store = VectorStoreManager()
                
                for uploaded_file in uploaded_files:
                    process_uploaded_file(uploaded_file, vector_store)
                
                st.session_state.vector_store_ready = True
                st.success("✓ All documents processed! You can now ask questions.")
        
        if st.session_state.vector_store_ready:
            st.info("✓ Vector store ready - ask your questions!")
    
    with col2:
        st.subheader("💬 Chat Interface")
        
        # Initialize agent if not done
        agent = initialize_agent()
        
        # Display chat history
        for message in st.session_state.messages:
            UIComponents.render_message(message["role"], message["content"])
        
        # Chat input
        user_input = st.chat_input("Ask your question...")
        
        if user_input:
            # Add user message to display
            with st.chat_message("user"):
                st.write(user_input)
            
            # Process query
            with st.spinner("Agent thinking..."):
                response, retrieved_docs, reasoning = agent.process_query(
                    user_input,
                    use_retrieval=st.session_state.vector_store_ready
                )
            
            # Display assistant response
            with st.chat_message("assistant"):
                st.write(response)


            
            # Add to session state
            st.session_state.messages.append({"role": "user", "content": user_input})
            st.session_state.messages.append({"role": "assistant", "content": response})
            
            # Display retrieved documents
            if retrieved_docs:
                UIComponents.render_retrieved_docs(retrieved_docs)
            
            # Display reasoning (optional)
            if show_reasoning:
                UIComponents.render_reasoning(reasoning)
    
    # Footer
    st.markdown("---")
    st.markdown(
        """
        <div style='text-align: center'>
            <small>Built with LangChain • Google Gemini • ChromaDB • Streamlit</small>
        </div>
        """,
        unsafe_allow_html=True
    )


if __name__ == "__main__":
    main()
