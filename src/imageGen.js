const modal = document.createElement('div');
modal.style.cssText = 'display:none;position:fixed;inset:0;background:rgba(10,8,20,0.97);z-index:99999;padding:20px;flex-direction:column;color:#fff;overflow-y:auto;';
modal.innerHTML = `
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:15px;">
    <b style="font-size:18px;">✧ AI Rasm Yaratish</b>
    <button id="closeImgGen" style="background:#333;color:#fff;border:none;border-radius:50%;width:38px;height:38px;font-size:20px;">×</button>
  </div>
  <textarea id="imgPrompt" rows="3" placeholder="Qanday rasm chizay? (Masalan: Samarqand Registon tungi neon uslubida)" style="width:100%;padding:12px;border-radius:12px;background:rgba(255,255,255,0.08);border:1px solid #a855f7;color:#fff;font-size:15px;margin-bottom:12px;"></textarea>
  <button id="runImgGen" style="padding:14px;border-radius:12px;border:none;background:linear-gradient(90deg,#9333ea,#ec4899);color:#fff;font-weight:bold;font-size:15px;">✦ Rasm yaratish</button>
  <div id="imgResultArea" style="margin-top:18px;text-align:center;"></div>
`;
document.body.append(modal);

document.addEventListener('click', (e) => {
  const card = e.target.closest('.feature-card.visual, button');
  if (card && card.textContent.includes('Generate')) {
    if (card.textContent.includes('Visual') || card.textContent.includes('AI Image')) {
      e.preventDefault();
      e.stopPropagation();
      modal.style.display = 'flex';
    }
  }
}, true);

modal.querySelector('#closeImgGen').onclick = () => modal.style.display = 'none';

modal.querySelector('#runImgGen').onclick = async () => {
  const prompt = modal.querySelector('#imgPrompt').value.trim();
  const area = modal.querySelector('#imgResultArea');
  const btn = modal.querySelector('#runImgGen');
  if (!prompt) return;

  btn.disabled = true;
  area.innerHTML = '<p style="color:#c084fc;">✦ AI rasm chizmoqda (10-15 soniya)...</p>';

  try {
    const res = await fetch('/api/image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Xatolik');

    const src = 'data:image/png;base64,' + data.b64;
    area.innerHTML = `
      <img src="${src}" style="width:100%;border-radius:14px;border:1px solid #a855f7;margin-bottom:12px;" />
      <a href="${src}" download="aura-ai.png" style="display:inline-block;padding:12px 24px;border-radius:12px;background:#22c55e;color:#fff;text-decoration:none;font-weight:bold;">⬇ Rasmni yuklab olish</a>
    `;
  } catch (err) {
    area.innerHTML = '<p style="color:#f43f5e;">✦ Xatolik: ' + err.message + '</p>';
  } finally {
    btn.disabled = false;
  }
};
