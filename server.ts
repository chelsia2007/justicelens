import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();
console.log("GEMINI_API_KEY exists:", !!process.env.GEMINI_API_KEY);
const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

// Initialize Gemini SDK with User-Agent for telemetry
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Helper function to call generateContent with automatic model fallback when hitting 503, rate limits, or unavailability
async function generateContentWithFallback(options: {
  contents: any[];
  config?: any;
}) {
  const modelsToTry = [
    "gemini-3.5-flash",
    "gemini-3.1-pro-preview",
    "gemini-flash-latest",
    "gemini-3.1-flash-lite"
  ];
  
  let lastError: any = null;
  for (const model of modelsToTry) {
    try {
      console.log(`[GEMINI HELPER] Attempting generateContent using model: ${model}`);
      const response = await ai.models.generateContent({
        model,
        contents: options.contents,
        config: options.config,
      });
      console.log(`[GEMINI HELPER] Successfully generated content using model: ${model}`);
      return response;
    } catch (error: any) {
      console.warn(`[GEMINI HELPER] Failed using model ${model}. Error:`, error);
      lastError = error;
    }
  }
  throw lastError || new Error("All Gemini models failed to respond.");
}

const DATA_DIR = path.join(process.cwd(), "src", "data");
const CASES_JSON_PATH = path.join(DATA_DIR, "cases.json");
const DOCUMENTS_DIR = path.join(DATA_DIR, "documents");

// Helper to get all cases
function getCasesData() {
  try {
    if (fs.existsSync(CASES_JSON_PATH)) {
      const data = fs.readFileSync(CASES_JSON_PATH, "utf8");
      return JSON.parse(data);
    }
  } catch (error) {
    console.error("Error reading cases.json:", error);
  }
  return [];
}

// API: Health Check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// API: Get all cases
app.get("/api/cases", (req, res) => {
  const cases = getCasesData();
  res.json(cases);
});

// API: Get single case by ID
app.get("/api/cases/:id", (req, res) => {
  const cases = getCasesData();
  const item = cases.find((c: any) => c.id === req.params.id);
  if (item) {
    res.json(item);
  } else {
    res.status(404).json({ error: `Case ${req.params.id} not found` });
  }
});

// API: Get content of a specific document for a case
app.get("/api/cases/:id/documents/:filename", (req, res) => {
  const { id, filename } = req.params;
  const filePath = path.join(DOCUMENTS_DIR, filename);

  // Prevention against path traversal
  if (!filename.startsWith(id)) {
    return res.status(400).json({ error: "Invalid document request" });
  }

  if (fs.existsSync(filePath)) {
    try {
      const text = fs.readFileSync(filePath, "utf8");
      res.json({ filename, text });
    } catch (err) {
      res.status(500).json({ error: "Failed to read document file" });
    }
  } else {
    res.status(404).json({ error: `Document ${filename} not found` });
  }
});

