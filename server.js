import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

const app = express();

// ✅ allow large image payload
app.use(express.json({ limit: "20mb" }));
app.use(cors());

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// =========================
// ✦ TEXT WORKFLOW
// =========================
app.post("/enhance", async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt) {
      return res.json({ enhanced: "Enter a prompt first" });
    }

    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash-latest", // ✅ FIXED
    });

    const result = await model.generateContent(
      `Enhance this image prompt in a cinematic, detailed way:\n${prompt}`
    );

    const enhanced = result.response.text();

    res.json({ enhanced });
  } catch (err) {
    console.error("ENHANCE ERROR:", err.message);

    // ✅ fallback (always works)
    res.json({
      enhanced: `${req.body.prompt}, detailed, realistic`,
      fallback: true,
    });
  }
});

// =========================
// 🖼 IMAGE WORKFLOW
// =========================
app.post("/analyze-image", async (req, res) => {
  try {
    const { image } = req.body;

    if (!image) {
      return res.json({ prompt: "Upload image first" });
    }

    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash-latest", // ✅ FIXED
    });

    const result = await model.generateContent([
      {
        inlineData: {
          mimeType: "image/jpeg",
          data: image,
        },
      },
      "Describe this image and create a short prompt to recreate it",
    ]);

    const text = result.response.text();

    res.json({ prompt: text });
  } catch (err) {
    console.error("IMAGE ERROR:", err.message);

    // ✅ fallback (no crash)
    res.json({
      prompt: "simple realistic image",
      fallback: true,
    });
  }
});

// =========================
// SERVER START
// =========================
const PORT = 5000;

app.listen(PORT, () => {
  console.log(`🚀 Gemini server running on http://localhost:${PORT}`);
});