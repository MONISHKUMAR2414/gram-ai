import json
import uuid
from pathlib import Path
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from fastapi.responses import FileResponse
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.config import get_settings
from app.core.dependencies import get_db
from app.core.security import require_role
from app.models.user import User, UserRole
from app.models.document import Document, DocumentChunk, DocumentStatus, DocumentCategory, IndexJobStage
from app.models.conversation import Conversation, Message, FeedbackRating
from app.schemas.admin import (
    AdminDashboardResponse,
    AdminDocumentUpdate,
    IndexJobResponse,
    ChunkResponse,
    RetrievalTestResponse,
    RetrievalTestResult,
    FeedbackAggregate,
    FeedbackStats,
    EvalReportResponse,
    UserAdminListResponse,
    UserAdminResponse,
    UserRoleUpdate,
    UserStatusUpdate,
    ConversationMonitorResponse,
    RecentQuestion,
    AnalyticsResponse,
    DailyCount,
    TopicShare,
)
from app.services.document_processor import process_document, delete_document
from app.services.embedding import embed_query
from app.services.vector_store import search_similar
from app.services.intent import classify_intent, DOMAINS
from app.evaluation.dataset import EVAL_DATASET
from app.evaluation.metrics import compute_retrieval_metrics, has_context

router = APIRouter(prefix="/admin", tags=["admin"])
settings = get_settings()


def _admin(user: User = Depends(require_role(UserRole.ADMIN, UserRole.KNOWLEDGE_MANAGER))) -> User:
    return user


def _doc_response(doc: Document) -> dict:
    return {
        "id": doc.id,
        "filename": doc.filename,
        "original_filename": doc.original_filename,
        "title": doc.title or doc.original_filename.rsplit(".", 1)[0],
        "category": doc.category.value if doc.category else None,
        "language": doc.language or "English",
        "state": doc.state,
        "source_url": doc.source_url,
        "file_size": doc.file_size,
        "status": doc.status.value,
        "index_stage": doc.index_stage.value if doc.index_stage else None,
        "index_progress": doc.index_progress,
        "chunk_count": doc.chunk_count,
        "page_count": doc.page_count,
        "error_message": doc.error_message,
        "created_at": doc.created_at.isoformat(),
        "updated_at": doc.updated_at.isoformat(),
    }


# ── Dashboard ────────────────────────────────────────────────────────────────
@router.get("/dashboard", response_model=AdminDashboardResponse)
def admin_dashboard(db: Session = Depends(get_db), _: User = Depends(_admin)):
    docs_total = db.query(Document).count()
    docs_indexed = db.query(Document).filter(Document.status == DocumentStatus.COMPLETED).count()
    docs_processing = db.query(Document).filter(Document.status == DocumentStatus.PROCESSING).count()
    docs_failed = db.query(Document).filter(Document.status == DocumentStatus.FAILED).count()
    total_chunks = db.query(func.count(DocumentChunk.id)).scalar() or 0
    total_users = db.query(User).count()
    total_questions = db.query(Message).filter(Message.role == "user").count()

    recent = []
    latest_docs = db.query(Document).order_by(Document.created_at.desc()).limit(3).all()
    for d in latest_docs:
        recent.append({"time": d.created_at.isoformat(), "text": f"Document {d.original_filename} uploaded"})
    recent_users = db.query(User).order_by(User.created_at.desc()).limit(3).all()
    for u in recent_users:
        recent.append({"time": u.created_at.isoformat(), "text": f"New user {u.username} registered"})

    recent.sort(key=lambda r: r["time"], reverse=True)
    recent = recent[:6]

    return AdminDashboardResponse(
        documents_total=docs_total,
        documents_indexed=docs_indexed,
        documents_processing=docs_processing,
        documents_failed=docs_failed,
        total_chunks=total_chunks,
        total_users=total_users,
        total_questions=total_questions,
        recent_activity=recent,
    )


# ── Document management ──────────────────────────────────────────────────────
@router.get("/documents")
def admin_list_documents(
    q: str | None = None,
    category: DocumentCategory | None = None,
    status_filter: DocumentStatus | None = None,
    db: Session = Depends(get_db),
    _: User = Depends(_admin),
):
    query = db.query(Document)
    if q:
        like = f"%{q}%"
        query = query.filter(
            (Document.original_filename.ilike(like)) |
            (Document.title.ilike(like))
        )
    if category:
        query = query.filter(Document.category == category)
    if status_filter:
        query = query.filter(Document.status == status_filter)
    docs = query.order_by(Document.created_at.desc()).all()
    return {"documents": [_doc_response(d) for d in docs], "total": len(docs)}


