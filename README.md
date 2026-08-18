# GRAM-AI
Link :  https://frontend-eight-liard-47.vercel.app 
AI-powered Retrieval-Augmented Generation assistant for answering questions about government schemes, agriculture, and healthcare information using uploaded PDF knowledge sources.

## Overview

GRAM-AI is a full-stack AI application that combines a React frontend with a FastAPI backend to provide document-grounded question answering. Users can authenticate, manage conversations, ask questions, view retrieved sources, and provide feedback on generated answers. Administrators and knowledge managers can upload and process PDF documents, inspect indexed chunks, test retrieval, evaluate RAG performance, monitor conversations, manage users, and view application analytics.

The backend processes uploaded PDFs by extracting their text, cleaning and chunking the content, generating vector embeddings with `all-MiniLM-L6-v2`, and storing the resulting vectors in Qdrant. User questions are passed through an intent-classification and retrieval workflow implemented with LangGraph before the retrieved context is supplied to the configured OpenAI-compatible LLM. The resulting answer includes source information and validation metadata.

The application is organized as a separate frontend and backend, with PostgreSQL used for application data and Qdrant used for vector search.

## Key Features

* User registration and login.
* JWT-based authentication.
* Role-based access control.
* Supported application roles include administrative and knowledge-management access.
* Authenticated chat interface for asking questions.
* Persistent conversation history.
* Conversation deletion.
* PDF document upload.
* PDF text extraction using PyMuPDF.
* Configurable text chunking with overlap.
* Sentence Transformer embeddings using `all-MiniLM-L6-v2`.
* Qdrant vector storage and similarity search.
* Optional filtering of retrieval results by document ID.
* Retrieval-Augmented Generation workflow.
* LangGraph-based question processing pipeline.
* Intent classification across:

  * Government
  * Agriculture
  * Healthcare
  * General
* Domain-specific prompting for different question categories.
* Source citations attached to generated responses.
* Retrieval scores displayed with response sources.
* Response validation states including verified, mock, and unsupported.
* User feedback using helpful/not-helpful ratings.
* Admin dashboard.
* Admin document management.
* Document metadata editing.
* Document processing and re-indexing.
* Indexing job monitoring and retry support.
* Knowledge-base chunk inspection.
* RAG retrieval tester.
* RAG evaluation using retrieval metrics.
* User management.
* User role management.
* User activation/deactivation.
* Conversation monitoring.
* Usage analytics.
* Local Qdrant storage for development.
* Qdrant Cloud support through environment configuration.
* OpenRouter/OpenAI-compatible LLM configuration.
* Render backend deployment configuration.
* Vercel frontend configuration.
* Centralized frontend design tokens and reusable UI primitives.

## Tech Stack

### Frontend

| Technology              | Purpose                                   |
| ----------------------- | ----------------------------------------- |
| React 18.3.1            | Frontend application                      |
| React DOM 18.3.1        | React browser rendering                   |
| React Router DOM 6.26.2 | Application routing                       |
| Vite 5.4.8              | Frontend development and production build |
| Lucide React 0.469.0    | UI icons                                  |

### Backend

| Technology                  | Purpose                           |
| --------------------------- | --------------------------------- |
| Python                      | Backend runtime                   |
| FastAPI 0.141.1             | REST API framework                |
| Uvicorn 0.52.1              | ASGI server                       |
| Pydantic 2.13.4             | Data validation                   |
| Pydantic Settings 2.15.0    | Environment configuration         |
| SQLAlchemy 2.0.52           | ORM/database access               |
| Alembic 1.19.1              | Database migrations               |
| psycopg 3.3.4               | PostgreSQL driver                 |
| bcrypt 5.0.0                | Password hashing                  |
| python-jose 3.5.0           | JWT handling                      |
| PyMuPDF 1.28.2              | PDF text extraction               |
| Sentence Transformers 5.7.0 | Text embeddings                   |
| Qdrant Client 1.19.0        | Vector database access            |
| LangChain Core 1.5.5        | LLM/RAG building blocks           |
| LangChain HuggingFace 1.2.2 | Hugging Face integration          |
| LangChain OpenAI 1.5.1      | OpenAI-compatible LLM integration |
| LangGraph 1.2.11            | RAG workflow graph                |
| OpenAI 3.1.0                | OpenAI-compatible API client      |

