const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));

// ================= TEST ROUTE =================

app.get("/", (req, res) => {
  res.json({
    message: "FloraLens backend is running 🌿",
  });
});

// ================= PLANT IDENTIFICATION =================

app.post("/identify", async (req, res) => {
  try {
    const { image } = req.body;

    if (!image) {
      return res.status(400).json({
        error: "No image was provided.",
      });
    }

    // Timeout guard so a hung Plant.id request doesn't freeze the "analyzing" screen forever
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000); // 10s

    let response;
    try {
      response = await fetch(
        "https://api.plant.id/v3/identification?details=common_names,url,description,taxonomy,edible_parts,propagation_methods,watering",
        {
          method: "POST",
          headers: {
            "Api-Key": process.env.PLANT_ID_API_KEY,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            images: [image],
          }),
          signal: controller.signal,
        }
      );
    } catch (fetchError) {
      if (fetchError.name === "AbortError") {
        return res.status(504).json({
          error: "Plant identification timed out. Please try again.",
        });
      }
      throw fetchError;
    } finally {
      clearTimeout(timeout);
    }

    const responseText = await response.text();

    console.log("PLANT.ID STATUS:", response.status);
    console.log("PLANT.ID RESPONSE:", responseText);

    if (!response.ok) {
      // Log the real upstream error for debugging, but never send raw upstream
      // text to the client — it can be ugly/confusing during a live demo.
      console.error("PLANT.ID ERROR:", responseText);
      return res.status(response.status).json({
        error: "Plant identification failed. Please try again.",
      });
    }

    let data;

    try {
      data = JSON.parse(responseText);
    } catch (parseError) {
      console.error("JSON PARSE ERROR:", parseError);

      return res.status(500).json({
        error: "Plant.id returned an invalid response.",
      });
    }

    res.json(data);
  } catch (error) {
    console.error("SERVER ERROR:", error);

    res.status(500).json({
      error: "Something went wrong while identifying the plant.",
    });
  }
});

// ================= FLORA AI =================

