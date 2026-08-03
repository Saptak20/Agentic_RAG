import os
import sys
import json
import traceback
from http.server import HTTPServer, BaseHTTPRequestHandler
from pathlib import Path

# Ensure project root is in sys.path
sys.path.insert(0, str(Path(__file__).resolve().parent))

# Import existing Python backend modules without changing any logic
import config
from agent.agent import SingleAgent
from rag.vector_store import VectorStoreManager
from rag.ingestion import DocumentLoader
from utils.file_handler import FileHandler


class UploadedFileWrapper:
    """Wrapper matching Streamlit's UploadedFile interface expected by FileHandler.save_upload"""
    def __init__(self, filename, content_bytes):
        self.name = filename
        self._bytes = content_bytes

    def getbuffer(self):
        return self._bytes


# Global backend instances
agent_instance = None
vector_store_manager = None
document_loader = None


def get_backend():
    global agent_instance, vector_store_manager, document_loader
    if agent_instance is None:
        document_loader = DocumentLoader()
        vector_store_manager = VectorStoreManager()
        agent_instance = SingleAgent()
        # Connect retriever and tools to the initialized vector store manager
        agent_instance.retriever.vector_store = vector_store_manager
        agent_instance.tools.vector_store = vector_store_manager
    return agent_instance, vector_store_manager, document_loader


def parse_multipart(raw_body, content_type):
    """Parse multipart/form-data payload reliably"""
    boundary = None
    for param in content_type.split(";"):
        param = param.strip()
        if param.startswith("boundary="):
            boundary = param.split("=", 1)[1].strip('"')
            break
    if not boundary:
        return []

    boundary_bytes = ("--" + boundary).encode("utf-8")
    parts = raw_body.split(boundary_bytes)

    files = []
    for part in parts:
        if not part or part.startswith(b"--"):
            continue
        if b"\r\n\r\n" not in part:
            continue
        header_bytes, body_bytes = part.split(b"\r\n\r\n", 1)
        if body_bytes.endswith(b"\r\n"):
            body_bytes = body_bytes[:-2]

        headers_str = header_bytes.decode("utf-8", errors="replace")
        filename = None
        for line in headers_str.split("\r\n"):
            if "content-disposition" in line.lower() and "filename=" in line:
                for segment in line.split(";"):
                    segment = segment.strip()
                    if segment.startswith("filename="):
                        filename = segment.split("=", 1)[1].strip('"')
                        break
        if filename:
            files.append((filename, body_bytes))
    return files


