# GramAI — Agent Instructions

## Run Server
```
cd backend
.\venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

## Run Frontend (Phase 10)
```
cd frontend
npm install
npm run dev
```
Open http://localhost:5173 (proxies /api to backend on 127.0.0.1:8000)

## Build Frontend
```
cd frontend
npm run build
```

## Run Evaluation (Phase 12)
```
# Seed evaluation documents (idempotent)
cd backend
.\venv\Scripts\python.exe scripts\seed_eval.py

# Run evaluation on LangGraph pipeline
.\venv\Scripts\python.exe -m app.evaluation.evaluator
```
Reports are saved to `backend/eval_reports/eval_report_<timestamp>.json`. Metrics: hit_rate, precision@k, recall@k, MRR, NDCG@k, domain_accuracy, context_found_rate, validation_distribution.

## Install Dependencies
```
backend\venv\Scripts\pip.exe install -r backend\requirements.txt
```

## Test Endpoints
```
# Root
Invoke-RestMethod -Uri "http://127.0.0.1:8000/"

# Health check
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/health"

# DB health check
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/health/db"

# Docs
Start-Process "http://127.0.0.1:8000/docs"
```

## Auth Endpoints
```
# Register
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/auth/register" -Method Post -ContentType "application/json" -Body '{"email":"user@example.com","username":"user","password":"pass123","role":"citizen"}'

# Login
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/auth/login" -Method Post -ContentType "application/json" -Body '{"email":"user@example.com","password":"pass123"}'

# Get me (with token)
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/auth/me" -Headers @{"Authorization"="Bearer <token>"}

# List users (admin only)
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/auth/users" -Headers @{"Authorization"="Bearer <admin_token>"}
```

## Document Endpoints
```
# Upload PDF (admin only)
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/documents" -Method Post -Headers @{"Authorization"="Bearer <admin_token>"} -InFile "path/to/file.pdf" -ContentType "multipart/form-data"

# List documents
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/documents" -Headers @{"Authorization"="Bearer <token>"}

# Get document by ID
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/documents/<doc_id>" -Headers @{"Authorization"="Bearer <token>"}

# Delete document (admin only)
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/documents/<doc_id>" -Method Delete -Headers @{"Authorization"="Bearer <admin_token>"}

# Process document (admin only)
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/documents/<doc_id>/process" -Method Post -Headers @{"Authorization"="Bearer <admin_token>"}
```

## Chat Endpoints
```
# Chat (with RAG)
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/chat" -Method Post -ContentType "application/json" -Body '{"message":"What is PM-KISAN?"}' -Headers @{"Authorization"="Bearer <token>"}

# List conversations
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/chat/conversations" -Headers @{"Authorization"="Bearer <token>"}

# Get conversation messages
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/chat/conversations/<id>/messages" -Headers @{"Authorization"="Bearer <token>"}

# Feedback
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/chat/feedback/<message_id>" -Method Post -ContentType "application/json" -Body '{"rating":"helpful","reason":"Great!"}' -Headers @{"Authorization"="Bearer <token>"}

# Delete conversation
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/chat/conversations/<id>" -Method Delete -Headers @{"Authorization"="Bearer <token>"}
```

## Admin Endpoints (admin/knowledge_manager only)
```
# Dashboard overview
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/admin/dashboard" -Headers @{"Authorization"="Bearer <admin_token>"}

# Documents (with search + filters: ?q=&category=&status=)
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/admin/documents" -Headers @{"Authorization"="Bearer <admin_token>"}

# Upload with metadata (multipart: file, title, category, language, state, source_url)
curl.exe -X POST "http://127.0.0.1:8000/api/admin/documents" -H "Authorization: Bearer <admin_token>" -F "file=@doc.pdf" -F "title=PM Kisan" -F "category=government" -F "language=English"

# Update metadata (PATCH: title/category/language/state/source_url)
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/admin/documents/<id>" -Method Patch -ContentType "application/json" -Body '{"category":"agriculture"}' -Headers @{"Authorization"="Bearer <admin_token>"}

# Delete / process / reindex / download
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/admin/documents/<id>" -Method Delete -Headers @{"Authorization"="Bearer <admin_token>"}
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/admin/documents/<id>/process" -Method Post -Headers @{"Authorization"="Bearer <admin_token>"}
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/admin/documents/<id>/reindex" -Method Post -Headers @{"Authorization"="Bearer <admin_token>"}
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/admin/documents/<id>/download" -Headers @{"Authorization"="Bearer <admin_token>"}

# Indexing jobs (stage/progress) + retry failed
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/admin/index-jobs" -Headers @{"Authorization"="Bearer <admin_token>"}
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/admin/index-jobs/<id>/retry" -Method Post -Headers @{"Authorization"="Bearer <admin_token>"}

