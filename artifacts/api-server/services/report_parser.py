import re
from typing import Optional

REFERENCE_RANGES = {
    "glucose": (70, 99, "mg/dL"),
    "hemoglobin": (12.0, 17.5, "g/dL"),
    "hematocrit": (36, 50, "%"),
    "wbc": (4.5, 11.0, "K/uL"),
    "rbc": (4.0, 5.9, "M/uL"),
    "platelets": (150, 400, "K/uL"),
    "cholesterol": (0, 200, "mg/dL"),
    "ldl": (0, 100, "mg/dL"),
    "hdl": (40, 999, "mg/dL"),
    "triglycerides": (0, 150, "mg/dL"),
    "creatinine": (0.6, 1.3, "mg/dL"),
    "bun": (7, 20, "mg/dL"),
    "egfr": (60, 999, "mL/min"),
    "alt": (7, 56, "U/L"),
    "ast": (10, 40, "U/L"),
    "tsh": (0.4, 4.0, "mIU/L"),
    "hba1c": (0, 5.7, "%"),
    "albumin": (3.5, 5.0, "g/dL"),
    "bilirubin": (0, 1.2, "mg/dL"),
    "sodium": (136, 145, "mEq/L"),
    "potassium": (3.5, 5.0, "mEq/L"),
    "calcium": (8.5, 10.5, "mg/dL"),
}

BIOMARKER_PATTERNS = [
    r'(?P<name>(?:Total\s+)?(?:Cholesterol|Glucose|Hemoglobin|Hematocrit|WBC|RBC|Platelets|LDL|HDL|Triglycerides|Creatinine|BUN|eGFR|ALT|AST|TSH|HbA1c|Albumin|Bilirubin|Sodium|Potassium|Calcium|Uric\s+Acid)(?:\s+\w+)?)\s*[:\|]?\s*(?P<value>\d+\.?\d*)\s*(?P<unit>[a-zA-Z/%μ]+(?:/[a-zA-Z]+)?)?',
]


def classify_status(name: str, value: float) -> str:
    key = name.lower().replace(" ", "").replace("-", "")
    for marker_key, (low, high, _) in REFERENCE_RANGES.items():
        if marker_key in key or key in marker_key:
            if value < low * 0.7 or value > high * 1.5:
                return "CRITICAL"
            elif value < low:
                return "LOW"
            elif value > high:
                return "HIGH"
            else:
                return "NORMAL"
    return "NORMAL"


def parse_biomarkers(text: str) -> list[dict]:
    biomarkers = []
    seen = set()
    for pattern in BIOMARKER_PATTERNS:
        for match in re.finditer(pattern, text, re.IGNORECASE):
            name = match.group("name").strip()
            try:
                value = float(match.group("value"))
            except (ValueError, IndexError):
                continue
            unit = match.group("unit") or ""
            norm_name = name.lower().replace(" ", "")
            if norm_name in seen:
                continue
            seen.add(norm_name)
            status = classify_status(name, value)
            ref_key = None
            for k in REFERENCE_RANGES:
                if k in norm_name or norm_name in k:
                    ref_key = k
                    break
            ref_range = ""
            if ref_key:
                lo, hi, u = REFERENCE_RANGES[ref_key]
                ref_range = f"{lo}–{hi} {u}"
                if not unit:
                    unit = u
            biomarkers.append({
                "name": name,
                "value": value,
                "unit": unit,
                "reference_range": ref_range,
                "status": status,
            })
    return biomarkers


def get_risk_summary(biomarkers: list[dict]) -> dict:
    return {
        "critical_count": sum(1 for b in biomarkers if b["status"] == "CRITICAL"),
        "high_count": sum(1 for b in biomarkers if b["status"] == "HIGH"),
        "low_count": sum(1 for b in biomarkers if b["status"] == "LOW"),
        "normal_count": sum(1 for b in biomarkers if b["status"] == "NORMAL"),
    }
