const templates = {
  'Generate Document': 'Menga quyidagi mavzuda rasmiy hujjat (ariza/shartnoma/xat) tayyorlab ber: ',
  'Organizing Meeting': 'Ertaga bo‘ladigan uchrashuv rejasi va kun tartibini tuzib ber. Mavzu: ',
  'Quick Report': 'Quyidagi ma’lumotlar asosida qisqa va aniq hisobot tayyorlab ber: ',
  'Summarize This': 'Quyidagi matnning eng muhim joylarini qisqacha xulosa qilib ber:\n',
  'Build Quick Report': 'Tezkor hisobot tuzib ber. Mavzu: ',
  'Ask Anything Now': ''
};

document.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const txt = btn.textContent || '';

  for (const [key, promptText] of Object.entries(templates)) {
    if (txt.includes(key)) {
      setTimeout(() => {
        const inp = document.getElementById('chatInput');
        if (inp) {
          inp.value = promptText;
          inp.focus();
        }
      }, 100);
      break;
    }
  }
});
