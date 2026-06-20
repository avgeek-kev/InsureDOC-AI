# InsureDoc AI

A web app that extracts, structures, and summarizes insurance documents using AI. Upload a PDF or a photo of a policy document, and get back clean, structured data: policy details, coverage amounts, key dates, exclusions, and a plain-language summary.

## Features

- **Dual input support**: Upload either a PDF or a photo (JPG/PNG) of an insurance document
- **Automatic text extraction**:
  - PDFs processed via `pdfplumber`
  - Photos processed via OCR (Tesseract or equivalent)
- **Entity tagging** with spaCy for a first-pass pull of dates, money values, and named entities
- **Structured extraction & summarization** via n8n integration — returns clean JSON with policy type, insured party, coverage_amount, premium, effective/expiry dates, key exclusions, and a 3-sentence plain-language summary
- **Clean, simple UI** — no AI-generated branding or logos; user supplies their own logo asset
- **External AI Integration** — all structured extraction is performed server-side by an external n8n workflow pipeline, removing any need for local API keys.

## Tech Stack

| Layer | Tool |
|---|---|
| PDF text extraction | pdfplumber |
| Image/photo text extraction | OCR (Tesseract via pytesseract, or equivalent) |
| Entity tagging | spaCy (`en_core_web_sm`) |
| Structured extraction & summarization | n8n Webhook Workflow (server-side Gemini) |
| Frontend | Per design.md |
| Backend | Python (FastAPI) |

## User Flow

1. **Landing page** — clean homepage with an upload zone (drag & drop or click to browse)
2. **File input** — accepts either PDF or image (JPG/PNG) of an insurance document
3. **Processing** — loading state while the pipeline runs:
   - PDF → pdfplumber extracts raw text
   - Photo → OCR extracts raw text
   - Raw text → spaCy tags entities (dates, money, orgs)
   - Raw text → POSTed to external n8n webhook which returns structured JSON + summary
4. **Results page** — dashboard showing:
   - Extracted fields in a card/table layout
   - Plain-language summary
   - Flagged exclusions/risks

## Setup

```bash
# clone and install
pip install -r requirements.txt
python -m spacy download en_core_web_sm

# run
streamlit run app.py
# or, if using FastAPI + separate frontend:
uvicorn backend.main:app --reload
```

## Environment & Pipeline Integration

The structured analysis and extraction process is delegated to an external n8n workflow pipeline via a webhook:
- **Webhook URL**: `https://avgeekosprey.app.n8n.cloud/webhook/insuredoc`
- **Method**: `POST`
- **Request Body**: `{ "text": "<extracted document text>" }`

No local Gemini API keys or credentials need to be configured inside this repository; the API keys are managed securely server-side inside the n8n environment.

## Design

All UI/UX decisions (layout, spacing, color palette, typography, components) follow `design.md` exactly. No placeholder AI-generated logos or icons are used — branding space is left empty for the user's own logo.

## Project Structure

```
insuredoc-ai/
├── app.py                 # main entry point
├── backend/
│   ├── extract_pdf.py     # pdfplumber logic
│   ├── extract_image.py   # OCR logic
│   ├── entity_tagging.py  # spaCy logic
│   └── (gemini_client.py deleted — AI extraction handled via n8n webhook)
├── frontend/               # per design.md
├── requirements.txt
├── design.md
└── README.md
```

## Notes for Contributors / AI IDE Agents

- Follow `design.md` exactly for all visual/UI decisions — do not introduce your own design system or override its choices
- Do not add any AI-generated logos, mascots, or watermark branding — leave clearly marked space for the user's own logo
- Both PDF and image uploads must work end-to-end, with clear error handling if extraction fails (corrupted file, unreadable scan, etc.)
- AI extraction is integrated server-side inside the external n8n workflow pipeline; no user-supplied keys are needed in the app.
- Prioritize a working end-to-end pipeline over extra features — get PDF/photo → local extraction → n8n webhook → display working cleanly first
