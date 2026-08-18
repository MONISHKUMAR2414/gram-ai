from dataclasses import dataclass, field


@dataclass
class EvalItem:
    question: str
    domain: str
    relevant_terms: list[str] = field(default_factory=list)
    notes: str = ""


EVAL_DATASET: list[EvalItem] = [
    EvalItem(
        question="What is PM-KISAN Samman Nidhi Yojana?",
        domain="government",
        relevant_terms=["PM-KISAN", "income support", "landholding farmer families", "6,000", "installments"],
        notes="Flagship farmer income support scheme.",
    ),
    EvalItem(
        question="Who is eligible for PM-KISAN benefits?",
        domain="government",
        relevant_terms=["landholding farmer", "eligibility", "exclusions", "constitutional post holders"],
        notes="Eligibility criteria for the scheme.",
    ),
    EvalItem(
        question="How much money does PM-KISAN provide and how is it paid?",
        domain="government",
        relevant_terms=["6,000 per year", "three equal installments", "2,000", "bank accounts", "DBT"],
        notes="Benefit structure and payment mode.",
    ),
    EvalItem(
        question="What is Kisan Credit Card and who can get it?",
        domain="agriculture",
        relevant_terms=["Kisan Credit Card", "KCC", "credit", "farmers", "loan"],
        notes="Agricultural credit facility for farmers.",
    ),
    EvalItem(
        question="How does the Pradhan Mantri Fasal Bima Yojana help farmers with crop losses?",
        domain="agriculture",
        relevant_terms=["Fasal Bima", "crop insurance", "premium", "compensation", "loss"],
        notes="Crop insurance scheme for farmers.",
    ),
    EvalItem(
        question="What are the symptoms of malaria?",
        domain="healthcare",
        relevant_terms=["fever", "chills", "sweating", "headache", "malaria"],
        notes="Common symptoms of malaria infection.",
    ),
    EvalItem(
        question="What vaccinations are available for children under national immunization?",
        domain="healthcare",
        relevant_terms=["vaccination", "immunization", "children", "vaccine"],
        notes="Childhood immunization under UIP.",
    ),
    EvalItem(
        question="How do I apply for an Aadhaar card?",
        domain="government",
        relevant_terms=["Aadhaar", "biometric", "enrolment", "UIDAI", "application"],
        notes="Aadhaar enrolment process.",
    ),
    EvalItem(
        question="What is the MSP (Minimum Support Price) for wheat this season?",
        domain="agriculture",
        relevant_terms=["MSP", "minimum support price", "wheat", "procurement"],
        notes="MSP policy for wheat procurement.",
    ),
    EvalItem(
        question="How can pregnant women access healthcare services under government schemes?",
        domain="healthcare",
        relevant_terms=["pregnancy", "maternal", "antenatal", "Janani", "health"],
        notes="Maternal health schemes.",
    ),
    EvalItem(
        question="Tell me a fun fact about the universe.",
        domain="general",
        relevant_terms=[],
        notes="General knowledge, out-of-domain question.",
    ),
]