### Data and Infrastructure

* PostgreSQL for application data.
* Qdrant for vector storage.
* Local filesystem storage for uploaded PDF files.
* Local Qdrant storage through `qdrant_data/` when `QDRANT_URL` is not configured.
* Render deployment configuration for the backend.
* Vercel configuration for the frontend.

The backend dependency versions are defined in `backend/requirements.txt`, while frontend dependencies are defined in `frontend/package.json`.

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/MONISHKUMAR2414/gram-ai.git
cd gram-ai
```

### 2. Set up PostgreSQL

Create a PostgreSQL database named:

```text
gramai_db
```

The repository configuration expects PostgreSQL through a SQLAlchemy connection URL.

Example:

```text
postgresql+psycopg://postgres:password@localhost:5432/gramai_db
```

### 3. Set up the backend

Open a terminal in the backend directory:

```bash
cd backend
```

Create a Python virtual environment:

```bash
python -m venv .venv
```

Activate it on Windows:

```powershell
.venv\Scripts\activate
```

Activate it on Linux/macOS:

```bash
source .venv/bin/activate
```

Install the backend dependencies:

```bash
pip install -r requirements.txt
```

### 4. Configure backend environment variables

Copy the example environment file:

```bash
copy .env.example .env
```

On Linux/macOS:

```bash
cp .env.example .env
```

Update `.env` with your PostgreSQL credentials and LLM configuration.

### 5. Run database migrations

From the `backend` directory:

```bash
alembic upgrade head
```

The project contains an Alembic configuration and migration directory for database schema management.

### 6. Start the backend

```bash
uvicorn app.main:app --reload
```

The backend will normally be available at:

```text
http://localhost:8000
```

During development, FastAPI exposes:

```text
http://localhost:8000/docs
```

and:

```text
http://localhost:8000/redoc
```

The application only exposes these documentation routes when `APP_ENV=development`.

### 7. Optional: seed evaluation/demo knowledge

The repository includes `backend/scripts/seed_eval.py`, which creates an admin account and seeds government, agriculture, and healthcare knowledge into PostgreSQL and Qdrant.

Run:

```bash
python scripts/seed_eval.py
```

The seed script contains the following initial knowledge categories:

* Government schemes
* Agriculture guidance
* Healthcare information

It also creates the following development admin account if one does not already exist:

```text
Email: admin@example.com
Username: admin
Password: admin123
```

Change development credentials before using the application in any real deployment.

### 8. Set up the frontend

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create the frontend environment file:

```bash
copy .env.example .env
```

On Linux/macOS:

```bash
cp .env.example .env
```

Start the development server:

```bash
npm run dev
```

The Vite development server will display the local frontend URL in the terminal.

### 9. Build the frontend

For a production build:

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

These commands are defined directly in `frontend/package.json`.

## Configuration

### Backend Environment Variables

The backend reads configuration from `backend/.env`.

| Variable                      | Purpose                        | Example                                                           |
| ----------------------------- | ------------------------------ | ----------------------------------------------------------------- |
| `APP_NAME`                    | Application name               | `GramAI`                                                          |
| `APP_ENV`                     | Application environment        | `development`                                                     |
| `DATABASE_URL`                | PostgreSQL connection URL      | `postgresql+psycopg://postgres:password@localhost:5432/gramai_db` |
| `SECRET_KEY`                  | JWT/application secret         | `change-me-in-production`                                         |
| `ALGORITHM`                   | JWT signing algorithm          | `HS256`                                                           |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | JWT lifetime                   | `30`                                                              |
| `UPLOAD_DIR`                  | Uploaded PDF storage directory | `uploads`                                                         |
| `MAX_FILE_SIZE_MB`            | Maximum PDF size               | `50`                                                              |
| `QDRANT_PATH`                 | Local Qdrant storage path      | `qdrant_data`                                                     |
| `QDRANT_URL`                  | Optional Qdrant server URL     | `https://...`                                                     |
| `QDRANT_API_KEY`              | Optional Qdrant API key        | `...`                                                             |
| `EMBEDDING_MODEL`             | Embedding model configuration  | `all-MiniLM-L6-v2`                                                |
| `CHUNK_SIZE`                  | Text chunk size                | `1000`                                                            |
| `CHUNK_OVERLAP`               | Chunk overlap                  | `200`                                                             |
| `OPENAI_API_KEY`              | LLM API key                    | `sk-...`                                                          |
| `OPENAI_MODEL`                | LLM model                      | `gpt-4o-mini`                                                     |
| `OPENAI_BASE_URL`             | OpenAI-compatible API endpoint | `https://openrouter.ai/api/v1`                                    |
| `CORS_ORIGINS`                | Allowed frontend origins       | `http://localhost:5173,http://localhost:3000`                     |
| `RAG_TOP_K`                   | Number of retrieved chunks     | `5`                                                               |