// API: Chat & RAG Explainer Agent
app.post("/api/chat", async (req, res) => {
  try {
    const { message, caseId, history } = req.body;
    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: "GEMINI_API_KEY is not configured in secrets." });
    }

    const cases = getCasesData();
    let contextText = "";
    let systemPrompt = "";
    const referencedDocs: any[] = [];

    // RAG Selection Strategy
    if (caseId) {
      // Direct RAG Grounding: Load specific case and all its files
      const selectedCase = cases.find((c: any) => c.id === caseId);
      if (selectedCase) {
        contextText += `=== CORE METADATA FOR ${selectedCase.id} ===\n`;
        contextText += `Title: ${selectedCase.title}\n`;
        contextText += `Crime Type: ${selectedCase.crimeType}\n`;
        contextText += `Jurisdiction: State of ${selectedCase.state}, District of ${selectedCase.district}\n`;
        contextText += `FIR Date: ${selectedCase.firDate}\n`;
        contextText += `Accused: ${selectedCase.accused.map((a: any) => `${a.name} (${a.roleStatus})`).join(", ")}\n`;
        contextText += `Current Case Status: ${selectedCase.currentStatus}\n`;
        contextText += `Investigation Summary: ${selectedCase.investigationSummary}\n`;
        contextText += `Charge Sheet Sections: ${selectedCase.chargeSheetDetails.sections.join(", ")}\n`;
        contextText += `Bail Application Status: Applied: ${selectedCase.bailStatus.applied}, Status: ${selectedCase.bailStatus.status}, Reason: ${selectedCase.bailStatus.reasoning}\n`;
        if (selectedCase.finalJudgment.date) {
          contextText += `Final Judgment: Decision: ${selectedCase.finalJudgment.decision}, Sentence: ${selectedCase.finalJudgment.sentence}, Reasoning: ${selectedCase.finalJudgment.reasoning}\n`;
        }
        if (selectedCase.appealStatus.filed) {
          contextText += `Appeal Status: Court: ${selectedCase.appealStatus.court}, Status: ${selectedCase.appealStatus.status}\n`;
        }
        contextText += `\n=== TIMELINE OF RELEVANT EVENTS ===\n`;
        selectedCase.timeline.forEach((evt: any) => {
          contextText += `- ${evt.date}: ${evt.event} - ${evt.description}\n`;
        });

        // Load files content for RAG context
        contextText += `\n=== DETAILED RETRIEVED PRIMARY SOURCE DOCUMENTS ===\n`;
        for (const doc of selectedCase.documents) {
          const docPath = path.join(DOCUMENTS_DIR, doc.filename);
          if (fs.existsSync(docPath)) {
            const docContent = fs.readFileSync(docPath, "utf8");
            contextText += `\n[DOCUMENT ID: ${doc.id} | TYPE: ${doc.type} | TITLE: ${doc.title}]\n`;
            contextText += `File: ${doc.filename}\n`;
            contextText += `Content:\n${docContent}\n`;
            contextText += `----------------------------------------------------\n`;
            referencedDocs.push({ id: doc.id, title: doc.title, filename: doc.filename, type: doc.type });
          }
        }

        systemPrompt = `You are the JusticeLens Explainable AI Agent, a legal-domain expert system designed to analyze and explain cases from the JusticeLens Fictional Criminal Justice Dataset.
The user is asking a question specifically about: "${selectedCase.title}" (${selectedCase.id}).
You have been provided with the complete structured metadata and all primary source files (FIR, Investigation Reports, Bail Orders, Court Orders, and Judgments) for this case in the context.

CRITICAL INSTRUCTIONS:
1. Base your answer STRICTLY on the provided case data and retrieved documents in the context. Do not invent any facts, dates, witnesses, or evidence.
2. Provide an extremely clear, detailed, and professional explanation of the case facts, legal issues, evidence validity, and decision reasoning.
3. Call out specific files or documents by name (e.g., "According to the FIR filed on ${selectedCase.firDate} (${selectedCase.id}-FIR.txt)..." or "In the Bail Order dated ${selectedCase.bailStatus.date}, the judge ruled...") to make your reasoning transparent and "explainable".
4. If asked about status, clearly detail why the accused is convicted, acquitted, or under trial based on the evidence timeline.
5. If the requested information is not in the context, state that clearly rather than hallucinating.`;
      }
    } else {
      // Global RAG Grounding: Search across all cases
      // If the query mentions a case ID like CASE-2026-10XX, load its document files
      const match = message.match(/CASE-2026-\d{4}/gi);
      let loadedSpecificDocs = false;

      if (match) {
        const foundId = match[0].toUpperCase();
        const selectedCase = cases.find((c: any) => c.id === foundId);
        if (selectedCase) {
          contextText += `=== AUTOMATICALLY RETRIEVED CONTEXT FOR ${selectedCase.id} ===\n`;
          contextText += `Title: ${selectedCase.title}\n`;
          contextText += `Summary: ${selectedCase.investigationSummary}\n`;
          contextText += `Status: ${selectedCase.currentStatus}\n`;
          // Load document files for that case
          for (const doc of selectedCase.documents) {
            const docPath = path.join(DOCUMENTS_DIR, doc.filename);
            if (fs.existsSync(docPath)) {
              const docContent = fs.readFileSync(docPath, "utf8");
              contextText += `\n[DOCUMENT ID: ${doc.id} | TYPE: ${doc.type}]\n${docContent}\n`;
              referencedDocs.push({ id: doc.id, title: doc.title, filename: doc.filename, type: doc.type });
            }
          }
          loadedSpecificDocs = true;
        }
      }

      // If no specific case was loaded, load catalog index of all 20 cases
      if (!loadedSpecificDocs) {
        contextText += `=== COMPREHENSIVE CRIMINAL JUSTICE CATALOG INDEX (20 CASES) ===\n`;
        cases.forEach((c: any) => {
          contextText += `Case ID: ${c.id}\n`;
          contextText += `Title: ${c.title}\n`;
          contextText += `Crime Type: ${c.crimeType}\n`;
          contextText += `Location: ${c.district}, ${c.state}\n`;
          contextText += `FIR Date: ${c.firDate}\n`;
          contextText += `Accused list: ${c.accused.map((a: any) => `${a.name} (${a.roleStatus})`).join(", ")}\n`;
          contextText += `Current Status: ${c.currentStatus}\n`;
          contextText += `Bail: ${c.bailStatus.status}\n`;
          if (c.finalJudgment.date) {
            contextText += `Judgment: ${c.finalJudgment.decision} (${c.finalJudgment.sentence})\n`;
          }
          contextText += `Short Investigation: ${c.investigationSummary.substring(0, 150)}...\n`;
          contextText += `----------------------------------------------------\n`;
        });
      }

      systemPrompt = `You are the JusticeLens Explainable AI Agent, a legal-domain expert system designed to analyze and explain cases from the JusticeLens Fictional Criminal Justice Dataset.
The user is asking a global query or searching across the database of 20 fictional criminal cases.
You have been provided with either a catalog of all 20 cases or specific automatically-retrieved case documents.

CRITICAL INSTRUCTIONS:
1. Base your answer strictly on the provided index or retrieved documents. Do not invent other cases or details.
2. Answer cross-case analytics questions (e.g., "list all environmental pollution cases", "how many cases have active appeals?", "who got acquitted and why?") by reading through the dataset index.
3. Be structured, objective, and highly professional. Present your conclusions in clear lists and tables if appropriate.
4. Encourage the user to select a specific case from the list for a deep-dive file-level RAG analysis.`;
    }

    // Build chat structure
    const contents: any[] = [];
    if (history && history.length > 0) {
      // Append sanitized history
      history.forEach((h: any) => {
        contents.push({
          role: h.role,
          parts: [{ text: h.parts[0].text }]
        });
      });
    }

    // Append current user message with context
    contents.push({
      role: "user",
      parts: [{ text: `${contextText}\n\nUser Question:\n${message}` }]
    });

    const response = await generateContentWithFallback({
      contents: contents,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.2, // Low temperature for highly precise grounded RAG responses
      }
    });

    res.json({
      reply: response.text,
      sources: referencedDocs
    });

  } catch (error: any) {
    console.error("Gemini API call failed:", error);
    res.status(500).json({ error: error.message || "Failed to communicate with Gemini API." });
  }
});

