import "dotenv/config";
import express from "express";
import multer from "multer";
import fs from "fs";
import { indexDocument, askQuestion } from "./ragService.js";
import cors from "cors";

const app = express();
app.use(express.json());
app.use(cors());

const STORE_PATH = "./vectorstore";

if (!fs.existsSync("uploads")) fs.mkdirSync("uploads");

const upload = multer({ dest: "uploads/" });

app.post("/index", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });
    const result = await indexDocument(req.file.path);
    // Pass the original filename back so the frontend can display it
    res.json({
      message: "Document indexed successfully",
      filename: req.file.originalname,
      ...result,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.post("/chat", async (req, res) => {
  try {
    const { question } = req.body;
    if (!question)
      return res.status(400).json({ error: "question is required" });
    const result = await askQuestion(question);
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Delete the entire vector store so the user can start fresh
app.delete("/reset", (req, res) => {
  try {
    if (fs.existsSync(STORE_PATH)) {
      fs.rmSync(STORE_PATH, { recursive: true, force: true });
    }
    res.json({ message: "Database reset successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`RAG server running on port ${PORT}`));
