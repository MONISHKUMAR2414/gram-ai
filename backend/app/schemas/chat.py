from pydantic import BaseModel
from datetime import datetime


class ChatRequest(BaseModel):
    message: str
    conversation_id: str | None = None
    document_id: str | None = None


class SourceResponse(BaseModel):
    content: str
    document_id: str
    score: float
    citation: str


class ChatResponse(BaseModel):
    answer: str
    sources: list[SourceResponse]
    conversation_id: str
    message_id: str
    domain: str | None = None
    validation: str | None = None


class MessageResponse(BaseModel):
    id: str
    role: str
    content: str
    sources_json: str | None
    feedback_rating: str | None = None
    created_at: datetime
    domain: str | None = None
    validation: str | None = None

    model_config = {"from_attributes": True}


class ConversationResponse(BaseModel):
    id: str
    title: str
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class ConversationListResponse(BaseModel):
    conversations: list[ConversationResponse]
    total: int