// API: Generate AI Grounded Update for Followed Case (RAG-Driven)
app.post("/api/cases/:id/generate-update", async (req, res) => {
  try {
    const { id } = req.params;
    const cases = getCasesData();
    const selectedCase = cases.find((c: any) => c.id === id);

    if (!selectedCase) {
      return res.status(404).json({ error: `Case ${id} not found` });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: "GEMINI_API_KEY is not configured in secrets." });
    }

    // Load detailed RAG context of the case
    let contextText = `=== CORE METADATA FOR ${selectedCase.id} ===\n`;
    contextText += `Title: ${selectedCase.title}\n`;
    contextText += `Crime Type: ${selectedCase.crimeType}\n`;
    contextText += `Current Status: ${selectedCase.currentStatus}\n`;
    contextText += `Investigation Summary: ${selectedCase.investigationSummary}\n`;
    contextText += `Charge Sheet Details: Sections: ${selectedCase.chargeSheetDetails.sections.join(", ")}, Key Evidence: ${selectedCase.chargeSheetDetails.keyEvidence.join(", ")}\n`;
    contextText += `Bail: Status: ${selectedCase.bailStatus.status}, Reason: ${selectedCase.bailStatus.reasoning}\n`;
    if (selectedCase.finalJudgment.date) {
      contextText += `Final Judgment: Decision: ${selectedCase.finalJudgment.decision}, Sentence: ${selectedCase.finalJudgment.sentence}, Reasoning: ${selectedCase.finalJudgment.reasoning}\n`;
    }
    contextText += `\n=== TIMELINE OF EVENTS ===\n`;
    if (selectedCase.timeline) {
      selectedCase.timeline.forEach((evt: any) => {
        contextText += `- ${evt.date}: ${evt.event} - ${evt.description}\n`;
      });
    }

    // Load file contents as grounding material
    contextText += `\n=== DETAILED RETRIEVED PRIMARY SOURCE DOCUMENTS ===\n`;
    const referencedDocs = [];
    for (const doc of selectedCase.documents) {
      const docPath = path.join(DOCUMENTS_DIR, doc.filename);
      if (fs.existsSync(docPath)) {
        const docContent = fs.readFileSync(docPath, "utf8");
        contextText += `\n[DOCUMENT ID: ${doc.id} | TYPE: ${doc.type} | TITLE: ${doc.title}]\n`;
        contextText += `Content:\n${docContent.substring(0, 1500)}\n`; // first 1500 chars to save tokens
        referencedDocs.push({ id: doc.id, title: doc.title, filename: doc.filename });
      }
    }

    const systemPrompt = `You are a Senior Legal Court Registrar and Journalist AI specialized in the JusticeLens Criminal Justice Sandbox.
Your task is to generate a realistic, high-fidelity SUBSEQUENT legal update or docket event for the case: "${selectedCase.title}" (${selectedCase.id}).

Rules:
1. The update MUST be chronologically AFTER the last timeline event. Choose a realistic date in mid-2026 (e.g. between April 2026 and July 2026).
2. The event must match the case's current status: "${selectedCase.currentStatus}".
   - If "under trial": it could be a crucial prosecution witness examination, framing of secondary charges, forensic audit admissibility challenge, or a new hearing date update.
   - If "convicted": it could be an appeal hearing in a Higher Court, filing of an appellate brief, or high court petition review.
   - If "acquitted": it could be a state-sponsored challenge/appeal against acquittal, or a civil compensation petition review.
   - If "appealing": it could be a High Court hearing, order for record submission, or stay of execution application.
3. You must provide:
   - "event": A crisp, formal legal headline for the docket update.
   - "description": A concise, factual summary (1-2 sentences) of the new hearing or docket action.
   - "aiExplanation": A deep-dive RAG-driven AI explanation (at least 2 substantial paragraphs) in plain language, explaining EXACTLY how this new update directly connects to the existing case charges (IPC/BNS sections), evidence (e.g., forensic reports, confessions, laptop logs), and the primary source documents provided in the context. Be professional and cite specific document IDs or filenames from the context (e.g., "${selectedCase.id}-FIR.txt" or "Bail Order") to justify why this outcome occurred.

You MUST respond ONLY with a JSON object in the following format:
{
  "date": "YYYY-MM-DD",
  "event": "Headline of the update",
  "description": "Factual summary of the update...",
  "aiExplanation": "A detailed 2-paragraph RAG-grounded AI explanation of how this update connects to the case files, citing sections and files..."
}`;

    const response = await generateContentWithFallback({
      contents: [
        {
          role: "user",
          parts: [{ text: `${contextText}\n\nGenerate the next docket update with AI explanation in strict JSON format according to instructions.` }]
        }
      ],
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
        responseMimeType: "application/json",
      }
    });

    const parsedResponse = JSON.parse(response.text.trim());
    res.json({
      id: "upd-" + Math.floor(100000 + Math.random() * 900000),
      caseId: selectedCase.id,
      caseTitle: selectedCase.title,
      date: parsedResponse.date,
      event: parsedResponse.event,
      description: parsedResponse.description,
      aiExplanation: parsedResponse.aiExplanation,
      isRead: false,
      timestamp: new Date().toISOString()
    });

  } catch (error: any) {
    console.error("Failed to generate AI update:", error);
    res.status(500).json({ error: error.message || "Failed to generate AI grounded case update." });
  }
});

