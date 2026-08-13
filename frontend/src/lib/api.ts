// api.ts — 轻量 fetch 客户端
const BASE = '/api';

async function request<T = any>(path: string, opts: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
    ...opts,
  });
  if (!res.ok) {
    let msg = `请求失败 (${res.status})`;
    try { const j = await res.json(); if (j?.error) msg = j.error; } catch { /* ignore */ }
    throw new Error(msg);
  }
  return res.json();
}

export const api = {
  get: <T = any>(p: string) => request<T>(p),
  post: <T = any>(p: string, body?: any) => request<T>(p, { method: 'POST', body: JSON.stringify(body || {}) }),
  put: <T = any>(p: string, body?: any) => request<T>(p, { method: 'PUT', body: JSON.stringify(body || {}) }),
  del: <T = any>(p: string) => request<T>(p, { method: 'DELETE' }),
  upload: async <T = any>(p: string, files: File[]): Promise<T> => {
    const fd = new FormData();
    files.forEach((f) => fd.append('files', f));
    const res = await fetch(`${BASE}${p}`, { method: 'POST', body: fd });
    if (!res.ok) throw new Error(`上传失败 (${res.status})`);
    return res.json();
  },
};
