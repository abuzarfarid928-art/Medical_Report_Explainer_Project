import uuid
import os
from fastapi import APIRouter, UploadFile, File, HTTPException
from config import UPLOAD_DIR, MAX_PDF_SIZE_BYTES
from services.pdf_extractor import extract_text_from_pdf
from services.report_parser import parse_biomarkers

router = APIRouter()

_report_store: dict[str, str] = {}


def store_report(report_id: str, text: str):
    _report_store[report_id] = text


def get_report(report_id: str) -> str | None:
    return _report_store.get(report_id)


@router.post("/upload")
def upload_report(file: UploadFile = File(...)):
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")
    content = file.file.read()
    if len(content) > MAX_PDF_SIZE_BYTES:
        raise HTTPException(status_code=400, detail=f"File exceeds {MAX_PDF_SIZE_BYTES // (1024 * 1024)}MB limit.")
    report_id = str(uuid.uuid4())
    pdf_path = UPLOAD_DIR / f"{report_id}.pdf"
    pdf_path.write_bytes(content)
    try:
        result = extract_text_from_pdf(str(pdf_path))
    finally:
        try:
            os.unlink(pdf_path)
        except Exception:
            pass
    if not result["success"] or not result["text"].strip():
        raise HTTPException(
            status_code=422,
            detail="Could not extract text from the PDF. Please ensure it is a text-based (not scanned) PDF.",
        )
    extracted_text = result["text"]
    store_report(report_id, extracted_text)
    biomarkers = parse_biomarkers(extracted_text)
    return {
        "report_id": report_id,
        "extracted_text": extracted_text,
        "pages": result["pages"],
        "char_count": result["char_count"],
        "biomarkers_detected": biomarkers,
    }
