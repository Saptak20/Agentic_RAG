import os
from pathlib import Path


class FileHandler:
    """Handle file uploads and temporary file management"""

    SUPPORTED_FORMATS = {".pdf", ".txt", ".csv"}

    @staticmethod
    def save_upload(file_data, filename=None):
        """
        Save uploaded file to temporary location.
        Supports both:
          - FileHandler.save_upload(uploaded_file)
          - FileHandler.save_upload(file_bytes, filename)
        """
        try:
            # Case 1: 2 arguments passed -> file_data is bytes/buffer, filename is string
            if filename is not None:
                file_name = Path(filename).name
                if isinstance(file_data, (bytes, bytearray)):
                    content = file_data
                elif hasattr(file_data, "getbuffer"):
                    content = file_data.getbuffer()
                elif hasattr(file_data, "read"):
                    content = file_data.read()
                else:
                    content = bytes(file_data)
            # Case 2: 1 argument passed -> file_data is an object with .name attribute
            elif hasattr(file_data, "name"):
                file_name = Path(file_data.name).name
                if hasattr(file_data, "getbuffer"):
                    content = file_data.getbuffer()
                elif hasattr(file_data, "read"):
                    content = file_data.read()
                else:
                    content = bytes(file_data)
            else:
                raise ValueError("Filename must be specified when passing raw bytes to save_upload")

            file_ext = Path(file_name).suffix.lower()

            # Check if format is supported
            if file_ext not in FileHandler.SUPPORTED_FORMATS:
                raise ValueError(
                    f"Unsupported format: {file_ext}. Supported: {FileHandler.SUPPORTED_FORMATS}"
                )

            # Create temp directory
            temp_dir = "./temp_uploads"
            os.makedirs(temp_dir, exist_ok=True)

            # Save file to disk
            file_path = os.path.join(temp_dir, file_name)
            with open(file_path, "wb") as f:
                if isinstance(content, (bytes, bytearray)):
                    f.write(content)
                else:
                    f.write(bytes(content))

            return file_path
        except Exception as e:
            raise Exception(f"Error saving file: {str(e)}")

    @staticmethod
    def cleanup_temp_files():
        """Remove temporary uploaded files"""
        temp_dir = "./temp_uploads"
        if os.path.exists(temp_dir):
            for file in os.listdir(temp_dir):
                try:
                    os.remove(os.path.join(temp_dir, file))
                except Exception:
                    pass


if __name__ == "__main__":
    print("File handler module ready")