The repository's `.env.example` configures OpenRouter as the default OpenAI-compatible base URL and supports either local Qdrant storage or a configured Qdrant service.

### Frontend Environment Variables

The frontend uses:

```text
VITE_API_BASE=/api
```

For a deployed frontend, this should point to the deployed backend API when required.

Example:

```text
VITE_API_BASE=https://your-backend-domain.example/api
```

The frontend reads this value through Vite's `import.meta.env` configuration.

### LLM Configuration

GRAM-AI uses the OpenAI Python client with a configurable base URL.

The default repository configuration is:

```text
OPENAI_MODEL=gpt-4o-mini
OPENAI_BASE_URL=https://openrouter.ai/api/v1
```

If `OPENAI_API_KEY` is not configured, the backend falls back to a mock response instead of making an LLM request.

### Vector Database Configuration

GRAM-AI uses the Qdrant collection:

```text
gramai_chunks
```

The embedding size is:

```text
384
```

and cosine similarity is used for vector search.

When `QDRANT_URL` is empty, the application uses local Qdrant storage at the configured `QDRANT_PATH`. When `QDRANT_URL` is configured, the Qdrant client connects to the remote instance.

## Usage

### Start the complete application

Run the backend in one terminal:

```bash
cd backend
.venv\Scripts\activate
uvicorn app.main:app --reload
```

Run the frontend in another terminal:

```bash
cd frontend
npm run dev
```

Open the frontend URL shown by Vite.

### Register a user

The frontend provides a registration page at:

```text
/register
```

The backend endpoint is:

```http
POST /api/auth/register
```

Example request:

```json
{
  "email": "user@example.com",
  "username": "user",
  "password": "your-password"
}
```

### Login

```http
POST /api/auth/login
```

Example:

```json
{
  "email": "user@example.com",
  "password": "your-password"
}
```

The response contains an access token and user information. The frontend stores the authentication token in browser local storage and sends it as a Bearer token on authenticated API requests.

### Ask a question

```http
POST /api/chat
Authorization: Bearer <access-token>
Content-Type: application/json
```

Example:

```json
{
  "message": "What is PM-KISAN and who is eligible?"
}
```

A conversation can also be continued by providing its `conversation_id`.

The response contains:

* Generated answer
* Retrieved sources
* Conversation ID
* Assistant message ID
* Detected domain
* Validation state

The chat workflow stores both user and assistant messages in PostgreSQL.

### Upload a PDF

PDF uploads are available through:

```http
POST /api/documents
Authorization: Bearer <admin-token>
Content-Type: multipart/form-data
```

The backend currently accepts PDF files and enforces the configured maximum file size.

### Process a document

After uploading a document:

```http
POST /api/documents/{doc_id}/process
Authorization: Bearer <admin-token>
```

The processing pipeline:

```text
PDF
  |
  v
Text Extraction
  |
  v
Text Cleaning
  |
  v
Chunking
  |
  v
Embedding Generation
  |
  v
Qdrant Indexing
  |
  v
Completed Document
```