@router.post("/documents", status_code=status.HTTP_201_CREATED)
async def admin_upload_document(
    file: UploadFile = File(...),
    title: str | None = Form(None),
    category: DocumentCategory | None = Form(None),
    language: str | None = Form(None),
    state: str | None = Form(None),
    source_url: str | None = Form(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(_admin),
):
    ext = file.filename.rsplit(".", 1)[-1].lower() if file.filename else ""
    if ext not in settings.ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail=f"File type '.{ext}' not allowed. Use PDF.")

    content = await file.read()
    max_bytes = settings.MAX_FILE_SIZE_MB * 1024 * 1024
    if len(content) > max_bytes:
        raise HTTPException(status_code=400, detail=f"File exceeds {settings.MAX_FILE_SIZE_MB}MB limit.")

    settings.UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    stored_name = f"{uuid.uuid4()}.pdf"
    file_path = settings.UPLOAD_DIR / stored_name
    file_path.write_bytes(content)

    doc = Document(
        filename=stored_name,
        original_filename=file.filename or "unknown.pdf",
        title=title or file.filename.rsplit(".", 1)[0],
        category=category,
        language=language or "English",
        state=state,
        source_url=source_url,
        file_size=len(content),
        status=DocumentStatus.PENDING,
        index_stage=IndexJobStage.QUEUED,
        index_progress=0,
        uploader_id=current_user.id,
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)
    return _doc_response(doc)


