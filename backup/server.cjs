require('dotenv').config();
const express = require('express');
const cors = require('cors');
const OpenAI = require('openai');

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

const ai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  timeout: 45000,
  maxRetries: 0
});

app.post('/api/chat', async (req, res) => {
  console.log('So‘rov keldi:', new Date().toLocaleTimeString());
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
      instructions: 'Sen Aura AI shaxsiy yordamchisisan. O‘zbek tilida javob ber. Qisqa, aniq va tez javob ber.',
      input,
      max_output_tokens: 250
    });

    console.log('AI javobi tayyor:', new Date().toLocaleTimeString());
    res.json({ reply: response.output_text });
  } catch (error) {
    console.error('AI xatosi:', error.message);
    res.status(500).json({
      error: 'AI bilan bog‘lanishda xatolik: ' + error.message
    });
  }
});

app.listen(3000, '0.0.0.0', () => {
  console.log('Aura AI tezkor server: 3000');
});
