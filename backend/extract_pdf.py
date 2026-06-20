import pdfplumber
import io

def extract_text_from_pdf(file_input) -> str:
    """
    Extracts text from a PDF file using pdfplumber.
    file_input: Can be a file path string, bytes, or a file-like object (e.g. io.BytesIO).
    Returns the extracted text.
    Raises ValueError if no text can be extracted or the file is corrupted.
    """
    try:
        if isinstance(file_input, bytes):
            file_to_open = io.BytesIO(file_input)
        else:
            file_to_open = file_input

        text_content = []
        with pdfplumber.open(file_to_open) as pdf:
            if not pdf.pages:
                raise ValueError("The PDF file contains no pages.")
            
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    text_content.append(page_text)
                
        full_text = "\n".join(text_content).strip()
        if not full_text:
            raise ValueError(
                "No extractable text was found in the PDF. "
                "The file may contain only scanned images (no text layer) or be corrupted. "
                "Please try uploading an image version of this document so OCR can extract the text."
            )
        return full_text
    except Exception as e:
        if isinstance(e, ValueError):
            raise e
        raise ValueError(f"Failed to process PDF file: {str(e)}")
