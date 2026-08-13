// store.js — 轻量 JSON 文件持久化（单用户本地应用）
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

export const uid = (p = 'id') => `${p}_${crypto.randomBytes(6).toString('hex')}`;
export const now = () => new Date().toISOString();
export const today = () => new Date().toISOString().slice(0, 10);

export function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }

// ---------- 专家智能体目录（静态，可扩展）----------
const AGENTS = [
  { id: 'agent_career', name: '职业规划师', en: 'Career Coach', icon: 'briefcase', color: '#3B82F6', domain: '职业', desc: '职业选择、晋升、转型、面试与汇报', traits: ['职业路径', '面试辅导', '汇报框架'] },
  { id: 'agent_time', name: '时间效率教练', en: 'Time Coach', icon: 'clock', color: '#0D9488', domain: '时间', desc: '时间分配、专注力、拖延与日程优化', traits: ['时间块', '专注力', '减负'] },
  { id: 'agent_health', name: '健康顾问', en: 'Health Advisor', icon: 'heart', color: '#F43F5E', domain: '健康', desc: '作息、运动、饮食与压力管理', traits: ['睡眠', '运动', '压力'] },
  { id: 'agent_nutrition', name: '营养师', en: 'Nutritionist', icon: 'apple', color: '#F59E0B', domain: '健康', desc: '饮食结构、能量与营养补充', traits: ['饮食', '能量', '体重'] },
  { id: 'agent_psych', name: '心理支持', en: 'Wellbeing Supporter', icon: 'moon', color: '#14B8A6', domain: '心理', desc: '压力梳理、情绪记录与放松练习（非医疗诊断）', traits: ['情绪', '正念', '减压'] },
  { id: 'agent_learning', name: '学习顾问', en: 'Learning Advisor', icon: 'book', color: '#10B981', domain: '学习', desc: '学习路径、记忆方法与技能提升', traits: ['学习路径', '复习', '知识卡'] },
  { id: 'agent_finance', name: '财务信息整理', en: 'Finance Organizer', icon: 'wallet', color: '#F59E0B', domain: '财务', desc: '预算、消费整理与目标储蓄（不提供投资建议）', traits: ['预算', '储蓄', '消费分析'] },
  { id: 'agent_entrepreneur', name: '创业顾问', en: 'Startup Advisor', icon: 'rocket', color: '#0D9488', domain: '事业', desc: '创业方向、商业模型与增长', traits: ['商业模型', '增长', '融资'] },
  { id: 'agent_product', name: '产品专家', en: 'Product Expert', icon: 'layers', color: '#3B82F6', domain: '事业', desc: '产品设计、需求分析与用户体验', traits: ['需求分析', '产品设计', '迭代'] },
  { id: 'agent_marketing', name: '营销专家', en: 'Marketing Expert', icon: 'megaphone', color: '#F43F5E', domain: '事业', desc: '品牌、内容、获客与转化', traits: ['品牌', '内容', '获客'] },
  { id: 'agent_relationship', name: '关系顾问', en: 'Relationship Coach', icon: 'users', color: '#10B981', domain: '关系', desc: '伴侣、家人、朋友的关系维护与沟通', traits: ['沟通', '陪伴', '承诺'] },
  { id: 'agent_communication', name: '沟通教练', en: 'Communication Coach', icon: 'message', color: '#14B8A6', domain: '沟通', desc: '表达、谈判与重要对话脚本', traits: ['表达', '谈判', '脚本'] },
];

// ---------- 冥想内容目录（静态）----------
const MEDITATIONS = [
  { id: 'med_breath', name: '5 分钟呼吸', category: '基础', minutes: 5, color: '#0D9488', icon: 'wind', desc: '跟随节奏呼吸，快速平静下来', steps: ['吸气 4 秒', '屏息 4 秒', '呼气 6 秒'] },
  { id: 'med_relax', name: '10 分钟放松', category: '放松', minutes: 10, color: '#3B82F6', icon: 'cloud', desc: '全身扫描，释放一天的紧绷', steps: ['身体扫描', '渐进放松', '恢复平静'] },
  { id: 'med_sleep', name: '睡前冥想', category: '助眠', minutes: 12, color: '#14B8A6', icon: 'moon', desc: '放松身心，帮助进入深度睡眠', steps: ['放下白天', '放松肌肉', '进入睡意'] },
  { id: 'med_anxiety', name: '焦虑舒缓', category: '情绪', minutes: 8, color: '#F43F5E', icon: 'heart', desc: '接纳情绪，缓解当下的焦虑', steps: ['觉察情绪', '温柔接纳', '回归当下'] },
  { id: 'med_focus', name: '专注提升', category: '效率', minutes: 6, color: '#10B981', icon: 'target', desc: '清理杂念，进入深度专注', steps: ['锚定呼吸', '清空杂念', '专注当下'] },
  { id: 'med_custom', name: '个性化冥想', category: '专属', minutes: 15, color: '#F59E0B', icon: 'sparkles', desc: '根据你的状态定制的冥想练习', steps: ['定制引导', '情景冥想', '回归与记录'] },
];

