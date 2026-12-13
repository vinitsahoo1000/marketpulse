async function request(path, options = {}) {
  const response = await fetch(path, options);
  const data = await response.json().catch(() => ({ message: 'Unexpected server response.' }));
  if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`);
  return data;
}

export function getNews(filters = {}, signal) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== null && value !== '') params.set(key, value);
  }
  return request(`/api/news?${params}`, { signal });
}

export const getNewsStats = () => request('/api/news/stats');
export const getNewsSources = () => request('/api/news/sources');
export const refreshNews = () => request('/api/news/refresh', { method: 'POST' });
export const getRefreshStatus = () => request('/api/news/refresh/status');
export const getBookmarks = (page = 1) => request(`/api/bookmarks?page=${page}&limit=20`);
export const addBookmark = (articleId) => request(`/api/bookmarks/${articleId}`, { method: 'POST' });
export const removeBookmark = (articleId) => request(`/api/bookmarks/${articleId}`, { method: 'DELETE' });
