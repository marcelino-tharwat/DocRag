# 📄 DocRAG — PDF Chat with LangChain & GPT-4o

A lightweight **Retrieval-Augmented Generation (RAG)** system that lets you upload any PDF and ask questions about it in natural language.

Built with **Node.js**, **LangChain**, **FAISS**, and **OpenAI** — with a zero-dependency frontend served as a single HTML file.

---

## ✨ Features

- 📤 Upload PDF documents via drag-and-drop or file picker
- 🧠 Automatic chunking and vector indexing with FAISS
- 💬 Ask questions in Arabic or English
- 📎 Source snippets with page numbers for every answer
- 🌐 Single-file frontend (`index.html`) — no build step needed

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js (ESM) |
| API Server | Express |
| PDF Parsing | LangChain `PDFLoader` |
| Text Splitting | `RecursiveCharacterTextSplitter` |
| Embeddings | OpenAI `text-embedding-3-small` |
| Vector Store | FAISS (local, persisted to disk) |
| LLM | GPT-4o Mini |
| Frontend | Vanilla HTML/CSS/JS (no framework) |

---

## 📁 Project Structure

```
├── server.js          # Express API — /index and /chat endpoints
├── ragService.js      # LangChain RAG logic (indexing + querying)
├── index.html         # Frontend UI (open directly in browser)
├── .env               # API keys (not committed)
├── uploads/           # Temporary uploaded files (auto-created)
└── vectorstore/       # Persisted FAISS index (auto-created)
```

---

## 🚀 Getting Started

### 1. Clone the repo

```bash
git clone https://github.com/your-username/docrag.git
cd docrag
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

Create a `.env` file in the project root:

```env
OPENAI_API_KEY=sk-...
PORT=3000
```

### 4. Start the server

```bash
node server.js
```

The API will be running at `http://localhost:3000`.

### 5. Open the frontend

Open `index.html` directly in your browser — no build step required.

---

## 🔌 API Reference

### `POST /index`

Upload and index a PDF document.

**Request:** `multipart/form-data`

| Field | Type | Description |
|---|---|---|
| `file` | File | PDF file to index |

**Response:**
```json
{
  "message": "Document indexed successfully",
  "pages": 12,
  "chunks": 47
}
```

---

### `POST /chat`

Ask a question about the indexed document.

**Request:** `application/json`

```json
{
  "question": "What is the main topic of this document?"
}
```

**Response:**
```json
{
  "answer": "The document is about ...",
  "sources": [
    {
      "page": 3,
      "snippet": "First 150 characters of the relevant chunk..."
    }
  ]
}
```

---

## ⚙️ Configuration

You can tune chunking and retrieval behavior in `ragService.js`:

```js
// Chunking
chunkSize: 1000,       // Characters per chunk
chunkOverlap: 200,     // Overlap between chunks

// Retrieval
topK = 4               // Number of chunks retrieved per question
```

---

## 🔒 Notes

- The vector store is persisted locally to `./vectorstore`. Indexing a new document **overwrites** the previous index.
- Uploaded files are saved temporarily to `./uploads` but are not cleaned up automatically.
- This project is intended for local use. Do not expose it publicly without adding authentication.

---

## 📦 Dependencies

```json
"@langchain/community": "...",
"@langchain/openai": "...",
"@langchain/textsplitters": "...",
"express": "...",
"multer": "...",
"dotenv": "..."
```

Install all with:

```bash
npm install
```

---

## 🙏 Acknowledgements

- [LangChain.js](https://js.langchain.com/)
- [OpenAI API](https://platform.openai.com/)
- [FAISS](https://github.com/facebookresearch/faiss)
