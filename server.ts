import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import fs from "fs/promises";

dotenv.config();

const DB_PATH = path.join(process.cwd(), "db.json");

async function ensureDb() {
  try {
    await fs.access(DB_PATH);
  } catch {
    const initialData = {
      classes: [],
      students: [],
      results: [],
      lessons: [],
      exams: [],
      subjects: []
    };
    await fs.writeFile(DB_PATH, JSON.stringify(initialData, null, 2));
  }
}

async function readDb() {
  await ensureDb();
  const data = await fs.readFile(DB_PATH, "utf-8");
  return JSON.parse(data);
}

async function saveDb(data: any) {
  await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2));
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Data Persistence Endpoints
  app.get("/api/db", async (req, res) => {
    try {
      const db = await readDb();
      res.json(db);
    } catch (error) {
      res.status(500).json({ error: "Failed to read database" });
    }
  });

  app.post("/api/db", async (req, res) => {
    try {
      const { classes, students, results, lessons, subjects, exams } = req.body;
      const db = { classes, students, results, lessons, subjects, exams };
      await saveDb(db);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to save database" });
    }
  });

  // Gemini API Proxy
  app.post("/api/analyze", async (req, res) => {
    try {
      const { studentName, marks, subjects } = req.body;
      const apiKey = process.env.GEMINI_API_KEY;
      
      if (!apiKey) {
        return res.status(500).json({ error: "Gemini API Key is not configured." });
      }

      const genAI = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
      
      const marksStr = subjects.map((s: any) => `${s.name}: ${marks[s.id] || 0}/${s.maxMarks}`).join(", ");
      
      const prompt = `
        As an expert academic counselor, provide a brief (max 100 words), encouraging, and constructive performance analysis for the student "${studentName}".
        Marks: ${marksStr}
        Focus on strengths and one area of improvement. Keep it professional for a report card.
      `;

      const result = await genAI.models.generateContent({
        model: "gemini-2.0-flash",
        contents: prompt
      });
      res.json({ analysis: result.text });
    } catch (error: any) {
      console.error("Gemini Error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