app.post("/ask-flora", async (req, res) => {
  console.log("ASK FLORA REQUEST RECEIVED");

  try {
    const { question, plant, chatHistory } = req.body;

    if (!question || !question.trim()) {
      return res.status(400).json({
        error: "No question was provided.",
      });
    }

    const model = genAI.getGenerativeModel({
      model: "gemini-3.6-flash",
    });

    // ================= CURRENT PLANT =================

    const plantContext = plant
      ? `
CURRENTLY IDENTIFIED PLANT

The user is currently viewing this identified plant in FloraLens.

Common name: ${plant.name || "Unknown"}
Scientific name: ${plant.scientificName || "Unknown"}
Confidence: ${plant.confidence || "Unknown"}

Description:
${plant.description || "Not available"}

Taxonomy:
Kingdom: ${plant.taxonomy?.kingdom || "Not available"}
Family: ${plant.taxonomy?.family || "Not available"}
Genus: ${plant.taxonomy?.genus || "Not available"}

Watering:
${
  plant.watering
    ? `${plant.watering.min} to ${plant.watering.max}`
    : "Not available"
}

Edible parts:
${
  plant.edibleParts?.length
    ? plant.edibleParts.join(", ")
    : "Not available"
}

Propagation:
${
  plant.propagationMethods?.length
    ? plant.propagationMethods.join(", ")
    : "Not available"
}

IMPORTANT:
This plant is the default subject of the user's follow-up questions.
`
      : `
CURRENTLY IDENTIFIED PLANT

No plant has been identified yet.
`;

    // ================= CONVERSATION =================
    // Only send the last 8 messages — keeps latency/token usage down on long chats
    // without losing the recent context Flora AI actually needs.
    const recentHistory = chatHistory ? chatHistory.slice(-8) : [];

    const conversationContext = recentHistory.length
      ? `
PREVIOUS CONVERSATION

${recentHistory
  .map(
    (message) =>
      `${message.sender === "user" ? "User" : "Flora AI"}: ${message.text}`
  )
  .join("\n")}
`
      : "";

    // ================= FLORA AI PROMPT =================

    const prompt = `
You are Flora AI, a specialized botanical assistant inside the FloraLens application.

Your scope is STRICTLY botanical and environmental.

You can discuss:
plants, trees, flowers, botany, taxonomy, plant identification,
plant care, gardening, cultivation, propagation, biodiversity,
ecology, ecosystems, pollination, plant-insect relationships,
photosynthesis, and conservation.

Do NOT answer unrelated topics such as programming, mathematics,
finance, politics, entertainment, or general technology.

${plantContext}

${conversationContext}

USER'S CURRENT QUESTION:
${question}

IMPORTANT CONTEXT RULE:

If a plant is currently identified, assume that short follow-up
questions refer to that plant.

Examples:

Identified plant: Neem
Question: "What about sunlight?"
Meaning: "What are Neem's sunlight requirements?"

Identified plant: Neem
Question: "How much water does it need?"
Meaning: "How much water does Neem need?"

Identified plant: Neem
Question: "Is it easy to grow?"
Meaning: "Is Neem easy to grow?"

Identified plant: Neem
Question: "What about its flowers?"
Meaning: "What are Neem's flowers like?"

Do NOT give a generic answer about plants when the user is clearly
asking a follow-up question about the identified plant.

If the user asks a clearly general botanical question, such as
"What is photosynthesis?", answer it generally.

RESPONSE RULES:

1. Answer the user's actual question directly.

2. If the question refers to the identified plant, answer specifically
about that plant.

3. Give a complete answer. Never intentionally stop halfway through
a sentence.

4. Keep the response concise, normally 2-4 complete sentences.

5. Do not repeat the plant's name and identification details unless
they are relevant to the question.

6. Do not add unrelated facts.

7. Use simple, beginner-friendly language.

8. Use plain text only.

9. Do not use Markdown formatting.

10. Do not use **bold**, *italics*, # headings, tables, or code blocks.

11. Do not invent facts.

12. If reliable information is unavailable or uncertain, clearly say so.

13. Never invent an IUCN or conservation status.

14. For medical or consumption-related questions, provide general
educational information and advise verification with a reliable source
when appropriate.

15. Use emojis sparingly.

FINAL CHECK:

Before answering, ask yourself:
"Is there an identified plant?"
If yes:
"Does this question refer to that plant?"
If yes, answer specifically about that plant.

Now give the complete answer to the user's question.
`;

    // ================= GEMINI REQUEST =================

    const result = await model.generateContent({
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }],
        },
      ],
      generationConfig: {
        // Raised from 300 -> 600. 300 was too tight for the "2-4 complete
        // sentences" the prompt asks for, so Gemini's answer was getting cut
        // off mid-sentence by the hard token limit before it could finish.
        maxOutputTokens: 600,
        temperature: 0.3,
      },
    });

    let answer = result.response.text().trim();

    const candidate = result.response.candidates?.[0];

    console.log("GEMINI ANSWER:", answer);
    console.log("ANSWER LENGTH:", answer.length);
    console.log("FINISH REASON:", candidate?.finishReason);
    console.log("SAFETY RATINGS:", candidate?.safetyRatings);

    // Safety net: if we still somehow hit the token limit (e.g. an unusually
    // long answer), trim back to the last complete sentence instead of
    // showing the user a sentence that stops mid-word.
    if (candidate?.finishReason === "MAX_TOKENS") {
      console.warn("Flora AI response was truncated by maxOutputTokens.");

      const lastSentenceEnd = Math.max(
        answer.lastIndexOf("."),
        answer.lastIndexOf("!"),
        answer.lastIndexOf("?")
      );

      if (lastSentenceEnd > 0) {
        answer = answer.slice(0, lastSentenceEnd + 1);
      }
    }

       res.json({
      answer,
    });
  } catch (error) {
    console.error("FLORA AI ERROR:", error);

    if (error.status === 429 || error.message?.includes("429")) {
      return res.status(429).json({
        error: "Flora AI is a bit busy right now. Please wait a moment and try again.",
      });
    }

    res.status(500).json({
      error: "Flora AI could not generate a response.",
    });
  }
});

// ================= START SERVER =================

const PORT = 5000;

app.listen(PORT, () => {
  console.log(`FloraLens backend running on http://localhost:${PORT}`);
});