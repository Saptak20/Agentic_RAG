import urllib.request
import urllib.error
import json
import traceback

def inspect_request():
    url = "http://127.0.0.1:8000/api/upload"
    boundary = "----WebKitFormBoundary7MA4YWxkTrZu0gW"
    filename = "test_document.pdf"
    file_content = b"%PDF-1.4 sample pdf content for agentic RAG vector indexing test"

    body_parts = []
    body_parts.append(f"--{boundary}\r\n".encode("utf-8"))
    body_parts.append(f'Content-Disposition: form-data; name="files"; filename="{filename}"\r\n'.encode("utf-8"))
    body_parts.append(b"Content-Type: application/pdf\r\n\r\n")
    body_parts.append(file_content)
    body_parts.append(f"\r\n--{boundary}--\r\n".encode("utf-8"))
    body = b"".join(body_parts)

    req = urllib.request.Request(
        url,
        data=body,
        headers={
            "Content-Type": f"multipart/form-data; boundary={boundary}",
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
            "Accept": "application/json",
        },
        method="POST"
    )

    print("=== REQUEST DETAILS ===")
    print(f"Request URL: {url}")
    print(f"Request Method: POST")
    print(f"Request Headers: {dict(req.headers)}")
    print(f"Request Body Size: {len(body)} bytes\n")

    try:
        with urllib.request.urlopen(req) as resp:
            print("=== RESPONSE DETAILS ===")
            print(f"Response Status: {resp.status} {resp.reason}")
            print(f"Response Headers: {dict(resp.headers)}")
            resp_body = resp.read().decode("utf-8")
            print("Response Body:")
            print(resp_body)
    except urllib.error.HTTPError as err:
        print("=== HTTP ERROR RESPONSE DETAILS ===")
        print(f"Response Status: {err.code} {err.reason}")
        print(f"Response Headers: {dict(err.headers)}")
        resp_body = err.read().decode("utf-8")
        print("Response Body:")
        print(resp_body)
    except Exception as err:
        print("=== NETWORK / FETCH EXCEPTION ===")
        print(f"Exception Type: {type(err).__name__}")
        print(f"Exception Message: {str(err)}")
        print("Traceback:")
        traceback.print_exc()

if __name__ == "__main__":
    inspect_request()
