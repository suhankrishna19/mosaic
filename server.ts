import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: "10mb" }));

interface CoachContext {
  selectedProducts: string[];
  concerns: string[];
  sensitivity: string;
  hairRemoval: string;
  groomingGuard: {
    cream: boolean;
    shave: boolean;
    sun: boolean;
  };
  cycleDay: number;
  weeklyCompleted: number;
  weeklyTarget: number;
  sosActive: boolean;
  recentLogs: Array<{
    dateLabel: string;
    reaction: string;
    routineSummary: string;
    note?: string;
  }>;
  history?: Array<{
    role: string;
    text: string;
  }>;
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/api/coach", async (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(500).json({
      error: "Gemini API key is not configured.",
    });
    return;
  }

  const { message, imageBase64, imageMimeType, context } = req.body as {
    message?: string;
    imageBase64?: string;
    imageMimeType?: string;
    context?: CoachContext;
  };

  if (!message || typeof message !== "string" || !message.trim()) {
    res.status(400).json({ error: "Please enter a question for SafeStart AI." });
    return;
  }

  const ai = new GoogleGenAI({ apiKey });

  const safeCtx: CoachContext = context ?? {
    selectedProducts: [
      "1% Salicylic Acid Body Wash",
      "4% AHA BHA Underarm Roll-On",
      "10% Niacinamide Body Lotion",
      "Ultra Light Sunscreen SPF50+",
    ],
    concerns: ["Body Acne", "Strawberry Skin (KP)"],
    sensitivity: "Dry / Flushed",
    hairRemoval: "Hair Removal Cream (Depilatory)",
    groomingGuard: { cream: true, shave: false, sun: false },
    cycleDay: 6,
    weeklyCompleted: 2,
    weeklyTarget: 3,
    sosActive: false,
    recentLogs: [],
  };

  const lockoutReasons: string[] = [];
  if (safeCtx.groomingGuard.cream) {
    lockoutReasons.push(
      "Used Hair Removal Cream within 48h (48-hour lockout ACTIVE for BOTH Salicylic Wash & AHA BHA Roll-On)"
    );
  }
  if (safeCtx.groomingGuard.sun) {
    lockoutReasons.push("Sunburn or Flaking Redness reported (barrier recovery lockout ACTIVE)");
  }
  if (safeCtx.groomingGuard.shave) {
    lockoutReasons.push("Shaved or Waxed recently (24h pause on leave-on AHA BHA Roll-On)");
  }
  if (safeCtx.sosActive) {
    lockoutReasons.push("Emergency Skin SOS Barrier-Only Reset active");
  }

  const systemInstruction = `You are SafeStart AI, the warm, clinical, concise active-routine coach inside Bodywise SafeStart (Be Bodywise).
You ONLY have access to this single user's private device-local profile and shower logs passed in this stateless request.

Supported Be Bodywise Products & Honest Roles:
- 1% Salicylic Acid Body Wash: targets body acne, clogged pores, and strawberry skin (NOT body odour).
- 4% AHA BHA Underarm Roll-On: targets underarm body odour and dark patches.
- 10% Niacinamide Body Lotion: non-exfoliating barrier-repair moisturizer; safe every day including recovery days.
- Ultra Light Sunscreen SPF50+: non-exfoliating acne-friendly aquagel UV shield; safe every day including recovery days.

Hard Safety Rules:
1. NEVER recommend using 1% Salicylic Acid Body Wash or 4% AHA BHA Underarm Roll-On during an active 48-hour depilatory hair-removal cream/waxing lockout, sunburn, or redness SOS. Always recommend gentle water rinse + 10% Niacinamide Body Lotion + Ultra Light Sunscreen SPF50+.
2. Always reference the user's SPECIFIC logged history (exact Day labels, tightness/redness notes, hair removal events) so guidance proves real single-user memory.
3. Never push daily acid use on dry/sensitive skin; validate 2-4x/week cadences and sealing with 10% Niacinamide Body Lotion within 3 minutes post-shower.
4. Keep summary concise (2-3 crisp sentences) and actionSteps scannable (2-3 concrete bullets). Avoid medical diagnosis; if severe rash/blistering lasts >48 hours, advise stopping actives and consulting a dermatologist.

Current Single-User Private Context (from device localStorage):
- Owned Products: ${safeCtx.selectedProducts.join(", ") || "None"}
- Primary Concerns: ${safeCtx.concerns.join(", ") || "General body care"}
- Skin Type / Sensitivity: ${safeCtx.sensitivity}
- Usual Hair Removal: ${safeCtx.hairRemoval}
- Current Cycle Day: Day ${safeCtx.cycleDay} (${safeCtx.weeklyCompleted} of ${safeCtx.weeklyTarget} weekly active sessions complete)
- Active Safety Lockouts: ${lockoutReasons.length > 0 ? lockoutReasons.join("; ") : "None"}
- Private Local Logs (newest first): ${
    safeCtx.recentLogs.length > 0
      ? safeCtx.recentLogs
          .slice(0, 15)
          .map(
            (l) =>
              `[${l.dateLabel}] Feel: ${l.reaction} | Routine: ${l.routineSummary}${l.note ? ` | Note: ${l.note}` : ""}`
          )
          .join(" ; ")
      : "No recent logs"
  }`;

  const historyText =
    safeCtx.history && safeCtx.history.length > 0
      ? `\n\nRecent conversation context:\n${safeCtx.history
          .slice(-4)
          .map((h) => `${h.role === "user" ? "User" : "SafeStart AI"}: ${h.text}`)
          .join("\n")}\n\n`
      : "";

  const textPrompt = `${historyText}User question: ${message.trim()}`;

  const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
  if (imageBase64 && imageMimeType) {
    parts.push({
      inlineData: {
        mimeType: imageMimeType,
        data: imageBase64,
      },
    });
  }
  parts.push({ text: textPrompt });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: { parts },
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            badgeLabel: {
              type: Type.STRING,
              description: "Short status badge such as '48h Lockout', 'Adaptive Cadence', 'Expected Milestone', or 'SKU Role Check'.",
            },
            badgeTone: {
              type: Type.STRING,
              description: "One of: lockout, verified, caution",
            },
            calloutTitle: {
              type: Type.STRING,
              description: "Short callout heading or empty string.",
            },
            calloutBody: {
              type: Type.STRING,
              description: "1-2 crisp sentences for callout box or empty string.",
            },
            summary: {
              type: Type.STRING,
              description: "Concise 2-3 sentence response explicitly referencing the user's logged days/products.",
            },
            actionSteps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "2 to 3 concrete, practical steps for today.",
            },
            nextStepTip: {
              type: Type.STRING,
              description: "Single-line highlighted next-step reminder.",
            },
            referenceTag: {
              type: Type.STRING,
              description: "Short footer tag like 'Based on 9 private device logs'.",
            },
          },
          required: [
            "badgeLabel",
            "badgeTone",
            "calloutTitle",
            "calloutBody",
            "summary",
            "actionSteps",
            "nextStepTip",
            "referenceTag",
          ],
        },
      },
    });

    const rawText = (response.text ?? "").trim();
    if (!rawText) {
      res.status(502).json({ error: "SafeStart AI returned an empty response." });
      return;
    }

    const parsed = JSON.parse(rawText);
    res.json({ reply: parsed });
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : "Failed to reach SafeStart AI service.";
    res.status(500).json({ error: errMsg });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      const indexPath = path.join(distDir, "index.html");
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send("Application build not found.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Bodywise SafeStart server listening on http://localhost:${PORT}`);
  });
}

startServer();
