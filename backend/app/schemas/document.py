from pydantic import BaseModel
from datetime import datetime
from app.models.document import DocumentStatus


class DocumentResponse(BaseModel):
    id: str
    filename: str
    original_filename: str
    file_size: int
    status: DocumentStatus
    chunk_count: int
    page_count: int
    error_message: str | None
    uploader_id: str
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class DocumentListResponse(BaseModel):
    documents: list[DocumentResponse]
    total: int
