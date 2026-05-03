from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from services.rag_engine import get_engine

router = APIRouter()


class ChatMessage(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    report_text: str
    question: str
    chat_history: list[ChatMessage] = []


@router.post("/chat")
async def chat(req: ChatRequest):
    if not req.report_text.strip():
        raise HTTPException(status_code=400, detail="report_text is required.")
    if not req.question.strip():
        raise HTTPException(status_code=400, detail="question is required.")
    engine = get_engine()
    history = [{"role": m.role, "content": m.content} for m in req.chat_history]
    result = engine.chat(req.report_text, req.question, history)
    return result