# Knowledge base chunks
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/admin/documents/<id>/chunks" -Headers @{"Authorization"="Bearer <admin_token>"}

# RAG retrieval tester
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/admin/rag/test" -Method Post -ContentType "application/json" -Body '{"query":"PM Kisan","top_k":10}' -Headers @{"Authorization"="Bearer <admin_token>"}

# Feedback aggregate / RAG evaluation / conversations
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/admin/feedback" -Headers @{"Authorization"="Bearer <admin_token>"}
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/admin/evaluation" -Headers @{"Authorization"="Bearer <admin_token>"}
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/admin/conversations" -Headers @{"Authorization"="Bearer <admin_token>"}

# Users + role/status updates
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/admin/users" -Headers @{"Authorization"="Bearer <admin_token>"}
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/admin/users/<id>/role" -Method Patch -ContentType "application/json" -Body '{"role":"knowledge_manager"}' -Headers @{"Authorization"="Bearer <admin_token>"}
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/admin/users/<id>/status" -Method Patch -ContentType "application/json" -Body '{"is_active":false}' -Headers @{"Authorization"="Bearer <admin_token>"}

# Analytics
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/admin/analytics" -Headers @{"Authorization"="Bearer <admin_token>"}
```

## Environment Variables (.env)
```
APP_NAME=GramAI
APP_ENV=development
DATABASE_URL=postgresql+psycopg://postgres:password@localhost:5432/gramai_db
SECRET_KEY=your-secret-key
OPENAI_API_KEY=sk-your-key-here    # Optional: enables AI answers (OpenRouter key sk-or-v1-... works too)
OPENAI_BASE_URL=https://openrouter.ai/api/v1   # Default; uncomment/set to use OpenRouter
OPENAI_MODEL=gpt-4o-mini
```

## Database Migrations
```
# Create new migration
cd backend
.\venv\Scripts\python.exe -m alembic revision --autogenerate -m "description"

# Apply migrations
.\venv\Scripts\python.exe -m alembic upgrade head

# Rollback
.\venv\Scripts\python.exe -m alembic downgrade -1
```

## Project Structure
```
backend/
  app/
    __init__.py
    main.py              # FastAPI app entry point
    config.py            # Settings via pydantic-settings
    core/
      __init__.py
      database.py        # SQLAlchemy engine, session, Base
      dependencies.py    # FastAPI dependencies (get_db)
      security.py        # Password hashing, JWT, auth deps
    api/
      __init__.py
      router.py          # Health routes
      auth.py            # Registration, login, profile
      documents.py       # PDF upload, list, get, delete, process
      chat.py            # Chat with RAG, conversations, feedback
      admin.py           # Admin dashboard (documents, jobs, KB, RAG test, feedback, eval, users, analytics)
    models/
      __init__.py        # Exports all models
      user.py            # User model (citizen/farmer/admin/knowledge_manager/support_agent)
      document.py        # Document, DocumentChunk models (+ category/language/state/source_url/index stage)
      conversation.py    # Conversation, Message models (+ feedback rating/reason, latency_ms)
    schemas/
      auth.py            # Register/login/token schemas
      document.py        # Document response schemas
      chat.py            # Chat request/response schemas
      admin.py           # Admin dashboard response schemas
    services/
      document_processor.py  # PDF extraction, cleaning, chunking (+ stage tracking)
      embedding.py           # Sentence-transformers embeddings
      vector_store.py        # Qdrant vector storage
      llm.py                 # OpenAI LLM wrapper
      rag.py                 # RAG pipeline (retrieve → prompt → generate)
      retriever.py           # LangChain retriever (Qdrant)
      chains.py              # LangChain chains and prompt templates
      graph_state.py         # LangGraph state schema
      intent.py              # Intent classifier (government/agriculture/healthcare/general)
      graph.py               # LangGraph workflow (classify → retrieve → rerank → generate → validate)
    evaluation/
      __init__.py
      dataset.py             # Eval questions + expected domains/terms
      metrics.py             # hit_rate, precision@k, recall@k, MRR, NDCG
      evaluator.py           # Runs pipeline + saves JSON report
  scripts/
    seed_eval.py             # Seeds government/agriculture/healthcare docs
  alembic/
    env.py               # Alembic config (reads .env)
    versions/            # Migration files
  alembic.ini
  venv/
  requirements.txt
  uploads/               # Uploaded PDFs (gitignored)
  qdrant_data/           # Qdrant local storage (gitignored)
  .env
  .env.example