@router.patch("/documents/{doc_id}")
def admin_update_document(
    doc_id: str,
    update: AdminDocumentUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(_admin),
):
    doc = db.query(Document).filter(Document.id == doc_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    for field, value in update.model_dump(exclude_unset=True).items():
        setattr(doc, field, value)
    db.commit()
    db.refresh(doc)
    return _doc_response(doc)


@router.delete("/documents/{doc_id}", status_code=status.HTTP_204_NO_CONTENT)
def admin_delete_document(
    doc_id: str,
    db: Session = Depends(get_db),
    _: User = Depends(_admin),
):
    doc = db.query(Document).filter(Document.id == doc_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    delete_document(doc_id, db)
    file_path = settings.UPLOAD_DIR / doc.filename
    if file_path.exists():
        file_path.unlink()
    db.delete(doc)
    db.commit()
    return None


@router.post("/documents/{doc_id}/process")
def admin_process_document(
    doc_id: str,
    db: Session = Depends(get_db),
    _: User = Depends(_admin),
):
    doc = db.query(Document).filter(Document.id == doc_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    if doc.status == DocumentStatus.PROCESSING:
        raise HTTPException(status_code=409, detail="Document is already being processed")

    delete_document(doc_id, db)
    db.query(DocumentChunk).filter(DocumentChunk.document_id == doc_id).delete()
    doc.chunk_count = 0
    doc.status = DocumentStatus.PENDING
    db.commit()

    process_document(doc_id, db)
    db.refresh(doc)
    return _doc_response(doc)


@router.post("/documents/{doc_id}/reindex")
def admin_reindex_document(
    doc_id: str,
    db: Session = Depends(get_db),
    _: User = Depends(_admin),
):
    return admin_process_document(doc_id, db, _)


@router.get("/documents/{doc_id}/download")
def admin_download_document(
    doc_id: str,
    db: Session = Depends(get_db),
    _: User = Depends(_admin),
):
    doc = db.query(Document).filter(Document.id == doc_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    file_path = settings.UPLOAD_DIR / doc.filename
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File not found on disk")
    return FileResponse(path=file_path, filename=doc.original_filename, media_type="application/pdf")


# ── Indexing jobs ────────────────────────────────────────────────────────────
@router.get("/index-jobs", response_model=list[IndexJobResponse])
def admin_index_jobs(db: Session = Depends(get_db), _: User = Depends(_admin)):
    docs = db.query(Document).order_by(Document.updated_at.desc()).all()
    return [
        IndexJobResponse(
            id=d.id,
            filename=d.original_filename,
            status=d.status,
            stage=d.index_stage,
            progress=d.index_progress,
            chunk_count=d.chunk_count,
            error_message=d.error_message,
            updated_at=d.updated_at,
        )
        for d in docs
    ]


@router.post("/index-jobs/{doc_id}/retry")
def admin_retry_job(
    doc_id: str,
    db: Session = Depends(get_db),
    _: User = Depends(_admin),
):
    return admin_process_document(doc_id, db, _)


# ── Knowledge base explorer ──────────────────────────────────────────────────
@router.get("/documents/{doc_id}/chunks", response_model=list[ChunkResponse])
def admin_document_chunks(
    doc_id: str,
    db: Session = Depends(get_db),
    _: User = Depends(_admin),
):
    doc = db.query(Document).filter(Document.id == doc_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    chunks = db.query(DocumentChunk).filter(DocumentChunk.document_id == doc_id).order_by(DocumentChunk.chunk_index).all()
    return [
        ChunkResponse(
            id=c.id,
            chunk_index=c.chunk_index,
            content=c.content,
            page_number=c.page_number,
        )
        for c in chunks
    ]


# ── RAG retrieval tester ─────────────────────────────────────────────────────
@router.post("/rag/test", response_model=RetrievalTestResponse)
def admin_rag_test(
    payload: dict,
    db: Session = Depends(get_db),
    _: User = Depends(_admin),
):
    query = (payload.get("query") or "").strip()
    top_k = int(payload.get("top_k", 10))
    if not query:
        raise HTTPException(status_code=400, detail="Query is required")

    query_embedding = embed_query(query)
    results = search_similar(query_embedding=query_embedding, top_k=top_k)

    return RetrievalTestResponse(
        query=query,
        results=[
            RetrievalTestResult(
                rank=i,
                score=r["score"],
                document_id=r["document_id"],
                chunk_id=r.get("chunk_id", ""),
                content=r["content"],
            )
            for i, r in enumerate(results, 1)
        ],
        total=len(results),
    )


# ── Feedback ─────────────────────────────────────────────────────────────────
@router.get("/feedback", response_model=FeedbackAggregate)
def admin_feedback(db: Session = Depends(get_db), _: User = Depends(_admin)):
    rated = db.query(Message).filter(Message.feedback_rating.isnot(None)).all()
    helpful = db.query(Message).filter(Message.feedback_rating == FeedbackRating.HELPFUL).count()
    not_helpful = db.query(Message).filter(Message.feedback_rating == FeedbackRating.NOT_HELPFUL).count()
    total = helpful + not_helpful

    items = []
    for m in rated:
        conv = db.query(Conversation).filter(Conversation.id == m.conversation_id).first()
        question = None
        if conv:
            prev = (
                db.query(Message)
                .filter(Message.conversation_id == conv.id, Message.role == "user", Message.created_at < m.created_at)
                .order_by(Message.created_at.desc())
                .first()
            )
            if prev:
                question = prev.content
        items.append({
            "message_id": m.id,
            "rating": m.feedback_rating,
            "reason": m.feedback_reason,
            "question": question,
            "answer": m.content,
            "created_at": m.created_at,
        })

    return FeedbackAggregate(
        stats=FeedbackStats(
            total=total,
            helpful=helpful,
            not_helpful=not_helpful,
            helpful_pct=(helpful / total * 100) if total else 0.0,
            not_helpful_pct=(not_helpful / total * 100) if total else 0.0,
        ),
        items=items,
    )


# ── RAG Evaluation ───────────────────────────────────────────────────────────
@router.get("/evaluation", response_model=EvalReportResponse)
def admin_evaluation(db: Session = Depends(get_db), _: User = Depends(_admin)):
    rows = []
    for item in EVAL_DATASET:
        retriever_results = search_similar(query_embedding=embed_query(item.question), top_k=settings.RAG_TOP_K)
        ranked_chunks = [r["content"] for r in retriever_results]
        metrics = compute_retrieval_metrics(ranked_chunks, item.relevant_terms, k=settings.RAG_TOP_K)
        predicted = classify_intent(item.question)
        rows.append({
            "question": item.question,
            "expected_domain": item.domain,
            "predicted_domain": predicted,
            "domain_correct": predicted == item.domain,
            "context_found": has_context(ranked_chunks, item.relevant_terms),
            "hit_rate": metrics["hit_rate"],
            "precision_at_k": metrics["precision@k"],
            "recall_at_k": metrics["recall@k"],
            "mrr": metrics["mrr"],
            "ndcg_at_k": metrics["ndcg@k"],
        })

    summary = {
        "hit_rate": sum(r["hit_rate"] for r in rows) / len(rows) if rows else 0,
        "precision_at_k": sum(r["precision_at_k"] for r in rows) / len(rows) if rows else 0,
        "recall_at_k": sum(r["recall_at_k"] for r in rows) / len(rows) if rows else 0,
        "mrr": sum(r["mrr"] for r in rows) / len(rows) if rows else 0,
        "ndcg_at_k": sum(r["ndcg_at_k"] for r in rows) / len(rows) if rows else 0,
        "domain_accuracy": sum(r["domain_correct"] for r in rows) / len(rows) if rows else 0,
        "context_found_rate": sum(r["context_found"] for r in rows) / len(rows) if rows else 0,
    }
    return EvalReportResponse(
        generated_at=datetime.now(timezone.utc).isoformat(),
        dataset_size=len(rows),
        summary=summary,
        items=rows,
    )


# ── Users ────────────────────────────────────────────────────────────────────
@router.get("/users", response_model=UserAdminListResponse)
def admin_users(db: Session = Depends(get_db), _: User = Depends(_admin)):
    users = db.query(User).order_by(User.created_at.desc()).all()
    return UserAdminListResponse(
        users=[UserAdminResponse.model_validate(u) for u in users],
        total=len(users),
    )


@router.patch("/users/{user_id}/role", response_model=UserAdminResponse)
def admin_change_role(
    user_id: str,
    update: UserRoleUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(_admin),
):
    if user_id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot change your own role")
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.role = update.role
    db.commit()
    db.refresh(user)
    return UserAdminResponse.model_validate(user)


@router.patch("/users/{user_id}/status", response_model=UserAdminResponse)
def admin_user_status(
    user_id: str,
    update: UserStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(_admin),
):
    if user_id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot disable your own account")
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.is_active = update.is_active
    db.commit()
    db.refresh(user)
    return UserAdminResponse.model_validate(user)


# ── Conversation monitoring ──────────────────────────────────────────────────
@router.get("/conversations", response_model=ConversationMonitorResponse)
def admin_conversations(db: Session = Depends(get_db), _: User = Depends(_admin)):
    recent = (
        db.query(Message)
        .filter(Message.role == "user")
        .order_by(Message.created_at.desc())
        .limit(20)
        .all()
    )
    questions = []
    for m in recent:
        conv = db.query(Conversation).filter(Conversation.id == m.conversation_id).first()
        username = "anonymous"
        if conv:
            u = db.query(User).filter(User.id == conv.user_id).first()
            if u:
                username = u.username
        answer = None
        latency_ms = None
        if conv:
            reply = (
                db.query(Message)
                .filter(
                    Message.conversation_id == conv.id,
                    Message.role == "assistant",
                    Message.created_at >= m.created_at,
                )
                .order_by(Message.created_at)
                .first()
            )
            if reply:
                answer = reply.content
                latency_ms = reply.latency_ms
        questions.append(RecentQuestion(
            id=m.id,
            question=m.content[:200],
            username=username,
            answer=answer,
            latency_ms=latency_ms,
            created_at=m.created_at,
        ))
    total_convs = db.query(Conversation).count()
    total_msgs = db.query(Message).count()
    return ConversationMonitorResponse(
        recent_questions=questions,
        total_conversations=total_convs,
        total_messages=total_msgs,
    )


# ── Analytics ────────────────────────────────────────────────────────────────
@router.get("/analytics", response_model=AnalyticsResponse)
def admin_analytics(db: Session = Depends(get_db), _: User = Depends(_admin)):
    since = datetime.now(timezone.utc) - timedelta(days=7)
    day_msgs = (
        db.query(
            func.date(Message.created_at).label("day"),
            func.count(Message.id).label("count"),
        )
        .filter(Message.role == "user", Message.created_at >= since)
        .group_by(func.date(Message.created_at))
        .all()
    )
    daily = [DailyCount(date=str(d.day), count=d.count) for d in day_msgs]

    topic_counts = {}
    recent_questions = (
        db.query(Message)
        .filter(Message.role == "user")
        .order_by(Message.created_at.desc())
        .limit(500)
        .all()
    )
    for m in recent_questions:
        topic = classify_intent(m.content)
        topic_counts[topic] = topic_counts.get(topic, 0) + 1
    total_topics = sum(topic_counts.values()) or 1
    topics = [
        TopicShare(topic=t, percentage=(c / total_topics) * 100)
        for t, c in sorted(topic_counts.items(), key=lambda x: x[1], reverse=True)
    ]

    latency_rows = db.query(Message.latency_ms).filter(Message.latency_ms.isnot(None)).all()
    avg_response = sum(r[0] for r in latency_rows) / len(latency_rows) if latency_rows else 0.0

    total_questions = db.query(Message).filter(Message.role == "user").count()
    active_users = (
        db.query(func.count(func.distinct(Conversation.user_id)))
        .filter(Conversation.created_at >= since)
        .scalar()
        or 0
    )

    language_usage = {}
    for doc in db.query(Document).all():
        lang = doc.language or "English"
        language_usage[lang] = language_usage.get(lang, 0) + 1

    unanswered = [
        m.content[:200]
        for m in recent_questions
        if "[MOCK" in m.content or "no relevant information" in m.content.lower()
    ][:10]

    return AnalyticsResponse(
        daily_questions=daily,
        topics=topics,
        total_questions=total_questions,
        active_users=active_users,
        avg_response_ms=avg_response,
        avg_retrieval_ms=0.0,
        avg_llm_ms=0.0,
        language_usage=language_usage,
        unanswered_questions=unanswered,
    )