import "./apkBridge.js";
import './style.css'

const app = document.querySelector('#app')

app.innerHTML = `
<div class="app-shell">
  <header class="topbar">
    <div class="brand">
      <div class="brand-icon">✦</div>
      <div><b>AURA AI</b><small>Your personal AI</small></div>
    </div>
    <button class="round-btn" id="menuBtn">☰</button>
  </header>

  <main id="home" class="screen active">
    <div class="welcome">
      <div class="hello">Hi there, 👋</div>
      <h1>Smart Help,<br><span>Instantly for You</span></h1>
      <p>Your intelligent assistant is ready to help you.</p>
    </div>

    <div class="hero-art">
      <div class="orb"><div class="orb-core">✦</div></div>
      <div class="orbit orbit-one"></div>
      <div class="orbit orbit-two"></div>
    </div>

    <div class="section-heading"><b>Explore Features</b><span>Discover</span></div>
    <div class="feature-grid">
      <button class="feature-card visual" data-go="chat">
        <div class="feature-icon">✧</div>
        <b>Generate Visual</b><span>AI image creation</span><i>↗</i>
      </button>
      <button class="feature-card" data-go="chat">
        <div class="feature-icon">♧</div>
        <b>Generate Document</b><span>Smart documents</span><i>↗</i>
      </button>
      <button class="feature-card" data-go="chat">
        <div class="feature-icon">▣</div>
        <b>Organizing Meeting</b><span>Plan your day</span><i>↗</i>
      </button>
      <button class="feature-card" data-go="chat">
        <div class="feature-icon">⌘</div>
        <b>Quick Report</b><span>Fast summaries</span><i>↗</i>
      </button>
    </div>

    <div class="section-heading recent"><b>Recent Chat</b><span>See All</span></div>
    <div class="quick-actions">
      <button data-go="chat">✧ Generate AI Image</button>
      <button data-go="chat">▤ Summarize This</button>
      <button data-go="chat">▣ Build Quick Report</button>
      <button data-go="chat">✦ Ask Anything Now</button>
    </div>
    <button class="start-chat" data-go="chat">Start New Chat <span>→</span><b>✦</b></button>
  </main>

  <main id="chat" class="screen">
    <div class="chat-heading">
      <button class="round-btn" data-go="home">‹</button>
      <div><b>Chat Bot</b><small>● Online assistant</small></div>
      <button class="round-btn">☰</button>
    </div>
    <div class="chat-content" id="messages">
      <div class="message user">Hey, is this our first time chatting together today?</div>
      <div class="message bot"><span class="bot-symbol">✦</span>Hello! Yes, and I'm excited to assist you. How can I help today?</div>
      <div class="message user">What can you do?</div>
      <div class="message bot"><span class="bot-symbol">✦</span>I can help you write, brainstorm, explain things and answer questions. What would you like to try?</div>
    </div>
    <div class="chat-input">
      <button id="attachBtn">＋</button>
      <input id="chatInput" placeholder="Ask AI anything..." />
      <button id="micBtn">♩</button>
      <button class="send-btn" id="sendBtn">➤</button>
    </div>
    <p class="disclaimer">Aura AI can make mistakes. Check important information.</p>
  </main>

  <main id="voice" class="screen">
    <div class="chat-heading">
      <button class="round-btn" data-go="home">‹</button>
      <b>Voice Analysis</b>
      <button class="round-btn">☰</button>
    </div>
    <div class="voice-area">
      <div class="voice-orb"><div>✦</div></div>
      <h2 id="voiceStatus">Ready to listen</h2>
      <p>Speak naturally with Aura AI.<br>Your voice assistant is here.</p>
      <div id="voiceText"></div>
    </div>
    <div class="voice-controls">
      <button id="clearVoice">↻</button>
      <button id="voiceBtn" class="voice-main">♩</button>
      <button data-go="home">×</button>
    </div>
  </main>

  <nav class="bottom-nav">
    <button class="nav-item selected" data-go="home"><span>⌂</span>Home</button>
    <button class="nav-item" data-go="chat"><span>✧</span>Chat</button>
    <button class="nav-item" data-go="voice"><span>♩</span>Voice</button>
  </nav>
</div>
`

function go(page) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'))
  document.getElementById(page).classList.add('active')
  document.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('selected', b.dataset.go === page))
}

document.querySelectorAll('[data-go]').forEach(b => {
  b.addEventListener('click', () => go(b.dataset.go))
})


const conversationHistory = [];