The implementation uses PyMuPDF for extraction, configurable chunk size/overlap, Sentence Transformers for embeddings, and Qdrant for vector indexing.

### RAG question-processing workflow

The main question-answering graph is:

```text
User Question
      |
      v
Intent Classification
      |
      v
Vector Retrieval
      |
      v
Result Re-ranking
      |
      v
Context Formatting
      |
      v
LLM Answer Generation
      |
      v
Response Validation
      |
      v
Answer + Sources
```

This workflow is implemented using LangGraph and includes `classify`, `retrieve`, `rerank`, `generate`, and `validate` nodes.

## Project Structure

```text
gram-ai/
│
├── backend/
│   ├── alembic/
│   │   ├── versions/
│   │   ├── env.py
│   │   ├── README
│   │   └── script.py.mako
│   │
│   ├── app/
│   │   ├── api/
│   │   │   ├── admin.py
│   │   │   ├── auth.py
│   │   │   ├── chat.py
│   │   │   ├── documents.py
│   │   │   └── router.py
│   │   │
│   │   ├── core/
│   │   │   ├── database.py
│   │   │   ├── dependencies.py
│   │   │   └── security.py
│   │   │
│   │   ├── evaluation/
│   │   │   ├── dataset.py
│   │   │   ├── evaluator.py
│   │   │   └── metrics.py
│   │   │
│   │   ├── models/
│   │   │   ├── conversation.py
│   │   │   ├── document.py
│   │   │   └── user.py
│   │   │
│   │   ├── schemas/
│   │   │   ├── admin.py
│   │   │   ├── auth.py
│   │   │   ├── chat.py
│   │   │   └── document.py
│   │   │
│   │   ├── services/
│   │   │   ├── chains.py
│   │   │   ├── document_processor.py
│   │   │   ├── embedding.py
│   │   │   ├── graph.py
│   │   │   ├── graph_state.py
│   │   │   ├── intent.py
│   │   │   ├── llm.py
│   │   │   ├── rag.py
│   │   │   ├── retriever.py
│   │   │   └── vector_store.py
│   │   │
│   │   ├── config.py
│   │   └── main.py
│   │
│   ├── scripts/
│   │   └── seed_eval.py
│   │
│   ├── .env.example
│   ├── alembic.ini
│   ├── render-build.sh
│   ├── render.yaml
│   └── requirements.txt
│
├── docs/
│   └── design-system.md
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── client.js
│   │   │
│   │   ├── components/
│   │   │   ├── ui/
│   │   │   ├── AdminLayout.jsx
│   │   │   ├── ErrorBoundary.jsx
│   │   │   └── Layout.jsx
│   │   │
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   │
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   │   ├── Analytics.jsx
│   │   │   │   ├── Conversations.jsx
│   │   │   │   ├── Documents.jsx
│   │   │   │   ├── Evaluation.jsx
│   │   │   │   ├── Feedback.jsx
│   │   │   │   ├── IndexingJobs.jsx
│   │   │   │   ├── KnowledgeBase.jsx
│   │   │   │   ├── Overview.jsx
│   │   │   │   ├── RagTester.jsx
│   │   │   │   └── Users.jsx
│   │   │   ├── Chat.jsx
│   │   │   ├── Documents.jsx
│   │   │   ├── Login.jsx
│   │   │   └── Register.jsx
│   │   │
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── vercel.json
│   └── vite.config.js
│
├── pictures/
│   ├── RAG_Evaluation.png
│   ├── Screenshot 2026-08-18 102250.png
│   ├── USER_LOGIN.png
│   └── admin_Dashboard.png
│
├── AGENTS.md
└── .gitignore
```

The directory structure above reflects the current repository organization.

## API Endpoints

All backend API routers are mounted under `/api`.

### Health

| Method | Endpoint         | Access | Purpose                     |
| ------ | ---------------- | ------ | --------------------------- |
| GET    | `/api/health`    | Public | Application health check    |
| GET    | `/api/health/db` | Public | Database connectivity check |

