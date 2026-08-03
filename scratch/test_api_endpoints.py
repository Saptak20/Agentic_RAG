import urllib.request
import urllib.error
import json
import time

API_BASE = "http://127.0.0.1:8000/api"

def test_upload():
    print("--- 1. Testing POST /api/upload ---")
    boundary = "----WebKitFormBoundary7MA4YWxkTrZu0gW"
    filename = "test_doc.txt"
    file_content = "Agentic RAG architecture combines intelligent retrieval with generative LLMs. Vector embeddings measure semantic distance in multidimensional space."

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

    try:
        with urllib.request.urlopen(req) as resp:
            print(f"HTTP Status: {resp.status}")
            data = json.loads(resp.read().decode("utf-8"))
            print("Upload Response:", json.dumps(data, indent=2))
            assert resp.status == 200
            assert data.get("success") is True
            assert data.get("chunks_count") > 0
            print("✓ Upload test passed!")
    except urllib.error.HTTPError as err:
        print(f"HTTP Error {err.code}:")
        print(err.read().decode("utf-8"))
        raise err

def test_status():
    print("\n--- 2. Testing GET /api/status ---")
    req = urllib.request.Request(f"{API_BASE}/status")
    with urllib.request.urlopen(req) as resp:
        print(f"HTTP Status: {resp.status}")
        data = json.loads(resp.read().decode("utf-8"))
        print("Status Response:", json.dumps(data, indent=2))
        assert resp.status == 200
        assert data.get("docs_count") > 0
        print("✓ Status test passed!")

def test_query():
    print("\n--- 3. Testing POST /api/query ---")
    payload = json.dumps({"query": "What is Agentic RAG?", "use_retrieval": True}).encode("utf-8")
    req = urllib.request.Request(
        f"{API_BASE}/query",
        data=payload,
        headers={"Content-Type": "application/json"},
        method="POST"
    )

    with urllib.request.urlopen(req) as resp:
        print(f"HTTP Status: {resp.status}")
        data = json.loads(resp.read().decode("utf-8"))
        print("Query Response:", json.dumps(data, indent=2))
        assert resp.status == 200
        assert "response" in data
        assert len(data.get("response", "")) > 0
        print("✓ Query test passed!")

if __name__ == "__main__":
    test_upload()
    test_status()
    test_query()
    print("\n🎉 ALL API BACKEND INTEGRATION TESTS PASSED SUCCESSFULLY!")