function seed() {
  return {
    meta: { version: 1, createdAt: now(), updatedAt: now() },
    users: [{ id: 'user_me', name: '', email: '', timezone: 'Asia/Shanghai', locale: 'zh-CN', createdAt: now() }],
    profile: {
      id: 'profile_me', userId: 'user_me', name: '', nickname: '', onboarded: false,
      roles: [], bio: '', values: [], goals: [], pressures: [], schedule: '',
      importantDomains: [], communicationStyle: '温暖', helpScope: [], avatar: '', createdAt: now(), updatedAt: now()
    },
    preferences: [
      { id: 'pref_style', type: 'communication_style', value: '温暖', confidence: 1, source: 'default', confirmed: false },
      { id: 'pref_remind', type: 'reminder_frequency', value: '适度', confidence: 1, source: 'default', confirmed: false },
    ],
    goals: [],
    milestones: [],
    tasks: [],
    plans: [],
    timeBlocks: [],
    reminders: [],
    commitments: [],
    fragments: [],
    sources: [],
    insights: [],
    memories: [],
    persons: [],
    relationships: [],
    events: [],
    knowledgeItems: [],
    learningPlans: [],
    solveCases: [],
    agents: AGENTS,
    agentResults: [],
    deliverables: [],
    healthRecords: [
      { id: 'hr_sleep', metric: 'sleep', value: 7.5, time: now(), source: 'baseline' },
      { id: 'hr_steps', metric: 'steps', value: 8200, time: now(), source: 'baseline' },
      { id: 'hr_heart', metric: 'heart', value: 72, time: now(), source: 'baseline' },
      { id: 'hr_water', metric: 'water', value: 6, time: now(), source: 'baseline' },
    ],
    meditationSessions: [],
    moodRecords: [
      { id: 'mood_baseline', value: '不错', time: now(), createdAt: now() },
    ],
    journals: [],
    reviews: [],
    notifications: [],
    consents: [],
    connectedDevices: [],
    connectedApps: [],
    meditations: MEDITATIONS,
    chats: [],
    jobs: [],
    settings: {
      id: 'settings_me', quietHours: { enabled: false, start: '22:30', end: '07:30' },
      proactiveEnabled: true, reminderStyle: '适度', weekStart: 1, theme: 'light',
      explore: { enabled: true, categories: [] }
    }
  };
}

let db = null;

export function load() {
  if (db) return db;
  if (fs.existsSync(DB_FILE)) {
    try {
      db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
      db = mergeSeed(db);
      return db;
    } catch (e) {
      console.warn('[store] db.json 解析失败，重建:', e.message);
    }
  }
  db = seed();
  persist();
  return db;
}

// 合并种子目录，确保新增的静态目录字段始终存在
function mergeSeed(existing) {
  const base = seed();
  for (const k of Object.keys(base)) {
    if (k === 'meta') continue;
    if (!(k in existing)) { existing[k] = base[k]; }
  }
  // 静态目录始终用最新
  existing.agents = base.agents;
  existing.meditations = base.meditations;
  return existing;
}

export function persist() {
  if (!db) return;
  db.meta.updatedAt = now();
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = DB_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmp, DB_FILE);
}

export const getDb = () => db;

// ---------- 通用 CRUD 辅助 ----------
export function all(coll) { return (db[coll] || []); }
export function get(coll, id) { return (db[coll] || []).find((x) => x.id === id); }
export function insert(coll, item) { db[coll].push(item); persist(); return item; }
export function update(coll, id, patch) {
  const obj = get(coll, id);
  if (!obj) return null;
  Object.assign(obj, patch, { updatedAt: now() });
  persist();
  return obj;
}
export function remove(coll, id) {
  const i = (db[coll] || []).findIndex((x) => x.id === id);
  if (i < 0) return false;
  db[coll].splice(i, 1);
  persist();
  return true;
}
export function findWhere(coll, pred) {
  const arr = db[coll] || [];
  if (typeof pred === 'function') return arr.filter(pred);
  const keys = Object.keys(pred || {});
  return arr.filter((x) => keys.every((k) => x[k] === pred[k]));
}
