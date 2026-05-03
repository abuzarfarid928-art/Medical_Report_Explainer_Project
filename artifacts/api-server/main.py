from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Medical Report Explainer API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup_event():
    try:
        from knowledge_base.ingest import ingest_if_empty
        ingest_if_empty()
    except Exception as e:
        print(f"Ingestion error (non-fatal): {e}")


from routers import upload, explain, chat

app.include_router(upload.router, prefix="/api")
app.include_router(explain.router, prefix="/api")
app.include_router(chat.router, prefix="/api")


@app.get("/api/healthz")
def health():
    return {"status": "ok"}
