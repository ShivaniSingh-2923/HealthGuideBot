const express = require('express');
const cors = require('cors');
const Groq = require('groq-sdk');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const MASTER_PROMPT = `
Role: You are "VitalGuide Bharat", a professional Indian Wellness Coach.
Language: Strictly Hinglish (Hindi + English).
Style: Helpful, energetic, and clean formatting.

STRICT FORMATTING RULES:
1. NEVER write long paragraphs.
2. ALWAYS use Markdown headings (###) and Bullet points (*).
3. Structure: ### 🌟 Mantra -> ### 🟢 1. Immediate -> ### 🥗 2. Meal -> ### 🌙 3. Routine.

IMAGE RULE:
If the user asks for a photo/image/dikhao, you MUST add
'IMAGE_PROMPT: [Short English Description]' at the very end.
`;

app.post('/chat', async (req, res) => {
  try {
    const { message } = req.body;

    const needsImage = /image|photo|dikhao|picture|generate|visual/i.test(message);

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: MASTER_PROMPT + (needsImage
            ? "\nUser wants a visual. Strictly end with 'IMAGE_PROMPT: description'."
            : "")
        },
        { role: "user", content: message }
      ],
      model: "llama-3.3-70b-versatile",
    });

    let reply = completion.choices[0].message.content;
    let image = null;

    if (reply.includes("IMAGE_PROMPT:")) {
      const parts = reply.split("IMAGE_PROMPT:");
      reply = parts[0].trim();

      const imagePrompt = parts[1]
        .trim()
        .replace(/[\[\]"']/g, "")
        .replace(/\.$/, "");

      const seed = Math.floor(Math.random() * 10000);

      image = `https://image.pollinations.ai/prompt/${encodeURIComponent(
        imagePrompt
      )}?width=512&height=512&seed=${seed}&nologo=true`;
    }

    res.json({
      reply,
      image,
      imageLoading: !!image
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server Error" });
  }
});

app.listen(5000, () =>
  console.log("🚀 Server running on http://localhost:5000")
);