async function sendMessage() {
  const input = document.getElementById("chatInput");
  const value = input.value.trim();
  if (!value) return;

  const messages = document.getElementById("messages");
  const sendBtn = document.getElementById("sendBtn");

  const user = document.createElement("div");
  user.className = "message user";
  user.textContent = value;
  messages.append(user);

  input.value = "";
  input.disabled = true;
  sendBtn.disabled = true;

  conversationHistory.push({ role: "user", content: value });

  const reply = document.createElement("div");
  reply.className = "message bot";
  reply.textContent = "✦ Aura AI o‘ylayapti...";
  messages.append(reply);
  messages.scrollTop = messages.scrollHeight;

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: conversationHistory })
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Server xatosi");

    reply.textContent = "✦ " + data.reply;
    conversationHistory.push({ role: "assistant", content: data.reply });
    messages.scrollTop = messages.scrollHeight;
  } catch (error) {
    reply.textContent = "✦ Xatolik: " + error.message;
    conversationHistory.pop();
  } finally {
    input.disabled = false;
    sendBtn.disabled = false;
    input.focus();
  }
}

document.getElementById('sendBtn').addEventListener('click', sendMessage)
document.getElementById('chatInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') sendMessage()
})

let recognition = null;
let currentAudio = null;
const voiceBtn = document.getElementById("voiceBtn");
const voiceStatus = document.getElementById("voiceStatus");
const voiceText = document.getElementById("voiceText");

async function handleVoiceQuery(transcript) {
  voiceStatus.textContent = "Aura AI o‘ylayapti...";
  try {
    const chatRes = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: [{ role: "user", content: transcript }]
      })
    });
    const chatData = await chatRes.json();
    if (!chatRes.ok) throw new Error(chatData.error || "Server xatosi");

    voiceText.innerHTML = `<div style="opacity:0.75;font-size:14px;margin-bottom:8px;">Siz: ${transcript}</div><div style="color:#fff;font-weight:500;">✦ ${chatData.reply}</div>`;
    voiceStatus.textContent = "Ovoz tayyorlanmoqda...";

    const ttsRes = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: chatData.reply })
    });
    const ttsData = await ttsRes.json();

    if (ttsData.audioBase64) {
      currentAudio = new Audio("data:audio/mp3;base64," + ttsData.audioBase64);
      voiceStatus.textContent = "Aura AI gapirmoqda...";
      currentAudio.onended = () => {
        voiceStatus.textContent = "Gapirish uchun bosing";
      };
      await currentAudio.play();
    } else {
      voiceStatus.textContent = "Gapirish uchun bosing";
    }
  } catch (err) {
    voiceStatus.textContent = "Xatolik";
    voiceText.textContent = "✦ " + err.message;
  }
}

voiceBtn.addEventListener("click", () => {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }

  const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Speech) {
    voiceStatus.textContent = "Brauzer ovozni qo‘llab-quvvatlamaydi";
    return;
  }

  if (recognition) {
    recognition.stop();
    return;
  }

  let finalTranscript = "";
  recognition = new Speech();
  recognition.lang = "uz-UZ";
  recognition.interimResults = true;

  recognition.onstart = () => {
    voiceStatus.textContent = "Eshitmoqdaman...";
    voiceText.textContent = "";
    voiceBtn.classList.add("listening");
  };

  recognition.onresult = (e) => {
    let text = "";
    for (let i = 0; i < e.results.length; i++) {
      text += e.results[i][0].transcript;
    }
    finalTranscript = text;
    voiceText.textContent = text;
  };

  recognition.onerror = (e) => {
    voiceBtn.classList.remove("listening");
    voiceStatus.textContent = "Ovoz xatosi: " + e.error;
    recognition = null;
  };

  recognition.onend = () => {
    voiceBtn.classList.remove("listening");
    recognition = null;
    if (finalTranscript.trim()) {
      handleVoiceQuery(finalTranscript.trim());
    } else {
      voiceStatus.textContent = "Ovoz eshitilmadi, qayta bosing";
    }
  };

  recognition.start();
});

document.getElementById("clearVoice").addEventListener("click", () => {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }
  if (recognition) {
    recognition.stop();
    recognition = null;
  }
  voiceBtn.classList.remove("listening");
  voiceText.textContent = "";
  voiceStatus.textContent = "Ready to listen";
});

document.getElementById('micBtn').addEventListener('click', () => go('voice'))
document.getElementById('attachBtn').addEventListener('click', () => {
  alert('File attachment will be added in a future update.')
})

window.addEventListener('error', e => {
  console.error('AURA JS XATOSI:', e.message);
});

window.addEventListener('unhandledrejection', e => {
  console.error('AURA PROMISE XATOSI:', e.reason);
});

document.addEventListener('visibilitychange', () => {
  console.log('SAHIFA HOLATI:', document.visibilityState);
});
import './extra.js'
import './imageGen.js'
import './vision.js'
import './formatter.js'
import './cards.js'
