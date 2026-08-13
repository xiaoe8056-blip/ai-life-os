// llm.js — 火山引擎 Ark 大模型客户端（OpenAI 兼容） + 优雅降级
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const BASE_URL = process.env.ARK_BASE_URL || 'https://ark.cn-beijing.volces.com/api/v3';
const API_KEY = process.env.ARK_API_KEY || '';
const MODEL = process.env.ARK_MODEL || 'doubao-seed-2-0-mini-260428';

let lastError = null;
export function llmStatus() {
  return { configured: !!API_KEY, model: MODEL, baseUrl: BASE_URL, lastError };
}

/**
 * 调用对话模型。
 * messages: [{ role, content }]；content 可为字符串或 OpenAI 多模态数组。
 * 返回 { content, reasoning } 或抛出错误。
 */
export async function chat(messages, opts = {}) {
  if (!API_KEY) throw new Error('未配置 ARK_API_KEY');
  const body = {
    model: MODEL,
    messages,
    temperature: opts.temperature ?? 0.6,
    max_tokens: opts.max_tokens ?? 2048,
  };
  if (opts.json) {
    body.response_format = { type: 'json_object' };
  }
  const res = await fetch(`${BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${API_KEY}` },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(opts.timeout ?? 120000),
  });
  if (!res.ok) {
    const txt = await res.text().catch(() => '');
    lastError = `HTTP ${res.status}: ${txt.slice(0, 300)}`;
    throw new Error(lastError);
  }
  const data = await res.json();
  lastError = null;
  const msg = data.choices?.[0]?.message || {};
  return { content: msg.content || '', reasoning: msg.reasoning_content || '' };
}

/** 请求 JSON 输出并解析，失败抛出。 */
export async function chatJson(system, user, opts = {}) {
  const content = await chat(
    [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
    { ...opts, json: true, temperature: opts.temperature ?? 0.3 }
  );
  return parseJson(content.content);
}

/** 多模态（图片 + 文本）调用。images: 数组，元素为 {type:'url'|'base64', data}。 */
export async function chatVision(system, text, images = [], opts = {}) {
  const content = [{ type: 'text', text }];
  for (const img of images) {
    if (img.type === 'base64') {
      content.push({ type: 'image_url', image_url: { url: `data:image/jpeg;base64,${img.data}` } });
    } else {
      content.push({ type: 'image_url', image_url: { url: img.data } });
    }
  }
  return chat([{ role: 'system', content: system }, { role: 'user', content }], { ...opts, max_tokens: opts.max_tokens ?? 3000 });
}

/** 安全解析 JSON（容忍模型输出里包裹的 ```json 代码块）。 */
export function parseJson(text) {
  if (!text) throw new Error('空响应');
  let t = text.trim();
  const fence = t.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) t = fence[1].trim();
  try {
    return JSON.parse(t);
  } catch {
    const start = t.indexOf('{');
    const end = t.lastIndexOf('}');
    if (start >= 0 && end > start) {
      try { return JSON.parse(t.slice(start, end + 1)); } catch { /* ignore */ }
    }
    throw new Error('JSON 解析失败: ' + t.slice(0, 200));
  }
}

/** 包装：调用 LLM，失败时返回 fallback（而非抛错）。 */
export async function tryChat(work, fallback) {
  try { return await work(); } catch (e) { console.warn('[llm] 调用失败，使用降级逻辑:', e.message); return fallback; }
}

export { MODEL, API_KEY, BASE_URL };
