from pydantic import BaseModel, Field
from datetime import datetime
from app.models.document import DocumentCategory, DocumentStatus, IndexJobStage
from app.models.conversation import FeedbackRating
from app.models.user import UserRole


class AdminDashboardCard(BaseModel):
    label: str
    value: int
    icon: str = ""


class AdminDashboardResponse(BaseModel):
    documents_total: int
    documents_indexed: int
    documents_processing: int
    documents_failed: int
    total_chunks: int
    total_users: int
    total_questions: int
    recent_activity: list[dict]


class AdminDocumentUpdate(BaseModel):
    title: str | None = None
    category: DocumentCategory | None = None
    language: str | None = None
    state: str | None = None
    source_url: str | None = None


class AdminUploadRequest(BaseModel):
    title: str | None = None
    category: DocumentCategory | None = None
    language: str | None = None
    state: str | None = None
    source_url: str | None = None


class IndexJobResponse(BaseModel):
    id: str
    filename: str
    status: DocumentStatus
    stage: IndexJobStage | None
    progress: int
    chunk_count: int
    error_message: str | None
    updated_at: datetime


class ChunkResponse(BaseModel):
    id: str
    chunk_index: int
    content: str
    page_number: int | None


class RetrievalTestResult(BaseModel):
    rank: int
    score: float
    document_id: str
    chunk_id: str
    content: str


class RetrievalTestResponse(BaseModel):
    query: str
    results: list[RetrievalTestResult]
    total: int


class FeedbackResponse(BaseModel):
    message_id: str
    rating: FeedbackRating | None
    reason: str | None
    question: str | None
    answer: str | None
    created_at: datetime


class FeedbackStats(BaseModel):
    total: int
    helpful: int
    not_helpful: int
    helpful_pct: float
    not_helpful_pct: float


class FeedbackAggregate(BaseModel):
    stats: FeedbackStats
    items: list[FeedbackResponse]


class EvalItemOut(BaseModel):
    question: str
    expected_domain: str
    predicted_domain: str
    domain_correct: bool
    context_found: bool
    hit_rate: float
    precision_at_k: float
    recall_at_k: float
    mrr: float
    ndcg_at_k: float


class EvalSummary(BaseModel):
    hit_rate: float
    precision_at_k: float
    recall_at_k: float
    mrr: float
    ndcg_at_k: float
    domain_accuracy: float
    context_found_rate: float


class EvalReportResponse(BaseModel):
    generated_at: str
    dataset_size: int
    summary: EvalSummary
    items: list[EvalItemOut]


class UserAdminResponse(BaseModel):
    id: str
    email: str
    username: str
    role: UserRole
    is_active: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class UserAdminListResponse(BaseModel):
    users: list[UserAdminResponse]
    total: int


class UserRoleUpdate(BaseModel):
    role: UserRole


class UserStatusUpdate(BaseModel):
    is_active: bool


class RecentQuestion(BaseModel):
    id: str
    question: str
    username: str
    answer: str | None = None
    latency_ms: int | None = None
    created_at: datetime


class ConversationMonitorResponse(BaseModel):
    recent_questions: list[RecentQuestion]
    total_conversations: int
    total_messages: int


class DailyCount(BaseModel):
    date: str
    count: int


class TopicCount(BaseModel):
    topic: str
    count: int


class TopicShare(BaseModel):
    topic: str
    percentage: float


class AnalyticsResponse(BaseModel):
    daily_questions: list[DailyCount]
    topics: list[TopicShare]
    total_questions: int
    active_users: int
    avg_response_ms: float
    avg_retrieval_ms: float
    avg_llm_ms: float
    language_usage: dict[str, int]
    unanswered_questions: list[str]