import pytesseract
from PIL import Image
import io
import os
import shutil

# Try to find Tesseract on Windows and configure it
TESSERACT_PATHS = [
    r"C:\Program Files\Tesseract-OCR\tesseract.exe",
    r"C:\Program Files (x86)\Tesseract-OCR\tesseract.exe"
]

def configure_tesseract():
    # If already in PATH, pytesseract will find it.
    if shutil.which("tesseract"):
        return True
    
    # Try common Windows paths
    for path in TESSERACT_PATHS:
        if os.path.exists(path):
            pytesseract.pytesseract.tesseract_cmd = path
            return True
            
    return False

def extract_text_from_image(file_input) -> str:
    """
    Extracts text from an image using Tesseract OCR.
    file_input: Can be a file path string, bytes, or a PIL Image.
    Returns the extracted text.
    Raises ValueError if OCR fails or if Tesseract is not installed.
    """
    tesseract_available = configure_tesseract()
    if not tesseract_available:
        raise ValueError(
            "Tesseract OCR binary could not be found on this system. "
            "To extract text from photos, please download and install Tesseract OCR from: "
            "https://github.com/UB-Mannheim/tesseract/wiki "
            "and ensure it is installed to the default location (C:\\Program Files\\Tesseract-OCR) "
            "or added to your system PATH."
        )
    
    try:
        if isinstance(file_input, bytes):
            image = Image.open(io.BytesIO(file_input))
        elif isinstance(file_input, str):
            image = Image.open(file_input)
        else:
            image = file_input

        # Convert to grayscale to improve OCR quality
        if image.mode not in ('L', '1'):
            image = image.convert('L')

        text = pytesseract.image_to_string(image)
        text_clean = text.strip()

        if not text_clean:
            raise ValueError(
                "OCR failed to extract any text from the image. "
                "The photo might be too blurry, low quality, or does not contain readable text. "
                "Please try re-uploading a clearer, high-resolution photo."
            )
        return text_clean

    except Exception as e:
        if isinstance(e, ValueError):
            raise e
        raise ValueError(f"Failed to process image with OCR: {str(e)}")
