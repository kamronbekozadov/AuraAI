const KEY = 'aura_saved_chats_v2';
localStorage.removeItem('aura_saved_chats');

let activeId = Date.now();
let lastHash = '';

function getChats() {
  return JSON.parse(localStorage.getItem(KEY) || '[]');
}

function saveCurrentChat() {
  const box = document.getElementById('messages');
  if (!box) return;
  const msgs = [...box.querySelectorAll('.message')].map(el => ({
    role: el.classList.contains('user') ? 'user' : 'bot',
    text: el.textContent
  })).filter(m => !m.text.includes('o‘ylayapti...') && !m.text.includes('Yangi suhbat boshlandi'));

  if (msgs.length < 2) return;
  const hash = JSON.stringify(msgs);
  if (hash === lastHash) return;
  lastHash = hash;

  const chats = getChats();
  const title = msgs.find(m => m.role === 'user')?.text.slice(0, 32) || 'Suhbat';
  const idx = chats.findIndex(c => c.id === activeId);

  if (idx !== -1) {
    chats[idx] = { id: activeId, title, msgs };
  } else {
    chats.unshift({ id: activeId, title, msgs });
  }
  localStorage.setItem(KEY, JSON.stringify(chats.slice(0, 20)));
}

setInterval(saveCurrentChat, 2500);

function startFreshChat() {
  saveCurrentChat();
  activeId = Date.now();
  lastHash = '';
  const box = document.getElementById('messages');
  if (box) {
    box.innerHTML = '<div class="message bot"><span class="bot-symbol">✦</span>Salom! Yangi suhbat boshlandi. Sizga qanday yordam beray?</div>';
  }
  document.querySelector('[data-go="chat"]')?.click();
}

const panel = document.createElement('div');
panel.style.cssText = 'display:none;position:fixed;inset:0;background:rgba(10,8,20,0.97);z-index:99999;padding:20px;flex-direction:column;color:#fff;';
document.body.append(panel);

function openMenu() {
  saveCurrentChat();
  const chats = getChats();
  panel.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:15px;">
      <b style="font-size:18px;">✦ Suhbatlar tarixi</b>
      <button id="closeExtraMenu" style="background:#333;color:#fff;border:none;border-radius:50%;width:38px;height:38px;font-size:20px;">×</button>
    </div>
    <button id="newChatExtraBtn" style="padding:14px;border-radius:12px;border:none;background:linear-gradient(90deg,#9333ea,#ec4899);color:#fff;font-weight:bold;margin-bottom:15px;font-size:15px;">＋ Yangi suhbat boshlash</button>
    <div id="extraChatList" style="flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:8px;"></div>
  `;
  const list = panel.querySelector('#extraChatList');
  if (!chats.length) {
    list.innerHTML = '<p style="color:#999;text-align:center;margin-top:20px;">Saqlangan suhbatlar yo‘q</p>';
  } else {
    chats.forEach(c => {
      const btn = document.createElement('button');
      btn.style.cssText = 'text-align:left;padding:12px;border-radius:10px;background:rgba(255,255,255,0.08);border:1px solid #a855f7;color:#fff;';
      btn.textContent = '✦ ' + c.title + ' (' + c.msgs.length + ')';
      btn.onclick = () => {
        activeId = c.id;
        lastHash = JSON.stringify(c.msgs);
        const box = document.getElementById('messages');
        box.innerHTML = c.msgs.map(m => `<div class="message ${m.role}">${m.text}</div>`).join('');
        panel.style.display = 'none';
        document.querySelector('[data-go="chat"]')?.click();
      };
      list.append(btn);
    });
  }
  panel.querySelector('#closeExtraMenu').onclick = () => panel.style.display = 'none';
  panel.querySelector('#newChatExtraBtn').onclick = () => {
    panel.style.display = 'none';
    startFreshChat();
  };
  panel.style.display = 'flex';
}

document.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  if (btn.textContent.trim() === '☰') {
    e.preventDefault();
    openMenu();
  } else if (btn.classList.contains('start-chat')) {
    e.preventDefault();
    startFreshChat();
  }
});

setInterval(() => {
  const inp = document.getElementById('chatInput');
  const btn = document.getElementById('sendBtn');
  const box = document.getElementById('messages');
  const isThinking = box && box.textContent.includes('o‘ylayapti...');
  if (inp && btn && !isThinking) {
    inp.disabled = false;
    btn.disabled = false;
  }
}, 1000);
