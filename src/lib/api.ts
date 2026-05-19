const BASE = '/api';

function getToken() {
  return localStorage.getItem('token');
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export interface AuthResponse {
  token: string;
  user: { id: number; username: string; email: string };
}

export interface ScoreEntry {
  score: number;
  played_at: string;
}

export function signup(username: string, email: string, password: string) {
  return request<AuthResponse>('/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ username, email, password }),
  });
}

export function signin(username: string, password: string) {
  return request<AuthResponse>('/auth/signin', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
}

export function saveScore(score: number) {
  return request<{ ok: boolean }>('/scores', {
    method: 'POST',
    body: JSON.stringify({ score }),
  });
}

export function getMyScores() {
  return request<ScoreEntry[]>('/scores/me');
}
