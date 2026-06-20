# InsureDoc AI

InsureDoc AI turns dense insurance policy documents into something you can actually understand and interrogate. Upload a policy as a PDF or a photo, and get back a structured breakdown — coverage, exclusions, risk factors, and a plain-language summary — plus a chat interface to ask follow-up questions about the document itself.

## Why this exists

Insurance documents are long, dense, and full of legal language that buries the details people actually care about: what's covered, what isn't, and what risk they're carrying. InsureDoc AI extracts the document's content locally, sends it to an AI pipeline for structured analysis, and surfaces the result in a clean, readable format — with the ability to ask it direct questions instead of re-reading the fine print.

## Features

- **Dual input support** — upload a PDF or a photo (JPG/PNG) of a physical/scanned policy
- **Structured extraction** — policy type, insured party, coverage amount, premium, effective/expiry dates
- **Key exclusions** — pulled directly from the document text, not generic boilerplate
- **Risk factors** — document-grounded risk signals (e.g. high-risk location, claims history, coverage gaps)
- **Long-form plain-language summary** — a genuinely thorough (500+ word) breakdown of what the policy means in practice, not a one-line blurb
- **Named entity extraction** — dates, monetary values, organizations, and people automatically tagged from the raw text
- **Document Q&A chat** — ask follow-up questions about the specific document you uploaded; the assistant answers strictly from that document's content and remembers context within the session
- **No AI-generated branding** — clean UI, your own logo slot, no placeholder mascots or watermarks

## How it works

```
                    ┌─────────────────────┐
   Upload (PDF/IMG) │   Local Extraction   │
   ───────────────► │  pdfplumber / OCR    │
                    │  spaCy entity tagging│
                    └──────────┬──────────┘
                               │ raw text
                               ▼
                    ┌─────────────────────┐
                    │   n8n AI Pipeline    │
                    │  (Gemini 2.5 Flash)  │
                    └──────────┬──────────┘
                               │ structured JSON
                               ▼
                    ┌─────────────────────┐
                    │    Results UI        │
                    │  + Document Q&A Chat │
                    └─────────────────────┘
```

1. **Local extraction** — the Flask backend pulls raw text from the uploaded file using `pdfplumber` (PDFs) or OCR (photos), and runs a first-pass entity tag with `spaCy`
2. **AI structuring** — the raw text is sent to an n8n-hosted AI Agent (Google Gemini 2.5 Flash) that extracts structured fields, flags risk factors and exclusions, and writes a long-form summary — all grounded strictly in the document, no invented details
3. **Q&A chat** — a second n8n workflow, also backed by Gemini, answers user questions about the loaded document using conversational memory scoped to that document session
4. **Results UI** — everything renders in a clean dashboard: structured fields, risk factors, exclusions, summary, extracted entities, and the chat panel

## Tech stack

| Layer | Tool |
|---|---|
| PDF text extraction | pdfplumber |
| Photo/image OCR | OCR (pytesseract) |
| Entity tagging | spaCy (`en_core_web_sm`) |
| AI extraction & summarization | Google Gemini 2.5 Flash, orchestrated via n8n (AI Agent + structured output parser) |
| Document Q&A | Google Gemini 2.5 Flash via n8n AI Agent with session-scoped buffer memory |
| Backend | Python (Flask) |
| Frontend | HTML / CSS / JavaScript |
| Workflow orchestration | n8n (self-hosted/cloud) |

## Architecture notes

- **The AI layer lives entirely in n8n, not in this codebase.** This app never calls the Gemini API directly — it POSTs extracted text to two n8n webhooks and receives structured JSON back. This keeps the AI prompt logic, API credentials, and model configuration centralized and swappable without redeploying the app.
- **Two n8n workflows power this app:**
  - `Webhook - Receive Document Text` → structured extraction (policy fields, exclusions, risk factors, summary)
  - `Webhook - Receive Question` → document Q&A chat with memory
- **No API keys are stored or entered in this app.** Gemini credentials are configured once inside n8n and never touch the frontend or backend code.

## Setup

### Prerequisites
- Python 3.10+
- An active n8n instance with the InsureDoc AI workflows imported and a Gemini credential configured

### Installation
```bash
# clone the repo
git clone https://github.com/YOUR_USERNAME/insuredoc-ai.git
cd insuredoc-ai

# install backend dependencies
pip install -r requirements.txt
python -m spacy download en_core_web_sm

# run the backend
python app.py
```

Open `frontend/index.html` (or serve it via the backend, depending on your setup) in your browser.

### n8n webhook configuration
This app expects the following webhook endpoints to be live:
- `https://YOUR_N8N_INSTANCE/webhook/insuredoc` — structured extraction
- `https://YOUR_N8N_INSTANCE/webhook/insuredoc-chat` — document Q&A

Update the endpoint URLs in `frontend/main.js` if you're running your own n8n instance instead of the default one configured in this project.

## Project structure

```
insuredoc-ai/
├── app.py                     # Flask entry point
├── backend/
│   ├── extract_pdf.py         # pdfplumber-based PDF text extraction
│   ├── extract_image.py       # OCR-based photo text extraction
│   └── entity_tagging.py      # spaCy entity extraction
├── frontend/
│   ├── index.html
│   ├── index.css
│   ├── main.js
│   └── logo.png
├── sample_policy.pdf          # sample document for testing
├── sample_policy.png
├── requirements.txt
├── DESIGN.md
└── README.md
```

## Usage

1. Upload a PDF or photo of an insurance policy
2. Wait while the document is parsed locally and analyzed by the AI pipeline
3. Review the structured breakdown: policy details, key exclusions, risk factors, full summary, and extracted entities
4. Use the chat panel to ask follow-up questions about the document — e.g. *"Does this cover water damage?"* or *"What happens if I miss a premium payment?"*

## Roadmap / possible extensions

- Side-by-side comparison of two policies
- Export results as a PDF report
- Multi-document history within a session
- Support for additional document types beyond auto/property insurance

## Acknowledgments

Built as a portfolio project demonstrating document AI pipelines, workflow orchestration with n8n, and structured LLM extraction grounded in source documents.