### Authentication

| Method | Endpoint             | Access        | Purpose             |
| ------ | -------------------- | ------------- | ------------------- |
| POST   | `/api/auth/register` | Public        | Register a user     |
| POST   | `/api/auth/login`    | Public        | Authenticate a user |
| GET    | `/api/auth/me`       | Authenticated | Return current user |
| GET    | `/api/auth/users`    | Admin         | List users          |

### Chat

| Method | Endpoint                                             | Access        | Purpose                        |
| ------ | ---------------------------------------------------- | ------------- | ------------------------------ |
| POST   | `/api/chat`                                          | Authenticated | Ask a RAG question             |
| POST   | `/api/chat/feedback/{message_id}`                    | Authenticated | Submit answer feedback         |
| GET    | `/api/chat/conversations`                            | Authenticated | List conversations             |
| GET    | `/api/chat/conversations/{conversation_id}`          | Authenticated | Retrieve a conversation        |
| GET    | `/api/chat/conversations/{conversation_id}/messages` | Authenticated | Retrieve conversation messages |
| DELETE | `/api/chat/conversations/{conversation_id}`          | Authenticated | Delete a conversation          |

These routes are implemented in `backend/app/api/chat.py`.

### Documents

| Method | Endpoint                          | Access        | Purpose                       |
| ------ | --------------------------------- | ------------- | ----------------------------- |
| POST   | `/api/documents`                  | Admin         | Upload a PDF                  |
| GET    | `/api/documents`                  | Authenticated | List available documents      |
| GET    | `/api/documents/{doc_id}`         | Authenticated | Retrieve document information |
| DELETE | `/api/documents/{doc_id}`         | Admin         | Delete a document             |
| POST   | `/api/documents/{doc_id}/process` | Admin         | Process/index a document      |

The document API only permits the configured file extensions, which currently defaults to PDF.

### Admin

| Method | Endpoint                                 | Purpose                         |
| ------ | ---------------------------------------- | ------------------------------- |
| GET    | `/api/admin/dashboard`                   | Admin dashboard statistics      |
| GET    | `/api/admin/documents`                   | Search/filter documents         |
| POST   | `/api/admin/documents`                   | Upload a document with metadata |
| PATCH  | `/api/admin/documents/{doc_id}`          | Update document metadata        |
| DELETE | `/api/admin/documents/{doc_id}`          | Delete a document               |
| POST   | `/api/admin/documents/{doc_id}/process`  | Process a document              |
| POST   | `/api/admin/documents/{doc_id}/reindex`  | Re-index a document             |
| GET    | `/api/admin/documents/{doc_id}/download` | Download the original PDF       |
| GET    | `/api/admin/index-jobs`                  | List indexing jobs              |
| POST   | `/api/admin/index-jobs/{doc_id}/retry`   | Retry document processing       |
| GET    | `/api/admin/documents/{doc_id}/chunks`   | Inspect document chunks         |
| POST   | `/api/admin/rag/test`                    | Test vector retrieval           |
| GET    | `/api/admin/feedback`                    | View feedback statistics        |
| GET    | `/api/admin/evaluation`                  | Run RAG evaluation              |
| GET    | `/api/admin/users`                       | List users                      |
| PATCH  | `/api/admin/users/{user_id}/role`        | Change user role                |
| PATCH  | `/api/admin/users/{user_id}/status`      | Activate/deactivate user        |
| GET    | `/api/admin/conversations`               | Monitor recent conversations    |
| GET    | `/api/admin/analytics`                   | View application analytics      |

Admin and knowledge-management access is enforced through role-based dependencies in the backend.

## Frontend Routes

### Public Routes

| Route       | Page         |
| ----------- | ------------ |
| `/login`    | Login        |
| `/register` | Registration |

### Authenticated User Routes

| Route        | Page      |
| ------------ | --------- |
| `/`          | Chat      |
| `/documents` | Documents |

### Admin / Knowledge Manager Routes

