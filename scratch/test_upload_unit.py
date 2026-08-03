import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from utils.file_handler import FileHandler
from rag.ingestion import DocumentLoader
from rag.vector_store import VectorStoreManager

class UploadedFileWrapper:
    def __init__(self, filename, content_bytes):
        self.name = filename
        self._bytes = content_bytes

    def getbuffer(self):
        return self._bytes

def test_unit():
    print("Testing FileHandler...")
    file_bytes = b"Machine learning and Agentic RAG system architecture documentation."
    wrapper = UploadedFileWrapper("sample_test.txt", file_bytes)
    saved_path = FileHandler.save_upload(wrapper)
    print("Saved file to:", saved_path)

    print("Testing DocumentLoader...")
    dl = DocumentLoader()
    chunks = dl.process_document(saved_path)
    print("Chunks produced:", len(chunks), chunks)

    print("Testing VectorStoreManager...")
    vm = VectorStoreManager()
    metadata = [{"source": "sample_test.txt"} for _ in chunks]
    vm.add_documents(chunks, metadata=metadata)
    print("Documents added to vector store!")

    results = vm.search("Agentic RAG", k=1)
    print("Search result:", [r.page_content for r in results])

    FileHandler.cleanup_temp_files()
    print("✓ Unit test completed successfully!")

if __name__ == "__main__":
    test_unit()
