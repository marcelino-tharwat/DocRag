import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { OpenAIEmbeddings, ChatOpenAI } from "@langchain/openai";
import { FaissStore } from "@langchain/community/vectorstores/faiss";
import fs from "fs";

const STORE_PATH = "./vectorstore";

const embeddings = new OpenAIEmbeddings({
  model: "text-embedding-3-small",
  apiKey: process.env.OPENAI_API_KEY,
});

export async function indexDocument(filePath) {
  const loader = new PDFLoader(filePath);
  const docs = await loader.load();

  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 1000,
    chunkOverlap: 200,
    separators: ["\n\n", "\n", " ", ""],
  });
  const chunks = await splitter.splitDocuments(docs);

  // If a store already exists, load it and add to it — don't overwrite
  const storeExists = fs.existsSync(`${STORE_PATH}/faiss.index`);
  if (storeExists) {
    const store = await FaissStore.load(STORE_PATH, embeddings);
    await store.addDocuments(chunks);
    await store.save(STORE_PATH);
  } else {
    const store = await FaissStore.fromDocuments(chunks, embeddings);
    await store.save(STORE_PATH);
  }

  return { pages: docs.length, chunks: chunks.length };
}

export async function askQuestion(question, topK = 4) {
  const store = await FaissStore.load(STORE_PATH, embeddings);

  const results = await store.similaritySearch(question, topK);

  const context = results.map((x) => x.pageContent).join("\n---\n");

  const llm = new ChatOpenAI({
    model: "gpt-4o-mini",
    apiKey: process.env.OPENAI_API_KEY,
    temperature: 0.2,
  });

  const prompt = `You are a helpful assistant answering questions about a document.
Use the context below to answer the question. You may summarize, infer the document type,
or describe its general content based on what you see.
Always respond in the same language the user used in their question.
Only say "I don't know" if the context is completely unrelated to the question.

Context:
${context}

Question: ${question}

Answer:`;

  const response = await llm.invoke(prompt);

  return {
    answer: response.content,
    sources: results.map((r) => ({
      page: r.metadata?.loc?.pageNumber,
      snippet: r.pageContent.slice(0, 150),
    })),
  };
}
