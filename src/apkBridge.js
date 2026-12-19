const origFetch = window.fetch.bind(window);
window.fetch = (url, opts) => {
  if (typeof url === 'string' && url.startsWith('/api/')) {
    url = 'http://127.0.0.1:3000' + url;
  }
  return origFetch(url, opts);
};