| Route                  | Page                    |
| ---------------------- | ----------------------- |
| `/admin`               | Admin overview          |
| `/admin/documents`     | Document management     |
| `/admin/jobs`          | Indexing jobs           |
| `/admin/knowledge`     | Knowledge base          |
| `/admin/rag-tester`    | RAG retrieval tester    |
| `/admin/feedback`      | Feedback                |
| `/admin/evaluation`    | RAG evaluation          |
| `/admin/conversations` | Conversation monitoring |
| `/admin/users`         | User management         |
| `/admin/analytics`     | Analytics               |

The frontend protects authenticated routes and restricts the admin application to `admin` and `knowledge_manager` roles.

## RAG Architecture

```text
                         GRAM-AI
                            |
             +--------------+--------------+
             |                             |
             v                             v
       React Frontend                 FastAPI Backend
             |                             |
             |                       Authentication
             |                             |
             |                       PostgreSQL
             |                             |
             |                     Document Processing
             |                             |
             |                    +--------+--------+
             |                    |                 |
             |                    v                 v
             |              PyMuPDF          Text Chunking
             |                                      |
             |                                      v
             |                           Sentence Transformer
             |                                      |
             |                                      v
             |                                  Qdrant
             |                                      |
             +----------> Chat Question <-----------+
                                      |
                                      v
                              Intent Classification
                                      |
                                      v
                              Similarity Retrieval
                                      |
                                      v
                                  Re-ranking
                                      |
                                      v
                              Context Formatting
                                      |
                                      v
                           OpenAI-compatible LLM
                                      |
                                      v
                              Validation + Sources
                                      |
                                      v
                                Chat Response
```

The implemented LangGraph pipeline consists of classification, retrieval, re-ranking, generation, and validation stages.

## Screenshots

The repository already contains application screenshots under `pictures/`.

### User Login

![GRAM-AI User Login](pictures/USER_LOGIN.png)

### Admin Dashboard

![GRAM-AI Admin Dashboard](pictures/admin_Dashboard.png)

### RAG Evaluation

![GRAM-AI RAG Evaluation](pictures/RAG_Evaluation.png)

### Application Screenshot

![GRAM-AI Application](pictures/Screenshot%202026-08-18%20102250.png)

## Architecture Diagram Placeholder

The following location can be used for a future dedicated architecture diagram:

```text
[pictures/architecture.png]

Recommended diagram:
React Frontend
        |
        v
FastAPI API
   |         |
   v         v
PostgreSQL  RAG Graph
                |
        +-------+-------+
        |       |       |
        v       v       v
      Intent  Qdrant   LLM
              Retrieval
```

## Evaluation

GRAM-AI includes a backend evaluation module and an admin evaluation endpoint.

The evaluation workflow uses an evaluation dataset and calculates:

* Hit Rate
* Precision@K
* Recall@K
* Mean Reciprocal Rank (MRR)
* NDCG@K
* Domain accuracy
* Context-found rate

The admin evaluation endpoint runs retrieval against the configured Qdrant index, classifies the question domain, computes retrieval metrics, and returns both per-question results and aggregate metrics.

## Contributing

Contributions are welcome.

### Development workflow

1. Fork the repository.
2. Clone your fork locally.
3. Create a dedicated branch for your change.

```bash
git checkout -b feature/your-feature
```

4. Make the required changes.
5. Keep frontend and backend changes isolated where possible.
6. Update configuration examples when adding new environment variables.
7. Update documentation when changing API behavior or project structure.
8. Run the application locally and verify the affected functionality.
9. Commit your changes.

```bash
git add .
git commit -m "Describe your change"
```

10. Push the branch.

```bash
git push origin feature/your-feature
```

11. Open a pull request describing:

    * What changed
    * Why it changed
    * Which parts of the application were affected
    * Any required environment or database changes

### Code organization guidelines

* Keep FastAPI routes in `backend/app/api/`.
* Keep database models in `backend/app/models/`.
* Keep request/response schemas in `backend/app/schemas/`.
* Keep RAG and AI processing logic in `backend/app/services/`.
* Keep evaluation functionality in `backend/app/evaluation/`.
* Keep React pages in `frontend/src/pages/`.
* Keep reusable UI primitives in `frontend/src/components/ui/`.
* Keep API communication in `frontend/src/api/`.
* Keep authentication state in `frontend/src/context/`.
* Do not commit real API keys, database credentials, or production secrets.
* Use `.env.example` files to document required configuration.

