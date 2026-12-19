const pdfParse = require("pdf-parse");
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const OpenAI = require('openai');

const app = express();
app.use(cors());
app.use(express.json({ limit: '15mb' }));
app.use(express.static(path.join(__dirname, 'dist')));

const ai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  timeout: 60000,
  maxRetries: 1
});

app.post('/api/chat', async (req, res) => {
  console.log('Chat so‘rovi:', new Date().toLocaleTimeString());
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Connection', 'close');

  try {
    const messages = req.body.messages;
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Xabarlar noto‘g‘ri.' });
    }

    const input = messages.slice(-10).map(m => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: String(m.content).slice(0, 3000)
    }));

    const response = await ai.responses.create({
      model: 'gpt-4.1-mini',
      tools: [{ type: 'web_search' }],
      instructions: 'Sen Aura AI shaxsiy yordamchisisan. O‘zbek tilida javob ber. Qisqa, aniq va tez javob ber.',
      input,
      max_output_tokens: 250
    });

    return res.status(200).json({ reply: response.output_text });
  } catch (error) {
    console.error('AI xatosi:', error.message);
    return res.status(500).json({ error: 'Xatolik: ' + error.message });
  }
});

app.post('/api/tts', async (req, res) => {
  console.log('TTS so‘rovi:', new Date().toLocaleTimeString());
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Connection', 'close');

  try {
    const text = String(req.body.text || '').trim().slice(0, 1000);
    if (!text) return res.status(400).json({ error: 'Matn bo‘sh.' });

    const speech = await ai.audio.speech.create({
      model: 'gpt-4o-mini-tts',
      voice: 'nova',
      input: text
    });

    const buffer = Buffer.from(await speech.arrayBuffer());
    return res.status(200).json({ audioBase64: buffer.toString('base64') });
  } catch (error) {
    console.error('TTS xatosi:', error.message);
    return res.status(500).json({ error: error.message });
  }
});


app.post("/api/image", async (req, res) => {
  console.log("Rasm so‘rovi:", new Date().toLocaleTimeString());
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Connection", "close");
  try {
    const prompt = String(req.body.prompt || "").trim().slice(0, 1000);
    if (!prompt) return res.status(400).json({ error: "Rasm tavsifini yozing." });
    const tr = await ai.responses.create({
      model: "gpt-4.1-mini",
      instructions: "Translate and expand this image description into a vivid English prompt. Return ONLY the English text.",
      input: [{ role: "user", content: prompt }],
      max_output_tokens: 100
    });
    const engPrompt = encodeURIComponent(tr.output_text.trim());
    const url = `https://image.pollinations.ai/prompt/${engPrompt}?width=768&height=768&model=flux&nologo=true`;
    const r = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (Linux; Android 14) Chrome/130.0" } });
    if (!r.ok) throw new Error("Server status: " + r.status);
    const buf = Buffer.from(await r.arrayBuffer());
    return res.status(200).json({ b64: buf.toString("base64") });
  } catch (e) {
    console.error("Rasm xatosi:", e.message);
    return res.status(500).json({ error: e.message });
  }
});


app.post("/api/analyze", async (req, res) => {
  console.log("Fayl/Rasm tahlili:", new Date().toLocaleTimeString());
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Connection", "close");
  try {
    const { prompt, imageData, fileText, pdfBase64, fileName } = req.body;
    const content = [{ type: "input_text", text: String(prompt || "Buni tahlil qilib tushuntirib ber.").slice(0, 2000) }];
    if (imageData) {
      content.push({ type: "input_image", image_url: imageData });
    } else if (pdfBase64) {
      const pdfBuf = Buffer.from(pdfBase64.split(",").pop(), "base64");
      const parsed = await pdfParse(pdfBuf);
      content[0].text += "\n\nPDF hujjat (" + (fileName || "hujjat.pdf") + ") matni:\n" + String(parsed.text || "").slice(0, 14000);
    } else if (fileText) {
      content[0].text += "\n\nFayl (" + (fileName || "hujjat") + "):\n" + String(fileText).slice(0, 12000);
    } else {
      return res.status(400).json({ error: "Rasm yoki matnli fayl yuborilmadi." });
    }
    const response = await ai.responses.create({
      model: "gpt-4.1-mini",
      instructions: "Sen Aura AI yordamchisisan. Yuklangan rasm yoki hujjatni diqqat bilan tahlil qil va o‘zbek tilida aniq javob ber.",
      input: [{ role: "user", content }],
      max_output_tokens: 400
    });
    return res.status(200).json({ reply: response.output_text });
  } catch (e) {
    console.error("Tahlil xatosi:", e.message);
    return res.status(500).json({ error: e.message });
  }
});

app.use((req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(3000, '0.0.0.0', () => {
  console.log('Aura AI tezkor server: 3000');
});