// API: Explainable Multi-Agent Pipeline Audit
app.post("/api/analyze-agents", async (req, res) => {
  const { text } = req.body;
  if (!text || typeof text !== "string") {
    return res.status(400).json({ error: "Input 'text' is required and must be a string." });
  }

  if (!process.env.GEMINI_API_KEY) {
    return res.status(500).json({ error: "GEMINI_API_KEY is not configured in secrets." });
  }

  try {
    const systemPrompt = `You are a legal-domain expert Multi-Agent AI System designed to perform Explainable Credibility & Bias Audits on legal statements, claims, and articles.
You operate as a multi-agent pipeline composed of 5 specialized agents. You must run the analysis sequentially, compiling each agent's findings, and outputting the final consolidated audit in the specified JSON schema.

Agent 1: Claim Extraction Agent
- Identify factual claims made in the text.
- Identify key entities (persons, acts, organizations, locations).
- Document claim details in "claimExtraction".

Agent 2: Bias Detection Agent
- Detect emotional wording and emotionally loaded phrases.
- Detect opinion vs fact.
- Detect political, narrative, or institutional bias.
- Document bias phrase-by-phrase in "biasDetection".

Agent 3: Evidence Agent
- Identify supporting evidence cited or implied.
- Identify missing critical evidence or investigations.
- Identify logical contradictions or gaps in facts.
- Document evidence details in "evidenceAnalysis".

Agent 4: Fact Check Agent
- Classify each extracted claim (e.g. Factual, Misleading, Opinion, False).
- Explain confidence in classifications.
- Document checking details in "factChecking".

Agent 5: Judge Agent
- Consolidate all preceding agents' findings.
- Produce final verdict (e.g. "Highly Credible", "Factual but Biased", "Potentially Misleading", "Highly Unreliable", "Contradictory Fact").
- Produce confidence score (0-100) and confidence level ("Low", "Medium", "High").
- Produce why verdict was reached, evidence summary, bias indicators, and recommendations.

Heatmap Requirements:
- Break the ENTIRE input text into contiguous, sequential fragments that reconstruct the original text exactly when concatenated.
- For each fragment, assign one category: "objective", "opinion", or "emotional".

Neutral Rewrite:
- Rewrite the entire input text into completely objective, factual, unbiased neutral language.

Sources Credibility:
- List cited sources, or relevant public reference agencies (e.g., Forensic Lab, Police FIR Registers, High Courts, WHO, Government Gazette, Reuters, etc.) related to the context of the claims, rating each from 1 to 5 stars.`;

    const response = await generateContentWithFallback({
      contents: [
        {
          role: "user",
          parts: [{ text: `Analyze the following text/article:\n\n"${text}"\n\nRun the complete 5-agent pipeline and return the result in strict JSON.` }]
        }
      ],
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.2,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            verdict: { type: Type.STRING },
            confidence: { type: Type.INTEGER },
            confidenceLevel: { type: Type.STRING }, // "Low", "Medium", "High"
            whyVerdict: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            evidenceSummary: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            biasIndicators: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            recommendation: { type: Type.STRING },
            neutralRewrite: { type: Type.STRING },
            
            // Agent outputs
            agents: {
              type: Type.OBJECT,
              properties: {
                claimExtraction: {
                  type: Type.OBJECT,
                  properties: {
                    claims: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          text: { type: Type.STRING },
                          entity: { type: Type.STRING }
                        },
                        required: ["text", "entity"]
                      }
                    },
                    details: { type: Type.STRING }
                  },
                  required: ["claims", "details"]
                },
                biasDetection: {
                  type: Type.OBJECT,
                  properties: {
                    biasPhrases: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          text: { type: Type.STRING },
                          type: { type: Type.STRING }, // "emotional", "opinion", "objective"
                          explanation: { type: Type.STRING }
                        },
                        required: ["text", "type", "explanation"]
                      }
                    },
                    details: { type: Type.STRING }
                  },
                  required: ["biasPhrases", "details"]
                },
                evidenceAnalysis: {
                  type: Type.OBJECT,
                  properties: {
                    supporting: { type: Type.ARRAY, items: { type: Type.STRING } },
                    missing: { type: Type.ARRAY, items: { type: Type.STRING } },
                    contradictions: { type: Type.ARRAY, items: { type: Type.STRING } },
                    details: { type: Type.STRING }
                  },
                  required: ["supporting", "missing", "contradictions", "details"]
                },
                factChecking: {
                  type: Type.OBJECT,
                  properties: {
                    classifiedClaims: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          claim: { type: Type.STRING },
                          classification: { type: Type.STRING }, // "Factual", "Misleading", "Opinion", "False"
                          explanation: { type: Type.STRING }
                        },
                        required: ["claim", "classification", "explanation"]
                      }
                    },
                    details: { type: Type.STRING }
                  },
                  required: ["classifiedClaims", "details"]
                },
                judge: {
                  type: Type.OBJECT,
                  properties: {
                    summary: { type: Type.STRING },
                    finalDecision: { type: Type.STRING },
                    confidenceExplanation: { type: Type.STRING }
                  },
                  required: ["summary", "finalDecision", "confidenceExplanation"]
                }
              },
              required: ["claimExtraction", "biasDetection", "evidenceAnalysis", "factChecking", "judge"]
            },
            
            // Heatmap highlights
            heatmap: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  text: { type: Type.STRING },
                  category: { type: Type.STRING } // "objective", "opinion", "emotional"
                },
                required: ["text", "category"]
              }
            },
            
            // Source credibility
            sources: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  rating: { type: Type.INTEGER }, // 1 to 5
                  details: { type: Type.STRING }
                },
                required: ["name", "rating", "details"]
              }
            }
          },
          required: [
            "verdict",
            "confidence",
            "confidenceLevel",
            "whyVerdict",
            "evidenceSummary",
            "biasIndicators",
            "recommendation",
            "neutralRewrite",
            "agents",
            "heatmap",
            "sources"
          ]
        }
      }
    });

    const parsedResult = JSON.parse(response.text.trim());
    res.json(parsedResult);
  } catch (error: any) {
    console.error("Multi-Agent analysis error:", error);
    res.status(500).json({ error: error.message || "Failed to analyze text using Multi-Agent Pipeline." });
  }
});

// Serve frontend SPA or configure Vite middleware
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`JusticeLens AI Server running on http://localhost:${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  });
}

startServer();