frontend/
  package.json
  vite.config.js         # Proxies /api → 127.0.0.1:8000
  index.html
  src/
    main.jsx             # React entry (BrowserRouter)
    App.jsx              # Routes + auth guards (incl. admin routes)
    index.css            # Global styles (incl. admin dashboard)
    api/
      client.js          # Fetch wrapper with JWT, API methods (incl. admin.*)
    context/
      AuthContext.jsx    # Auth state (login/register/logout)
    components/
      Layout.jsx         # Sidebar layout + nav
      AdminLayout.jsx    # Admin sidebar + nav (10 sections)
    pages/
      Login.jsx          # Sign-in
      Register.jsx       # Sign-up (citizen/farmer)
      Chat.jsx           # Chat UI (conversations, sources, feedback)
      Documents.jsx      # Admin document upload/process/delete
      admin/
        Overview.jsx     # Dashboard cards + recent activity
        Documents.jsx    # Document mgmt + upload modal (metadata)
        IndexingJobs.jsx # Live job progress (auto-refresh)
        KnowledgeBase.jsx# Chunk explorer
        RagTester.jsx    # Retrieval tester + answer generation
        Feedback.jsx     # 👍/👎 feedback aggregate
        Evaluation.jsx   # RAG eval metrics + per-item table
        Conversations.jsx# Conversation monitoring
        Users.jsx        # Role/status management
        Analytics.jsx    # Charts (questions/day, topics, languages)
```

## Auth Flow
- **Register**: `POST /api/auth/register` → creates user, returns JWT
- **Login**: `POST /api/auth/login` → returns JWT + user
- **Me**: `GET /api/auth/me` → current user profile (requires Bearer token)
- **Admin**: `GET /api/auth/users` → list all users (admin only)

## Document Flow
- **Upload**: `POST /api/documents` → admin uploads PDF, stored in `uploads/`
- **List**: `GET /api/documents` → admin sees all, users see own
- **Get**: `GET /api/documents/<id>` → document details
- **Delete**: `DELETE /api/documents/<id>` → removes file + DB + vectors (admin only)
- **Process**: `POST /api/documents/<id>/process` → extract, embed, store vectors

## Chat Flow
- **Chat**: `POST /api/chat` → RAG query, returns answer + sources
- **Conversations**: `GET /api/chat/conversations` → list user's conversations
- **Messages**: `GET /api/chat/conversations/<id>` → get conversation history
- **Delete**: `DELETE /api/chat/conversations/<id>` → remove conversation

## RAG Pipeline
1. **Query**: User sends question
2. **Embed**: Query converted to vector using sentence-transformers
3. **Search**: Find top 5 similar chunks in Qdrant
4. **Context**: Build context from retrieved chunks with citations
5. **Generate**: LLM generates grounded answer using context
6. **Return**: Answer + source citations

## LangGraph Pipeline (Phase 9)
1. **Classify**: Intent classifier routes question → government/agriculture/healthcare/general
2. **Retrieve**: LangChain QdrantRetriever fetches top-K chunks (optional document_id filter)
3. **Rerank**: Score-descending ordering of retrieved chunks
4. **Generate**: Domain-specific prompt + LLM generates grounded answer
5. **Validate**: Citation check (verified/mock/unsupported)
6. **Return**: Answer + sources + domain + validation

## Processing Pipeline
1. **Extract**: PyMuPDF extracts text from each PDF page
2. **Clean**: Normalize whitespace, remove excessive newlines
3. **Chunk**: Split into ~1000 char chunks with 200 char overlap
4. **Embed**: sentence-transformers generates 384-dim vectors
5. **Store**: Save chunks to PostgreSQL + vectors to Qdrant
6. **Track**: Stage progress: queued → extracting(15) → chunking(40) → embedding(65) → indexing(85) → completed(100); status pending/processing/completed/failed

## Vector Store
- **Model**: `all-MiniLM-L6-v2` (384 dimensions)
- **Storage**: Qdrant (local mode, `qdrant_data/`)
- **Collection**: `gramai_chunks`
- **Metadata**: document_id, chunk_id, content

## LLM
- **Provider**: OpenAI (gpt-4o-mini default)
- **Fallback**: Mock mode when no API key configured
- **To enable**: Add `OPENAI_API_KEY=sk-...` to `.env`

## Database Tables
- `users` — User accounts (citizen/farmer/admin/knowledge_manager/support_agent)
- `documents` — Uploaded PDFs (status, chunk_count, page_count, category, language, state, source_url, index_stage, index_progress)
- `document_chunks` — Extracted text chunks with content
- `conversations` — Chat sessions
- `messages` — Chat messages (feedback_rating, feedback_reason, latency_ms)

## Conventions
- Python 3.12
- FastAPI + SQLAlchemy + Alembic
- Pydantic v2 for validation
- bcrypt for password hashing
- python-jose for JWT
- PyMuPDF for PDF extraction
- sentence-transformers for embeddings
- Qdrant for vector storage
- OpenAI for LLM generation
- LangChain for RAG chains
- LangGraph for agent workflows
- UUID primary keys
- UTC timestamps
- No comments unless asked
