function formatBotText(raw) {
  let html = raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  html = html.replace(/```(\w*)\n?([\s\(\S\)]*?)```/g, (_, lang, code) => {
    const clean = code.trim();
    const encoded = encodeURIComponent(clean);
    return `<div style="margin:10px 0;border-radius:10px;overflow:hidden;border:1px solid #a855f7;background:#090714;">
      <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 12px;background:rgba(168,85,247,0.2);font-size:12px;color:#e9d5ff;">
        <span>${lang || 'kod'}</span>
        <button class="copy-code-btn" data-code="${encoded}" style="background:#9333ea;color:#fff;border:none;border-radius:6px;padding:4px 12px;font-size:12px;cursor:pointer;">Nusxalash</button>
      </div>
      <pre style="margin:0;padding:12px;overflow-x:auto;font-size:13px;color:#f8fafc;white-space:pre;"><code>${clean}</code></pre>
    </div>`;
  });

  html = html.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>');
  html = html.replace(/`([^`]+)`/g, '<code style="background:rgba(168,85,247,0.25);padding:2px 5px;border-radius:5px;">$1</code>');
  html = html.replace(/\n/g, '<br>');
  return html;
}

const observer = new MutationObserver(() => {
  document.querySelectorAll('#messages .message.bot').forEach(el => {
    if (el.dataset.formatted === '1') return;
    const txt = el.textContent || '';
    if (!txt || txt.includes('o‘ylayapti...') || txt.includes('tahlil qilinmoqda...')) return;
    el.dataset.formatted = '1';
    el.innerHTML = formatBotText(txt);
  });
});

setTimeout(() => {
  const box = document.getElementById('messages');
  if (box) observer.observe(box, { childList: true, subtree: true, characterData: true });
}, 500);

document.addEventListener('click', (e) => {
  const btn = e.target.closest('.copy-code-btn');
  if (!btn) return;
  const code = decodeURIComponent(btn.dataset.code || '');
  if (!code) return;

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(code).catch(() => {});
  }

  const ta = document.createElement('textarea');
  ta.value = code;
  ta.setAttribute('readonly', '');
  ta.style.cssText = 'position:fixed;top:0;left:0;width:2em;height:2em;opacity:0.01;z-index:999999;';
  document.body.appendChild(ta);
  ta.focus();
  ta.select();
  ta.setSelectionRange(0, 999999);
  document.execCommand('copy');
  setTimeout(() => ta.remove(), 300);

  btn.textContent = '✓ Nusxalandi';
  setTimeout(() => (btn.textContent = 'Nusxalash'), 2000);
});
