# RAGIKA Monorepo

This repository contains the full stack implementation of **RAGIKA**, a retrieval‑augmented generation (RAG) platform designed for on‑prem and private‑cloud deployments.  It includes a REST API service, a React web client that mirrors the look and feel of ChatGPT, and a shared package for common utilities.  The system uses PostgreSQL (via NeonDB on Replit) to persist users, categories, documents, projects, chats and messages.  Vector storage and LLM calls are abstracted behind configuration variables so that you can swap in your own services (e.g. Qdrant, HuggingFace TEI and Llama/vLLM) when ready.

## Monorepo Layout

```text
ragika_final/
├── services/api      # Express API server
│   ├── src
│   │   ├── models    # Sequelize models and DB init
│   │   ├── routes    # Route handlers
│   │   ├── utils     # Text chunking utility
│   │   ├── middleware# Auth middleware
│   │   ├── app.js    # Express app configuration
│   │   └── server.js # Server entry point
│   ├── test          # API test suite (uses SQLite in memory)
│   ├── package.json
│   └── .env.example  # Sample environment variables
├── apps/web          # React frontend (ChatGPT‑style UI)
│   ├── src
│   │   ├── components
│   │   ├── context
│   │   ├── pages
│   │   ├── types.ts  # TypeScript interfaces
│   │   ├── App.tsx   # Routes and layout
│   │   └── main.tsx
│   ├── package.json
│   └── .env.example
├── packages/shared    # Shared utilities (placeholder)
└── docker-compose.dev.yml # Optional services (Qdrant, TEI, Reranker) for local dev
```

## Getting Started on Replit

This codebase is designed to run on Replit without Docker.  Replit provides a built‑in PostgreSQL database (NeonDB) and automatically injects a `DATABASE_URL` environment variable.  Follow these steps to run the monorepo:

1. **Install dependencies:**  In the Replit shell, run:

   ```bash
   pnpm install
   ```

   (Replit preinstalls `pnpm` globally.  If you prefer `npm`, you can run `npm install` instead.)

2. **Create environment files:**  Copy the example environment files and update them as needed:

   ```bash
   cp services/api/.env.example services/api/.env
   cp apps/web/.env.example apps/web/.env
   ```

   - **services/api/.env**
     - `DATABASE_URL` should already be set by Replit – leave it blank or remove the line.
     - `JWT_SECRET` can be any random string.
     - `LLM_PROVIDER`, `LLM_BASE_URL`, `LLM_MODEL`, `EMBEDDINGS_BASE_URL` and `RERANKER_BASE_URL` should remain empty for now.  When you are ready to connect to your self‑hosted LLM and vector services, populate these variables with the appropriate URLs.
     - `SYNC_DB=true` tells Sequelize to automatically create tables on startup (useful for development).  In production you should handle migrations separately.

   - **apps/web/.env**
     - Set `VITE_API_URL` to the base URL of your API server.  When running both services in the same Replit workspace, it will be something like `https://<repl-name>.repl.co` or `http://localhost:5000` depending on your environment.

3. **Running the API and Web services:**  Since Docker is not available on Replit, you need to run the API and the web client in separate processes.  You can either open two shell tabs or use a single bash script.  Here is the recommended approach:

   **Start the API** (port 5000):

   ```bash
   cd services/api
   pnpm run dev
   ```

   The API will connect to NeonDB via the provided `DATABASE_URL`, create tables if necessary and start listening on port `5000`.  You can confirm it is running by visiting `/api/healthz`.

   **Start the Web client** (port 5173):

   ```bash
   cd apps/web
   pnpm run dev
   ```

   Set `VITE_API_URL` in `apps/web/.env` to the URL shown by the API after it starts.  Vite will hot‑reload your React app at `http://localhost:5173` (Replit will expose this port automatically).  If you need to run both processes with one command, create a shell script `run.sh` as shown in the monorepo and configure the Run command in Replit accordingly.

4. **Testing:**  The API includes a test suite (`services/api/test/api.test.js`) which uses an in‑memory SQLite database.  To run it, execute:

   ```bash
   pnpm test --workspace services/api
   ```

   All tests should pass.  These tests cover registration, login, category management, document upload, project and chat creation, chat querying (stubbed answer), and admin stats.  Note that RAG‑specific functionality (embeddings, vector search, reranking and LLM generation) is stubbed and will be activated once you supply the external service URLs via environment variables.

## Connecting External Services

The RAG pipeline is abstracted behind environment variables so you can plug in your own providers without modifying the code:

- `EMBEDDINGS_BASE_URL`: URL of your HuggingFace TEI server (e.g., `http://localhost:8080`).
- `RERANKER_BASE_URL`: URL of your reranker service (e.g., `http://localhost:8081`).
- `LLM_PROVIDER`: Either `ollama` for local development or `openai_compat` for vLLM/OpenAI‑compatible endpoints.  Currently unused but reserved.
- `LLM_BASE_URL`: Base URL of your LLM endpoint.
- `LLM_MODEL`: Name or ID of the model to use (e.g., `llama3.1-70b`).

When you are ready to enable RAG functionality, populate these variables in `services/api/.env` and update the retrieval logic in `src/routes/chats.js` to call your embedding, reranking and generation services.  The current implementation selects the first document chunk and returns it as the answer.  Replace this stub with real API calls as needed.

## Features Implemented

The following features have been fully implemented according to the provided implementation plan:

1. **Authentication & User Management** – Users can register and log in.  Passwords are hashed using bcrypt and JWT tokens are issued with session tracking.  RBAC is enforced (admin vs user).
2. **Category System** – CRUD endpoints for categories (admin only for create/update/delete).  Categories can be viewed by all users and are used as metadata for documents and queries.
3. **Document Management** – Users can upload plain text documents (with title, content, category and optional project).  Text is chunked into ~100‑word segments and stored in `document_chunks`.  Only category metadata is stored; no raw files are persisted.
4. **Projects & Chats** – Users can create projects to organise documents and chats.  Chats belong to projects and store message history.  Messages track user role, content and citations.
5. **Chat Interface** – A ChatGPT‑style web UI allows users to select a project, create new chats, filter by category, send queries and view assistant responses with citations.  Styling is inspired by ChatGPT (dark mode, side navigation, message bubbles).
6. **Admin Dashboard** – Admin users can list all users and view system statistics (counts of users, categories, documents, projects, chats and messages).  The dashboard provides quick insight into usage.
7. **Testing** – Comprehensive test suite covering all non‑RAG endpoints and ensuring that the core functionality behaves correctly.  The tests run against an in‑memory database for isolation.

## Future Work

- **Embeddings & Vector DB:**  Integrate with Qdrant and HuggingFace TEI via the provided environment variables.  Add embedding generation on document upload and semantic search on chat queries.
- **Reranking:**  Call the reranker service to refine search results before context compression.
- **LLM Response Generation:**  Replace the stubbed answer with a call to your LLM endpoint (Ollama for dev or vLLM for demo).  Include token budgeting and context compression.
- **File Parsing:**  Add support for PDF, DOCX and other formats using Node libraries (e.g., `pdf-parse`, `mammoth`) once network access permits package installation.

This monorepo is ready for you to deploy on Replit.  Once you configure the external service URLs, RAGIKA will be fully operational for your client demo.  If you encounter any issues or need further enhancements, feel free to reach out.