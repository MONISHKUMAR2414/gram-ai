import re
from app.config import get_settings
from app.services.llm import get_client

settings = get_settings()

DOMAINS = ["government", "agriculture", "healthcare", "general"]

GOVERNMENT_KEYWORDS = [
    "scheme", "yojana", "pension", "subsidy", "subsidies", "grant", "welfare",
    "pradhan mantri", "pm-", "ayushman", "ration", "benefit", "entitlement",
    "government", "govt", "policy", "document", "eligibility", "apply", "application",
    "aadhaar", "pan card", "caste certificate", "income certificate", "loan",
    "voter", "passport", "scholarship",
]

AGRICULTURE_KEYWORDS = [
    "crop", "crops", "farming", "farmer", "farmers", "soil", "fertilizer", "fertilizers",
    "pesticide", "irrigation", "harvest", "seed", "seeds", "yield", "kharif", "rabi",
    "monsoon", "drought", "weather", "manure", "organic", "poultry", "livestock",
    "dairy", "fishery", "fisheries", "agri", "agriculture", "wheat", "rice", "maize",
    "paddy", "sugarcane", "cotton", "vegetable", "horticulture", "msp",
    "kisan credit card", "credit card", "kcc", "crop insurance",
]

HEALTHCARE_KEYWORDS = [
    "health", "healthcare", "doctor", "hospital", "disease", "diseases", "symptom",
    "treatment", "medicine", "vaccination", "vaccine", "immunization", "nutrition",
    "malnutrition", "blood", "diabetes", "fever", "cough", "malaria", "dengue",
    "pregnancy", "pregnant", "maternal", "antenatal", "childbirth", "delivery",
    "child health", "ayushman", "insurance", "mental health",
    "cancer", "tuberculosis", "tb", "hiv", "aids", "anemia",
]


def classify_intent(question: str) -> str:
    question_lower = question.lower()

    gov_score = sum(1 for kw in GOVERNMENT_KEYWORDS if kw in question_lower)
    agri_score = sum(1 for kw in AGRICULTURE_KEYWORDS if kw in question_lower)
    health_score = sum(1 for kw in HEALTHCARE_KEYWORDS if kw in question_lower)

    if gov_score == 0 and agri_score == 0 and health_score == 0:
        return "general"

    scores = {
        "government": gov_score,
        "agriculture": agri_score,
        "healthcare": health_score,
    }
    return max(scores, key=scores.get)