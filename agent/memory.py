from collections import deque
from datetime import datetime


class ConversationMemory:
    """Manage conversation history and chat memory"""
    
    def __init__(self, max_history=10):
        self.history = deque(maxlen=max_history)
        self.max_history = max_history
    
    def add_message(self, role, content):
        """Add message to history"""
        message = {
            "role": role,
            "content": content,
            "timestamp": datetime.now()
        }
        self.history.append(message)
    
    def get_history(self):
        """Get conversation history"""
        return list(self.history)
    
    def get_formatted_history(self):
        """Get formatted history for LLM context"""
        formatted = ""
        for msg in self.history:
            formatted += f"{msg['role'].upper()}: {msg['content']}\n"
        return formatted
    
    def clear(self):
        """Clear conversation history"""
        self.history.clear()
    
    def get_context_summary(self):
        """Get summary of recent conversation"""
        if len(self.history) == 0:
            return ""
        
        recent = list(self.history)[-4:]  # Last 4 messages
        summary = "Recent conversation context:\n"
        for msg in recent:
            summary += f"- {msg['role']}: {msg['content'][:100]}...\n"
        return summary


if __name__ == "__main__":
    memory = ConversationMemory()
    memory.add_message("user", "What is machine learning?")
    memory.add_message("assistant", "ML is about learning from data")
    
    print(memory.get_formatted_history())
    print("\n---\n")
    print(memory.get_context_summary())
