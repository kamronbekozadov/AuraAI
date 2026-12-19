const fileInput = document.createElement('input');
fileInput.type = 'file';
fileInput.accept = '*/*';
fileInput.style.display = 'none';
document.body.append(fileInput);

document.addEventListener('click', (e) => {
  const btn = e.target.closest('#attachBtn');
  if (btn) {
    e.preventDefault();
    e.stopImmediatePropagation();
    fileInput.value = '';
    fileInput.click();
  }
}, true);

fileInput.onchange = async () => {
  const file = fileInput.files[0];
  if (!file) return;

  const box = document.getElementById('messages');
  const inp = document.getElementById('chatInput');
  const question = inp?.value.trim() || (file.type.startsWith('image/') ? 'Bu rasmda nima bor? Batafsil tushuntir.' : 'Shu faylni tahlil qilib mazmunini tushuntir.');
  if (inp) inp.value = '';

  const userDiv = document.createElement('div');
  userDiv.className = 'message user';
  userDiv.textContent = `📎 ${file.name}\n${question}`;
  box.append(userDiv);

  const botDiv = document.createElement('div');
  botDiv.className = 'message bot';
  botDiv.textContent = '✦ Fayl tahlil qilinmoqda...';
  box.append(botDiv);
  box.scrollTop = box.scrollHeight;

  try {
    let payload = { prompt: question, fileName: file.name };
    if (file.type.startsWith('image/')) {
      payload.imageData = await new Promise((res, rej) => {
        const r = new FileReader();
        r.onload = () => res(r.result);
        r.onerror = rej;
        r.readAsDataURL(file);
      });
      const img = document.createElement('img');
      img.src = payload.imageData;
      img.style.cssText = 'max-width:100%;border-radius:10px;margin-top:8px;display:block;';
      userDiv.append(img);
    } else if (file.name.toLowerCase().endsWith(".pdf")) {
      payload.pdfBase64 = await new Promise((res, rej) => {
        const r = new FileReader();
        r.onload = () => res(r.result);
        r.onerror = rej;
        r.readAsDataURL(file);
      });
    } else {
      payload.fileText = await file.text();
    }

    const res = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Tahlil xatosi');

    botDiv.innerHTML = `<span class="bot-symbol">✦</span>${data.reply}`;
    box.scrollTop = box.scrollHeight;
  } catch (err) {
    botDiv.textContent = '✦ Xatolik: ' + err.message;
  }
};
