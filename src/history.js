const KEY = 'aura_chats_v1';

export function getChats() {
  return JSON.parse(localStorage.getItem(KEY) || '[]');
}

export function saveChat(id, messages) {
  if (!messages.length) return;
  const chats = getChats().filter(c => c.id !== id);
  const first = messages.find(m => m.role === 'user');
  chats.unshift({
    id,
    title: first ? first.content.slice(0, 35) : 'Yangi suhbat',
    messages
  });
  localStorage.setItem(KEY, JSON.stringify(chats.slice(0, 20)));
}

export function clearHistory() {
  localStorage.removeItem(KEY);
}
