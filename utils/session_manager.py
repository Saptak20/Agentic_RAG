class SessionStateManager:
    """Manage Streamlit session state"""
    
    @staticmethod
    def initialize_session(session_state):
        """Initialize session variables"""
        if "messages" not in session_state:
            session_state.messages = []
        
        if "agent" not in session_state:
            session_state.agent = None
        
        if "vector_store_ready" not in session_state:
            session_state.vector_store_ready = False
        
        if "uploaded_files" not in session_state:
            session_state.uploaded_files = []
        
        if "show_reasoning" not in session_state:
            session_state.show_reasoning = False
    
    @staticmethod
    def add_message(session_state, role, content):
        """Add message to conversation"""
        session_state.messages.append({
            "role": role,
            "content": content
        })
    
    @staticmethod
    def get_messages(session_state):
        """Get all messages"""
        return session_state.messages
    
    @staticmethod
    def clear_chat(session_state):
        """Clear chat history"""
        session_state.messages = []


if __name__ == "__main__":
    print("Session state manager ready")
