import fitz
import re
from pathlib import Path


def extract_text_from_pdf(pdf_path: str) -> dict:
    try:
        doc = fitz.open(pdf_path)
        page_count = len(doc)
        full_text = ""
        for page_num in range(page_count):
            page = doc[page_num]
            text = page.get_text("text")
            full_text += f"\n--- Page {page_num + 1} ---\n{text}"
        doc.close()
        cleaned = re.sub(r'\n{3,}', '\n\n', full_text).strip()
        return {
            "text": cleaned,
            "pages": page_count,
            "success": bool(cleaned),
            "char_count": len(cleaned),
        }
    except Exception as e:
        return {"text": "", "pages": 0, "success": False, "char_count": 0, "error": str(e)}
