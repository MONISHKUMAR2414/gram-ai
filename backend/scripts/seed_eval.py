import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.core.database import SessionLocal
from app.models.user import User, UserRole
from app.models.document import Document, DocumentChunk, DocumentStatus
from app.core.security import hash_password
from app.services.document_processor import clean_text, chunk_text
from app.services.embedding import embed_text
from app.services.vector_store import store_chunks


GOVERNMENT_DOC = """PM-KISAN Samman Nidhi Yojana

PM-KISAN is a Central Sector scheme launched on 24th February 2019. The scheme aims to provide income support to all landholding farmer families.

Eligibility:
- All landholding farmer families are eligible
- Subject to certain exclusions like institutional landholders, former/current constitutional post holders, etc.
- Farmers must have cultivable land holding in their name

Benefits:
- Direct income support of Rs. 6,000 per year
- Paid in three equal installments of Rs. 2,000 each
- Money transferred directly to bank accounts through DBT (Direct Benefit Transfer)
- Beneficiary identification via Aadhaar number and land records

Application:
- Farmers can apply online through the PM-KISAN portal
- Need land records, Aadhaar, and bank account details
- Village-level verification of land holdings is done before approval

Aadhaar Card Information:
Aadhaar is a 12-digit unique identity number issued by UIDAI. It is based on biometric and demographic data. Aadhaar enrolment is free for all residents. Documents required: proof of identity, proof of address, and proof of date of birth. It is used for many government schemes including PM-KISAN and DBT. Applications can be done at any Aadhaar enrolment centre. The enrolment process involves biometric capture including fingerprints and iris scan. After verification, Aadhaar is mailed to the applicant. It is not mandatory for children under 5 years.

Minimum Support Price (MSP):
The government announces MSP for 23 crops including wheat, paddy, and pulses. MSP is the price at which the government procures crops from farmers, guaranteeing a minimum income. Wheat MSP for the current season is set based on the recommendations of the Commission for Agricultural Costs and Prices (CACP). Farmers can sell their produce to government procurement agencies at MSP. The MSP announcement happens before each crop season.
"""

AGRICULTURE_DOC = """Kisan Credit Card (KCC) Scheme

The Kisan Credit Card is a credit facility provided to farmers for their agricultural and allied needs. It was introduced in 1998 to provide adequate and timely credit to farmers.

Features:
- Provides short-term credit for cultivation needs
- Credit limit based on land holding and crop requirements
- Interest subvention (concessional interest) for timely repayment
- Covers crop production, post-harvest expenses, and allied activities like dairy and poultry

Eligibility:
- All farmers including tenant farmers and sharecroppers
- Farmers with land holdings of any size
- Joint liability groups and self-help groups are also eligible

Documents needed: land records, proof of identity, and bank account. Apply at any bank branch.

Pradhan Mantri Fasal Bima Yojana (PMFBY)

PMFBY is a crop insurance scheme that protects farmers against crop losses due to natural calamities, pests, and diseases.

Key Features:
- Comprehensive insurance coverage for crop failure
- Farmers pay a nominal premium (2% for kharif crops, 1.5% for rabi, 5% for commercial/horticultural)
- Balance premium is subsidized by the government
- Compensation paid for prevented sowing, mid-season adversity, and post-harvest losses

Eligibility:
- All farmers growing notified crops in notified areas
- Loanee farmers are covered compulsorily
- Non-loanee farmers can enroll voluntarily before the cutoff date

Claims are settled directly to farmers' bank accounts. Use the crop insurance portal to apply or visit your local bank.

Farming Advisory: For protecting crops from pests, use integrated pest management. Rotate crops to maintain soil health. Apply fertilizers based on soil testing. During drought, use drought-resistant seed varieties. For wheat cultivation, ensure proper irrigation scheduling and use certified seeds.
"""

