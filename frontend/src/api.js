export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'
const TOKEN_KEY = 'unispace_access_token'

export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const saveSession = (token) => localStorage.setItem(TOKEN_KEY, token)
export const clearSession = () => localStorage.removeItem(TOKEN_KEY)
export const imageUrl = (path) => path ? `${API_URL}${path}` : null

export async function request(path, options = {}) {
  const headers = new Headers(options.headers || {})
  const token = getToken()
  if (token) headers.set('Authorization', `Bearer ${token}`)
  if (!(options.body instanceof FormData) && options.body !== undefined) headers.set('Content-Type', 'application/json')
  const response = await fetch(`${API_URL}/api${path}`, { ...options, headers })
  if (response.status === 204) return null
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    if (response.status === 401 && !path.startsWith('/auth/login') && !path.startsWith('/auth/register')) {
      clearSession()
      window.dispatchEvent(new Event('session-expired'))
    }
    const message = Array.isArray(data.message) ? data.message : [data.message || 'Не удалось выполнить запрос']
    throw new Error(message.join('\n'))
  }
  return data
}

export const api = {
  me: () => request('/auth/me'),
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  categories: () => request('/categories'),
  topics: (params = {}) => request(`/topics?${new URLSearchParams(params)}`),
  topic: (id) => request(`/topics/${id}`),
  createTopic: (form) => request('/topics', { method: 'POST', body: form }),
  updateTopic: (id, body) => request(`/topics/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteTopic: (id) => request(`/topics/${id}`, { method: 'DELETE' }),
  comments: (id) => request(`/topics/${id}/comments`),
  createComment: (id, form) => request(`/topics/${id}/comments`, { method: 'POST', body: form }),
  updateComment: (id, content) => request(`/comments/${id}`, { method: 'PATCH', body: JSON.stringify({ content }) }),
  deleteComment: (id) => request(`/comments/${id}`, { method: 'DELETE' }),
  user: (id) => request(`/users/${id}`),
  updateUser: (id, body) => request(`/users/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  notifications: () => request('/notifications'),
  unreadCount: () => request('/notifications/unread-count'),
  readNotification: (id) => request(`/notifications/${id}/read`, { method: 'PATCH' }),
  readAll: () => request('/notifications/read-all', { method: 'PATCH' })
}