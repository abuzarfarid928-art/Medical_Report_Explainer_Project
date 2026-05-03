from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from services.rag_engine import get_engine

router = APIRouter()


class ExplainRequest(BaseModel):
    report_id: str = ""
    report_text: str


@router.post("/explain")
async def explain_report(req: ExplainRequest):
    if not req.report_text.strip():
        raise HTTPException(status_code=400, detail="report_text is required.")
    engine = get_engine()
    result = engine.auto_explain(req.report_text)
    return result
