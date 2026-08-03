import os
from pathlib import Path


class FileHandler:
    """Handle file uploads and temporary file management"""
    
    SUPPORTED_FORMATS = {".pdf", ".txt", ".csv"}
    
    @staticmethod
    def save_upload(uploaded_file):
        """Save uploaded file to temporary location"""
        try:
            # Get file extension
            file_name = Path(uploaded_file.name).name
            file_ext = Path(file_name).suffix.lower()
            
            # Check if format is supported
            if file_ext not in FileHandler.SUPPORTED_FORMATS:
                raise ValueError(f"Unsupported format: {file_ext}. Supported: {FileHandler.SUPPORTED_FORMATS}")
            
            # Create temp directory
            temp_dir = "./temp_uploads"
            os.makedirs(temp_dir, exist_ok=True)
            
            # Save file
            file_path = os.path.join(temp_dir, file_name)
            with open(file_path, "wb") as f:
                f.write(uploaded_file.getbuffer())
            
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
                except:
                    pass


if __name__ == "__main__":
    print("File handler module ready")
