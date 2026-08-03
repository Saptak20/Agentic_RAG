import csv
import re
from pathlib import Path
from PyPDF2 import PdfReader
from config import CHUNK_SIZE, CHUNK_OVERLAP


class DocumentLoader:
    """Load documents from PDF, TXT, and CSV files"""
    
    def __init__(self):
        self.chunk_size = CHUNK_SIZE
        self.chunk_overlap = CHUNK_OVERLAP

    def _read_text_with_fallbacks(self, file_path, mode="r"):
        """Read text files with a few common encodings."""
        encodings = ("utf-8", "utf-8-sig", "cp1252", "latin-1")

        for encoding in encodings:
            try:
                with open(file_path, mode, encoding=encoding, newline="") as file:
                    return file.read()
            except UnicodeDecodeError:
                continue

        # Last resort: let Python decide the default codec so we can still
        # surface a readable error if the file is truly invalid.
        with open(file_path, mode, encoding=None, newline="") as file:
            return file.read()
    
    def load_pdf(self, file_path):
        """Extract text from PDF"""
        text = ""
        try:
            with open(file_path, 'rb') as file:
                pdf_reader = PdfReader(file)
                for page in pdf_reader.pages:
                    text += page.extract_text() or ""
            return text
        except Exception as e:
            print(f"Error reading PDF {file_path}: {e}")
            return ""
    
    def load_txt(self, file_path):
        """Load text from TXT file"""
        try:
            return self._read_text_with_fallbacks(file_path)
        except Exception as e:
            print(f"Error reading TXT {file_path}: {e}")
            return ""
    
    def load_csv(self, file_path):
        """Load CSV and convert to text"""
        text = ""
        try:
            with open(file_path, 'r', encoding='utf-8-sig', newline='') as file:
                reader = csv.DictReader(file)
                for row in reader:
                    for key, value in row.items():
                        value_text = "" if value is None else str(value)
                        text += f"{key}: {value_text}\n"
                    text += "---\n"
            return text
        except Exception as e:
            print(f"Error reading CSV {file_path}: {e}")
            return ""
    
    def load_document(self, file_path):
        """Load any supported document format"""
        file_ext = Path(file_path).suffix.lower()
        
        if file_ext == ".pdf":
            text = self.load_pdf(file_path)
        elif file_ext == ".txt":
            text = self.load_txt(file_path)
        elif file_ext == ".csv":
            text = self.load_csv(file_path)
        else:
            raise ValueError(f"Unsupported file format: {file_ext}")
        
        return text
    
    def split_text(self, text):
        """Split text into chunks"""
        if not text or not text.strip():
            return []

        normalized_text = re.sub(r"\s+", " ", text).strip()
        if len(normalized_text) <= self.chunk_size:
            return [normalized_text]

        chunks = []
        start = 0

        while start < len(normalized_text):
            end = min(start + self.chunk_size, len(normalized_text))
            chunk = normalized_text[start:end].strip()

            if chunk:
                chunks.append(chunk)

            if end >= len(normalized_text):
                break

            next_start = max(end - self.chunk_overlap, start + 1)
            start = next_start

        return chunks
    
    def process_document(self, file_path):
        """Load and split document into chunks"""
        text = self.load_document(file_path)
        chunks = self.split_text(text)
        return chunks


if __name__ == "__main__":
    loader = DocumentLoader()
    
    # Test with sample text
    sample_text = "This is a test document. " * 100
    chunks = loader.split_text(sample_text)
    print(f"Sample: {len(chunks)} chunks created")
    print(f"First chunk: {chunks[0][:100]}...")
