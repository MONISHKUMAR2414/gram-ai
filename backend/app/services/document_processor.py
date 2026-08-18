import re
from pathlib import Path
from sqlalchemy.orm import Session
from app.config import get_settings
from app.models.document import Document, DocumentChunk, DocumentStatus, IndexJobStage
from app.services.embedding import embed_text
from app.services.vector_store import store_chunks, delete_document_vectors

settings = get_settings()


def extract_text_from_pdf(file_path: Path) -> tuple[str, int]:
    import fitz

    doc = fitz.open(str(file_path))
    pages = []
    for page in doc:
        pages.append(page.get_text())
    page_count = len(doc)
    doc.close()
    return "\n".join(pages), page_count


def clean_text(text: str) -> str:
    text = re.sub(r"\s+", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    text = text.strip()
    return text


def chunk_text(text: str) -> list[str]:
    chunk_size = settings.CHUNK_SIZE
    chunk_overlap = settings.CHUNK_OVERLAP

    if len(text) <= chunk_size:
        return [text] if text else []

    chunks = []
    start = 0
    while start < len(text):
        end = start + chunk_size
        if end < len(text):
            last_period = text.rfind(".", start, end)
            last_newline = text.rfind("\n", start, end)
            split_at = max(last_period, last_newline)
            if split_at > start + chunk_size // 2:
                end = split_at + 1
        chunk = text[start:end].strip()
        if chunk:
            chunks.append(chunk)
        start = end - chunk_overlap
        if start >= len(text):
            break
    return chunks


def _set_stage(doc: Document, stage: IndexJobStage, progress: int, db: Session) -> None:
    doc.index_stage = stage
    doc.index_progress = progress
    db.commit()


def process_document(doc_id: str, db: Session) -> None:
    doc = db.query(Document).filter(Document.id == doc_id).first()
    if not doc:
        return

    doc.status = DocumentStatus.PROCESSING
    doc.error_message = None
    _set_stage(doc, IndexJobStage.QUEUED, 0, db)

    try:
        file_path = settings.UPLOAD_DIR / doc.filename
        if not file_path.exists():
            raise FileNotFoundError(f"PDF not found: {file_path}")

        _set_stage(doc, IndexJobStage.EXTRACTING, 15, db)
        raw_text, page_count = extract_text_from_pdf(file_path)
        cleaned_text = clean_text(raw_text)

        if not cleaned_text:
            doc.status = DocumentStatus.FAILED
            doc.index_stage = IndexJobStage.FAILED
            doc.error_message = "No text content extracted from PDF"
            db.commit()
            return

        _set_stage(doc, IndexJobStage.CHUNKING, 40, db)
        chunks = chunk_text(cleaned_text)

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

        _set_stage(doc, IndexJobStage.EMBEDDING, 65, db)
        chunk_ids = [c.id for c in chunk_records]
        embeddings = embed_text(chunks)

        _set_stage(doc, IndexJobStage.INDEXING, 85, db)
        store_chunks(chunks, embeddings, doc.id, chunk_ids)

        doc.chunk_count = len(chunks)
        doc.page_count = page_count
        doc.status = DocumentStatus.COMPLETED
        doc.index_stage = IndexJobStage.COMPLETED
        doc.index_progress = 100
        doc.error_message = None
        db.commit()

    except Exception as e:
        doc.status = DocumentStatus.FAILED
        doc.index_stage = IndexJobStage.FAILED
        doc.error_message = str(e)
        db.commit()


def delete_document(doc_id: str, db: Session) -> None:
    delete_document_vectors(doc_id)

    chunks = db.query(DocumentChunk).filter(DocumentChunk.document_id == doc_id).all()
    for chunk in chunks:
        db.delete(chunk)
    db.flush()