HEALTHCARE_DOC = """Malaria - Symptoms and Prevention

Malaria is a mosquito-borne disease caused by Plasmodium parasites. It is transmitted through the bite of infected female Anopheles mosquitoes.

Symptoms:
- High fever with chills and sweating
- Headache and body aches
- Nausea and vomiting
- Fatigue and weakness
- In severe cases, confusion, seizures, and difficulty breathing

Prevention:
- Use mosquito nets and insect repellents
- Eliminate stagnant water where mosquitoes breed
- Use indoor residual spraying in high-risk areas
- Seek treatment within 24 hours of fever onset

Treatment: Antimalarial medicines as prescribed by a doctor. Early diagnosis and treatment are critical.

National Immunization Schedule

The Universal Immunization Programme (UIP) provides free vaccinations to children. Vaccines protect against diseases like tuberculosis, polio, diphtheria, pertussis, tetanus, measles, and hepatitis B.

Vaccines given to children:
- BCG at birth (protects against tuberculosis)
- OPV (polio drops) - multiple doses starting at birth
- DPT (diphtheria, pertussis, tetanus) - three primary doses
- Measles-Mumps-Rubella (MMR) vaccine
- Hepatitis B vaccine
- Vitamin A supplementation

Vaccination is free at all government health centres. Children should follow the scheduled immunization visits. Mothers should carry the immunization card. If a dose is missed, it can be given at the next visit.

Maternal Health and Janani Suraksha Yojana (JSY)

Janani Suraksha Yojana is a safe motherhood intervention under the National Rural Health Mission. It provides cash assistance to pregnant women for institutional delivery.

Benefits:
- Cash assistance for institutional delivery
- Free antenatal care and postnatal checkups
- Free transport facility to health institutions
- Emphasis on institutional delivery to reduce maternal and infant mortality

Pregnant women should register early at the nearest health centre, undergo regular antenatal checkups, and ensure institutional delivery. Accredited Social Health Activists (ASHA) workers assist women throughout pregnancy.
"""


def create_admin_if_missing(db):
    admin = db.query(User).filter(User.email == "admin@example.com").first()
    if admin:
        return admin
    admin = User(
        email="admin@example.com",
        username="admin",
        password_hash=hash_password("admin123"),
        role=UserRole.ADMIN,
    )
    db.add(admin)
    db.commit()
    db.refresh(admin)
    return admin


def seed():
    db = SessionLocal()
    try:
        admin = create_admin_if_missing(db)

        for title, content in [
            ("government_schemes", GOVERNMENT_DOC),
            ("agriculture_guide", AGRICULTURE_DOC),
            ("healthcare_info", HEALTHCARE_DOC),
        ]:
            existing = db.query(Document).filter(Document.filename == f"{title}.pdf").first()
            if existing:
                print(f"SKIP {title} (already exists)")
                continue

            doc = Document(
                filename=f"{title}.pdf",
                original_filename=f"{title}.pdf",
                file_size=len(content.encode("utf-8")),
                status=DocumentStatus.PENDING,
                uploader_id=admin.id,
            )
            db.add(doc)
            db.commit()
            db.refresh(doc)

            cleaned = clean_text(content)
            chunks = chunk_text(cleaned)
            chunk_records = []
            for i, chunk_content in enumerate(chunks):
                chunk = DocumentChunk(
                    document_id=doc.id,
                    chunk_index=i,
                    content=chunk_content,
                    page_number=None,
                )
                db.add(chunk)
                chunk_records.append(chunk)
            db.flush()

            chunk_ids = [c.id for c in chunk_records]
            embeddings = embed_text(chunks)
            store_chunks(chunks, embeddings, doc.id, chunk_ids)

            doc.chunk_count = len(chunks)
            doc.page_count = 1
            doc.status = DocumentStatus.COMPLETED
            db.commit()
            print(f"SEEDED {title}: {len(chunks)} chunks")
    finally:
        db.close()


if __name__ == "__main__":
    seed()