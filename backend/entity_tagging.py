import spacy

nlp = None

def load_spacy_model():
    global nlp
    if nlp is not None:
        return nlp
    try:
        nlp = spacy.load("en_core_web_sm")
    except OSError:
        # If the model is not found, try to download it programmatically
        try:
            from spacy.cli import download
            download("en_core_web_sm")
            nlp = spacy.load("en_core_web_sm")
        except Exception:
            raise ValueError(
                "spaCy English model 'en_core_web_sm' is not installed. "
                "Please run: python -m spacy download en_core_web_sm"
            )
    return nlp

def extract_entities(text: str) -> list:
    """
    Extracts key entities (DATE, MONEY, ORG) from text using spaCy.
    Returns a list of dictionaries with 'text' and 'label' keys.
    """
    if not text:
        return []
    
    try:
        nlp_model = load_spacy_model()
        doc = nlp_model(text)
        entities = []
        seen = set()
        
        target_labels = {"DATE", "MONEY", "ORG"}
        for ent in doc.ents:
            if ent.label_ in target_labels:
                cleaned_text = ent.text.strip().replace("\n", " ")
                # De-duplicate identical entity text and label combos
                key = (cleaned_text.lower(), ent.label_)
                if key not in seen:
                    seen.add(key)
                    entities.append({
                        "text": cleaned_text,
                        "label": ent.label_
                    })
        return entities
    except Exception as e:
        # Fallback gracefully to not block the pipeline
        print(f"Warning: spaCy entity extraction failed: {str(e)}")
        return []
