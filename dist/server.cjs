var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_vite = require("vite");
var import_genai = require("@google/genai");
var import_dotenv = __toESM(require("dotenv"), 1);
var import_promises = __toESM(require("fs/promises"), 1);
import_dotenv.default.config();
var DB_PATH = import_path.default.join(process.cwd(), "db.json");
async function ensureDb() {
  try {
    await import_promises.default.access(DB_PATH);
  } catch {
    const initialData = {
      classes: [],
      students: [],
      results: [],
      lessons: [],
      exams: [],
      subjects: []
    };
    await import_promises.default.writeFile(DB_PATH, JSON.stringify(initialData, null, 2));
  }
}
async function readDb() {
  await ensureDb();
  const data = await import_promises.default.readFile(DB_PATH, "utf-8");
  return JSON.parse(data);
}
async function saveDb(data) {
  await import_promises.default.writeFile(DB_PATH, JSON.stringify(data, null, 2));
}
async function startServer() {
  const app = (0, import_express.default)();
  const PORT = 3e3;
  app.use(import_express.default.json());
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
  app.post("/api/analyze", async (req, res) => {
    try {
      const { studentName, marks, subjects } = req.body;
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "Gemini API Key is not configured." });
      }
      const genAI = new import_genai.GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build"
          }
        }
      });
      const marksStr = subjects.map((s) => `${s.name}: ${marks[s.id] || 0}/${s.maxMarks}`).join(", ");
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
    } catch (error) {
      console.error("Gemini Error:", error);
      res.status(500).json({ error: error.message });
    }
  });
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}
startServer();
//# sourceMappingURL=server.cjs.map