## Design System

The repository includes a frontend design-system document at:

```text
docs/design-system.md
```

The design system defines centralized color, typography, spacing, radius, shadow, motion, breakpoint, and z-index tokens along with reusable UI primitives.

Reusable UI components include:

* `Button`
* `Field`
* `Card`
* `Badge`
* `Modal`
* `ConfirmDialog`
* `Skeleton`
* `EmptyState`
* `Alert`
* `Toast`
* `ErrorBoundary`

The design system also specifies accessibility and responsive UI conventions such as visible focus states, reduced-motion support, responsive sidebar behavior, and horizontally scrollable tables.

## Deployment

### Backend on Render

The repository contains:

```text
backend/render.yaml
backend/render-build.sh
```

The Render configuration defines a Python web service named:

```text
gramai-backend
```

with:

```text
Build command:
./render-build.sh

Start command:
uvicorn app.main:app --host 0.0.0.0 --port 10000
```

The build script:

1. Installs `requirements.txt`.
2. Runs `alembic upgrade head`.
3. Pre-downloads `all-MiniLM-L6-v2`.

The Render configuration also defines a PostgreSQL database named `gramai-db`.

### Frontend on Vercel

The frontend includes:

```text
frontend/vercel.json
```

and is built using Vite.

Production build:

```bash
npm run build
```

The deployed frontend should be configured with the backend API URL through:

```text
VITE_API_BASE
```

The repository's frontend environment example documents `/api` as the default API base path and notes that production deployments can point this value at the deployed backend.

## Security Considerations

* Do not use the default `SECRET_KEY` in production.
* Do not commit `.env` files containing real credentials.
* Use a strong production PostgreSQL password.
* Use a production-grade secret for JWT signing.
* Configure `CORS_ORIGINS` with only trusted frontend origins.
* Configure `OPENAI_API_KEY` through the deployment platform's secret/environment-variable system.
* Configure `QDRANT_API_KEY` securely when using Qdrant Cloud.
* Change or remove the development admin credentials created by `seed_eval.py` before production use.
* Uploaded PDF files are stored on the backend filesystem according to `UPLOAD_DIR`.

## License

No license file is currently included in this repository.

Until a license is explicitly added by the project owner, users should not assume that the repository is licensed for unrestricted redistribution, modification, or commercial use.

## Author

**Monish Kumar S**

GitHub:

https://github.com/MONISHKUMAR2414

Repository:

https://github.com/MONISHKUMAR2414/gram-ai

## Related Documentation and Resources

* Repository:
  https://github.com/MONISHKUMAR2414/gram-ai

* Frontend design system:
  `docs/design-system.md`

* Backend API documentation during development:
  `http://localhost:8000/docs`

* FastAPI ReDoc during development:
  `http://localhost:8000/redoc`

* Backend configuration template:
  `backend/.env.example`

* Frontend configuration template:
  `frontend/.env.example`

* Backend dependency specification:
  `backend/requirements.txt`

* Frontend dependency specification:
  `frontend/package.json`

* Database migration configuration:
  `backend/alembic.ini`

* Render backend deployment:
  `backend/render.yaml`

* Render build script:
  `backend/render-build.sh`

## Repository Status

GRAM-AI currently contains a working full-stack implementation with:

* React frontend
* FastAPI backend
* PostgreSQL persistence
* JWT authentication
* PDF ingestion
* Sentence Transformer embeddings
* Qdrant vector search
* LangGraph RAG workflow
* OpenAI-compatible LLM integration
* Source-grounded responses
* Feedback collection
* Admin management
* RAG evaluation
* Analytics
* Render deployment configuration
* Vercel frontend configuration

This README describes the functionality and structure currently present in the repository rather than documenting features that are not implemented in the source code.
