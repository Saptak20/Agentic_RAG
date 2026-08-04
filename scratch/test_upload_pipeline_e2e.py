import os
import sys
import time
import urllib.request
import json
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from utils.file_handler import FileHandler
from rag.ingestion import DocumentLoader
from rag.vector_store import VectorStoreManager

API_BASE = "http://127.0.0.1:8000/api"

def verify_file_handler_direct():
    print("--- Step 1: Direct FileHandler.save_upload() Verification ---")

    # Test signature 1: FileHandler.save_upload(file_bytes, filename)
    file_bytes_1 = b"Agentic RAG direct bytes test content for vector indexing."
    filename_1 = "direct_bytes_doc.txt"
    path_1 = FileHandler.save_upload(file_bytes_1, filename_1)
    print(f"Signature 1 (bytes, filename): Saved to '{path_1}'")
    assert os.path.exists(path_1), f"File {path_1} was not written to disk!"

    # Test signature 2: FileHandler.save_upload(uploaded_file_obj)
    class DummyStreamlitFile:
        def __init__(self, name, data):
            self.name = name
            self._data = data
        def getbuffer(self):
            return self._data

    dummy_file = DummyStreamlitFile("dummy_obj_doc.txt", b"Streamlit object wrapper test content.")
    path_2 = FileHandler.save_upload(dummy_file)
    print(f"Signature 2 (object wrapper): Saved to '{path_2}'")
    assert os.path.exists(path_2), f"File {path_2} was not written to disk!"

    FileHandler.cleanup_temp_files()
    print("✓ Step 1 passed! Both signatures save files to disk cleanly.\n")

def verify_api_upload_endpoint():
    print("--- Step 2: POST /api/upload Endpoint & ChromaDB Verification ---")
    boundary = "----WebKitFormBoundaryE2ETest7MA4YWxk"
    filename = "agentic_rag_whitepaper.txt"
    file_content = (
        "Agentic RAG whitepaper: The system combines autonomous decision agents with ChromaDB vector search. "
        "Dynamic heuristic scoring ranks retrieved chunks based on cosine distance across multidimensional embeddings."
    )

    body_parts = []
    body_parts.append(f"--{boundary}\r\n".encode("utf-8"))
    body_parts.append(f'Content-Disposition: form-data; name="files"; filename="{filename}"\r\n'.encode("utf-8"))
    body_parts.append("Content-Type: text/plain\r\n\r\n".encode("utf-8"))
    body_parts.append(file_content.encode("utf-8"))
    body_parts.append(f"\r\n--{boundary}--\r\n".encode("utf-8"))

    body = b"".join(body_parts)
    req = urllib.request.Request(
        f"{API_BASE}/upload",
        data=body,
        headers={"Content-Type": f"multipart/form-data; boundary={boundary}"},
        method="POST"
    )

    with urllib.request.urlopen(req) as resp:
        print(f"POST /api/upload Status: {resp.status} {resp.reason}")
        assert resp.status == 200, f"Expected 200 OK, got {resp.status}"

        data = json.loads(resp.read().decode("utf-8"))
        print("Response JSON:", json.dumps(data, indent=2))
        assert data.get("success") is True, "Upload success flag is False!"
        assert data.get("chunks_count") > 0, "No chunks indexed in ChromaDB!"
        assert len(data.get("files_processed", [])) > 0, "files_processed array is empty!"
        print("✓ Step 2 passed! POST /api/upload returned HTTP 200 and indexed document in ChromaDB.\n")

def verify_api_query_endpoint():
    print("--- Step 3: POST /api/query RAG Retrieval & Gemini Verification ---")
    payload = json.dumps({
        "query": "How does the Agentic RAG whitepaper score retrieved chunks?",
        "use_retrieval": True
    }).encode("utf-8")

    req = urllib.request.Request(
        f"{API_BASE}/query",
        data=payload,
        headers={"Content-Type": "application/json"},
        method="POST"
    )

    with urllib.request.urlopen(req) as resp:
        print(f"POST /api/query Status: {resp.status} {resp.reason}")
        assert resp.status == 200, f"Expected 200 OK, got {resp.status}"

        data = json.loads(resp.read().decode("utf-8"))
        print("Response JSON:")
        print(f"  - Answer: {data.get('response')}")
        print(f"  - Sources: {data.get('sources')}")
        print(f"  - Retrieved Chunks Count: {len(data.get('retrieved_docs', []))}")
        print(f"  - Reasoning Metadata: {data.get('reasoning')}")

        assert len(data.get("response", "")) > 0, "Gemini returned empty response!"
        assert "agentic_rag_whitepaper.txt" in data.get("sources", []), "Source missing whitepaper filename!"
        print("✓ Step 3 passed! POST /api/query retrieved the uploaded document and generated Gemini response.\n")

if __name__ == "__main__":
    verify_file_handler_direct()
    verify_api_upload_endpoint()
    verify_api_query_endpoint()
    print("==================================================================")
    print("🎉 FULL END-TO-END UPLOAD & RETRIEVAL PIPELINE SUCCEEDED 100%!")
    print("==================================================================")
