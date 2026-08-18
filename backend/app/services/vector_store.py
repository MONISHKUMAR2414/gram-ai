import uuid
from qdrant_client import QdrantClient
from qdrant_client.models import (
    Distance,
    VectorParams,
    PointStruct,
    Filter,
    FieldCondition,
    MatchValue,
)
from app.config import get_settings

settings = get_settings()

_client = None
COLLECTION_NAME = "gramai_chunks"
VECTOR_SIZE = 384


def get_client() -> QdrantClient:
    global _client
    if _client is None:
        if settings.QDRANT_URL:
            _client = QdrantClient(url=settings.QDRANT_URL, api_key=settings.QDRANT_API_KEY or None)
        else:
            _client = QdrantClient(path=str(settings.QDRANT_PATH))
    return _client


def ensure_collection():
    client = get_client()
    collections = client.get_collections().collections
    names = [c.name for c in collections]
    if COLLECTION_NAME not in names:
        client.create_collection(
            collection_name=COLLECTION_NAME,
            vectors_config=VectorParams(size=VECTOR_SIZE, distance=Distance.COSINE),
        )


def store_chunks(
    chunks: list[str],
    embeddings: list[list[float]],
    document_id: str,
    chunk_ids: list[str],
):
    client = get_client()
    ensure_collection()

    points = []
    for i, (chunk, embedding, chunk_id) in enumerate(zip(chunks, embeddings, chunk_ids)):
        points.append(
            PointStruct(
                id=str(uuid.uuid4()),
                vector=embedding,
                payload={
                    "chunk_id": chunk_id,
                    "document_id": document_id,
                    "chunk_index": i,
                    "content": chunk,
                },
            )
        )

    client.upsert(collection_name=COLLECTION_NAME, points=points)


def search_similar(
    query_embedding: list[float],
    document_id: str | None = None,
    top_k: int = 5,
) -> list[dict]:
    client = get_client()
    ensure_collection()

    query_filter = None
    if document_id:
        query_filter = Filter(
            must=[FieldCondition(key="document_id", match=MatchValue(value=document_id))]
        )

    results = client.query_points(
        collection_name=COLLECTION_NAME,
        query=query_embedding,
        query_filter=query_filter,
        limit=top_k,
    )

    return [
        {
            "content": hit.payload.get("content", ""),
            "document_id": hit.payload.get("document_id", ""),
            "chunk_id": hit.payload.get("chunk_id", ""),
            "score": hit.score,
        }
        for hit in results.points
    ]


def delete_document_vectors(document_id: str):
    client = get_client()
    ensure_collection()

    client.delete(
        collection_name=COLLECTION_NAME,
        points_selector=Filter(
            must=[FieldCondition(key="document_id", match=MatchValue(value=document_id))]
        ),
    )