class RAGAPIRequestHandler(BaseHTTPRequestHandler):
    def log_message(self, format, *args):
        print(f"[{self.log_date_time_string()}] {format % args}", flush=True)

    def _send_cors_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")

    def do_OPTIONS(self):
        self.send_response(200)
        self._send_cors_headers()
        self.end_headers()

    def _respond_json(self, data, status=200):
        body = json.dumps(data).encode("utf-8")
        self.send_response(status)
        self._send_cors_headers()
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path in ("/api/status", "/api/status/"):
            try:
                _, vm, _ = get_backend()
                is_ready = vm.vector_store is not None or vm._has_existing_store()
                chunks_count = 0
                docs_count = 0
                if is_ready:
                    if vm.vector_store is None:
                        vm.vector_store = vm._load_or_create_store()
                    if vm.vector_store is not None:
                        try:
                            collection = vm.vector_store._collection
                            chunks_count = collection.count()
                            metadatas = collection.get().get("metadatas", [])
                            sources = set(m.get("source") for m in metadatas if m and "source" in m)
                            docs_count = len(sources)
                        except Exception:
                            chunks_count = 0
                            docs_count = 0

                self._respond_json({
                    "status": "ready",
                    "vector_store_ready": is_ready,
                    "docs_count": docs_count,
                    "chunks_count": chunks_count
                })
            except Exception as e:
                print("GET /api/status error:", traceback.format_exc(), flush=True)
                self._respond_json({"status": "error", "error": str(e)}, status=500)
        else:
            self._respond_json({"error": "Not Found"}, status=404)

    def do_POST(self):
        agent, vm, dl = get_backend()

        if self.path in ("/api/upload", "/api/upload/"):
            try:
                content_type = self.headers.get("Content-Type", "")
                content_length = int(self.headers.get("Content-Length", 0))

                if not content_type.startswith("multipart/form-data"):
                    self._respond_json({"error": "Expected multipart/form-data"}, status=400)
                    return

                raw_body = self.rfile.read(content_length)
                uploaded_files = parse_multipart(raw_body, content_type)
                uploaded_files_processed = []
                total_new_chunks = 0

                for filename, file_bytes in uploaded_files:
                    wrapper = UploadedFileWrapper(filename, file_bytes)
                    temp_path = FileHandler.save_upload(wrapper)

                    if temp_path and os.path.exists(temp_path):
                        try:
                            chunks = dl.process_document(temp_path)
                            if chunks:
                                metadata = [{"source": filename} for _ in chunks]
                                vm.add_documents(chunks, metadata=metadata)
                                total_new_chunks += len(chunks)
                                uploaded_files_processed.append({
                                    "name": filename,
                                    "size": len(file_bytes),
                                    "chunks": len(chunks)
                                })
                        finally:
                            FileHandler.cleanup_temp_files()

                # Calculate updated stats
                chunks_count = 0
                docs_count = 0
                if vm.vector_store is not None:
                    collection = vm.vector_store._collection
                    chunks_count = collection.count()
                    metadatas = collection.get().get("metadatas", [])
                    sources = set(m.get("source") for m in metadatas if m and "source" in m)
                    docs_count = len(sources)

                self._respond_json({
                    "success": True,
                    "files_processed": uploaded_files_processed,
                    "new_chunks": total_new_chunks,
                    "docs_count": docs_count,
                    "chunks_count": chunks_count
                })
            except Exception as e:
                tb = traceback.format_exc()

                print("=" * 80, flush=True)
                print("POST /api/upload error:", tb, flush=True)
                print(tb, flush=True)
                print("=" * 80, flush=True)
                self._respond_json({"success": False, "error": str(e)}, status=500,)

        elif self.path in ("/api/query", "/api/query/"):
            try:
                length = int(self.headers.get("Content-Length", 0))
                raw_data = self.rfile.read(length).decode("utf-8")
                payload = json.loads(raw_data)
                user_input = payload.get("query", "")
                use_retrieval = payload.get("use_retrieval", True)

                assistant_response, retrieved_docs, reasoning = agent.process_query(
                    user_input, use_retrieval=use_retrieval
                )

                formatted_docs = []
                sources = []
                for idx, doc in enumerate(retrieved_docs):
                    src = doc.metadata.get("source", "Unknown")
                    if src not in sources:
                        sources.append(src)
                    formatted_docs.append({
                        "id": f"doc-{idx}",
                        "source": src,
                        "snippet": doc.page_content,
                        "score": 0.90 - (idx * 0.05),
                        "pageNumber": doc.metadata.get("page", 1)
                    })

                self._respond_json({
                    "response": assistant_response,
                    "sources": sources,
                    "retrieved_docs": formatted_docs,
                    "reasoning": reasoning
                })
            except Exception as e:
                print("POST /api/query error:", traceback.format_exc(), flush=True)
                self._respond_json({"error": f"Agent processing failed: {str(e)}"}, status=500)

        elif self.path in ("/api/reset", "/api/reset/"):
            try:
                agent.reset_memory()
                vm.clear()
                FileHandler.cleanup_temp_files()
                self._respond_json({"success": True, "message": "Vector store and chat memory reset successfully."})
            except Exception as e:
                print("POST /api/reset error:", traceback.format_exc(), flush=True)
                self._respond_json({"success": False, "error": str(e)}, status=500)

        else:
            self._respond_json({"error": "Not Found"}, status=404)


def run_server():
    host = "0.0.0.0"
    port = int(os.environ.get("PORT", 8000))
    server_address = (host, port)
    httpd = HTTPServer(server_address, RAGAPIRequestHandler)
    print(f"✓ Python Agentic RAG API Server running on http://{host}:{port}", flush=True)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping API server...", flush=True)
        httpd.server_close()


if __name__ == "__main__":
    run_server()

