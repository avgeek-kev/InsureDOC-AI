import os
from fastapi import FastAPI, File, UploadFile, Header, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from backend.extract_pdf import extract_text_from_pdf
from backend.extract_image import extract_text_from_image
from backend.entity_tagging import extract_entities

from dotenv import load_dotenv

app = FastAPI(title="InsureDoc AI", description="Insurance document extraction and analysis platform")

load_dotenv()

# Allow CORS for development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Add no-cache middleware to prevent static files caching in dev
@app.middleware("http")
async def add_no_cache_header(request, call_next):
    response = await call_next(request)
    path = request.url.path.lower()
    if path.endswith((".js", ".css", ".html", ".png", ".jpg", ".jpeg", ".pdf")):
        response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
        response.headers["Pragma"] = "no-cache"
        response.headers["Expires"] = "0"
    return response

@app.post("/api/extract")
async def extract_document(
    file: UploadFile = File(...)
):
    # Validate file type
    filename = file.filename.lower()
    content_type = file.content_type.lower() if file.content_type else ""
    
    is_pdf = filename.endswith(".pdf") or content_type == "application/pdf"
    is_image = (
        filename.endswith((".png", ".jpg", ".jpeg")) 
        or content_type.startswith("image/")
    )
    
    if not (is_pdf or is_image):
        raise HTTPException(
            status_code=400,
            detail="Unsupported file type. Please upload a PDF or an image (PNG, JPG, JPEG)."
        )
    
    # Read file content
    try:
        file_bytes = await file.read()
    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=f"Failed to read uploaded file: {str(e)}"
        )
        
    # Text extraction based on file type
    try:
        if is_pdf:
            raw_text = extract_text_from_pdf(file_bytes)
        else:
            raw_text = extract_text_from_image(file_bytes)
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Text extraction failed: {str(e)}")

    if not raw_text.strip():
        raise HTTPException(
            status_code=400,
            detail="No readable text could be extracted from the document."
        )

    # spaCy first-pass entity tagging
    entities = []
    try:
        entities = extract_entities(raw_text)
    except Exception as e:
        print(f"Non-fatal spaCy error: {e}")

    return {
        "filename": file.filename,
        "raw_text": raw_text,
        "entities": entities
    }

# Mount the static frontend files
# Note: Mount static files last, so api routes are evaluated first
frontend_dir = os.path.join(os.path.dirname(__file__), "frontend")
if not os.path.exists(frontend_dir):
    os.makedirs(frontend_dir)

app.mount("/", StaticFiles(directory=frontend_dir, html=True), name="frontend")

if __name__ == "__main__":
    import uvicorn
    # Start the server on port 8000 when run directly
    uvicorn.run("app:app", host="127.0.0.1", port=8000, reload=True)
