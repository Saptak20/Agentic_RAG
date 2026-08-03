import streamlit as st


class UIComponents:
    """Reusable UI components"""
    
    @staticmethod
    def render_message(role, content, timestamp=None):
        """Render a chat message"""
        if role == "user":
            with st.chat_message("user"):
                st.write(content)
        else:
            with st.chat_message("assistant"):
                st.write(content)
    
    @staticmethod
    def render_retrieved_docs(documents):
        """Display retrieved documents"""
        if not documents:
            return
        
        with st.expander(f"📄 Retrieved Documents ({len(documents)})"):
            for i, doc in enumerate(documents):
                st.write(f"**Document {i+1}**")
                st.text_area(
                    label=f"Content_{i}",
                    value=doc.page_content[:500],
                    height=150,
                    disabled=True,
                    label_visibility="collapsed"
                )
                if doc.metadata:
                    st.caption(f"Source: {doc.metadata.get('source', 'Unknown')}")
    
    @staticmethod
    def render_reasoning(reasoning):
        """Display agent reasoning"""
        if not reasoning:
            return
        
        with st.expander("🧠 Agent Reasoning"):
            st.write(f"**Retrieved Documents:** {reasoning.get('retrieved', False)}")
            st.write(f"**Number of Documents:** {reasoning.get('num_docs', 0)}")
            if reasoning.get('doc_sources'):
                st.write(f"**Sources:** {', '.join(reasoning.get('doc_sources'))}")
    
    @staticmethod
    def render_sidebar():
        """Render sidebar with controls"""
        with st.sidebar:
            st.title("⚙️ Controls")
            
            # Show reasoning toggle
            show_reasoning = st.checkbox("Show Agent Reasoning", value=False)
            
            # Clear history button
            if st.button("🗑️ Clear Chat History"):
                st.session_state.messages = []
                if st.session_state.get("agent") is not None:
                    st.session_state.agent.reset_memory()
                st.success("Chat history cleared!")
            
            st.markdown("---")
            st.info(
                "💡 **How it works:**\n"
                "1. Upload documents (PDF, TXT, CSV)\n"
                "2. Ask questions\n"
                "3. Agent decides whether to retrieve or generate\n"
                "4. Get answers with sources"
            )
            
            return show_reasoning


if __name__ == "__main__":
    print("UI components ready")
