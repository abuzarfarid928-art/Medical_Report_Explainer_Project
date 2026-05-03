from services.vector_store import get_or_create_collection, retrieve_relevant_chunks
from services.report_parser import parse_biomarkers, get_risk_summary
from services.llm_client import generate_response

SYSTEM_PROMPT = """You are a friendly, expert medical report explainer. Your role is to explain medical lab reports in simple, clear language that a patient with no medical background can understand.

STRICT RULES:
1. Always explain what each biomarker measures in plain English
2. Clearly state if a value is NORMAL, HIGH, or LOW
3. Explain what HIGH or LOW values might indicate (without diagnosing)
4. Always recommend consulting a doctor for medical decisions
5. Never make definitive diagnoses
6. Use simple, reassuring language
7. Base your explanation ONLY on the provided medical context and report data
8. Format your response with clear sections using markdown

MEDICAL KNOWLEDGE BASE CONTEXT:
{context}

PATIENT LAB REPORT:
{report}"""

DISCLAIMER = "This is an AI-generated explanation for educational purposes only. Always consult a qualified healthcare provider for medical decisions."


class MedicalRAGEngine:
    def __init__(self):
        self.knowledge_collection = get_or_create_collection("medical_knowledge")

    def _retrieve_context(self, query: str) -> tuple[str, int]:
        chunks = retrieve_relevant_chunks(self.knowledge_collection, query, n_results=6)
        context = "\n\n".join(chunks)
        return context, len(chunks)

    def explain_report(self, report_text: str, question: str) -> dict:
        biomarkers = parse_biomarkers(report_text)
        risk_summary = get_risk_summary(biomarkers)
        query = f"{question} {' '.join(b['name'] for b in biomarkers[:8])}"
        context, sources_used = self._retrieve_context(query)
        messages = [
            {
                "role": "system",
                "content": SYSTEM_PROMPT.format(
                    context=context or "General medical knowledge",
                    report=report_text[:4000],
                ),
            },
            {
                "role": "user",
                "content": f"""{question}

Please provide:
1. A simple explanation of the relevant test results
2. What each value means (normal/high/low) 
3. What might cause any abnormal values (if present)
4. Simple lifestyle or follow-up recommendations
5. A reminder to consult their doctor

Use simple language. Be empathetic and clear. Format with markdown headings.""",
            },
        ]
        explanation = generate_response(messages)
        return {
            "explanation": explanation,
            "biomarkers": biomarkers,
            "risk_summary": risk_summary,
            "sources_used": sources_used,
            "disclaimer": DISCLAIMER,
        }

    def auto_explain(self, report_text: str) -> dict:
        return self.explain_report(
            report_text,
            "Please explain all the test results in this report. Tell me which values are normal, which are high or low, and what I should know about my health.",
        )

    def chat(self, report_text: str, question: str, chat_history: list[dict]) -> dict:
        biomarkers = parse_biomarkers(report_text)
        query = f"{question} {' '.join(b['name'] for b in biomarkers[:5])}"
        context, sources_used = self._retrieve_context(query)
        messages = [
            {
                "role": "system",
                "content": SYSTEM_PROMPT.format(
                    context=context or "General medical knowledge",
                    report=report_text[:3000],
                ),
            }
        ]
        for h in chat_history[-6:]:
            messages.append({"role": h.get("role", "user"), "content": h.get("content", "")})
        messages.append({"role": "user", "content": question})
        answer = generate_response(messages)
        relevant_names = [b["name"] for b in biomarkers if b["name"].lower() in question.lower()]
        return {
            "answer": answer,
            "relevant_biomarkers": relevant_names[:5],
            "sources_used": sources_used,
        }


_engine = None


def get_engine() -> MedicalRAGEngine:
    global _engine
    if _engine is None:
        _engine = MedicalRAGEngine()
    return _engine
