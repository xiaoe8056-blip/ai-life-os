// routes.js — 全部 API 路由
import { Router } from 'express';
import multer from 'multer';
import {
  load, getDb, persist, uid, now, today, all, get, insert, update, remove, findWhere,
} from './store.js';
import { llmStatus } from './llm.js';
import * as AI from './ai.js';

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 8 * 1024 * 1024 } });

export function buildRouter() {
  const r = Router();
  load();

  // ---------- 健康 / 引导 ----------
  r.get('/health', (req, res) => res.json({ ok: true, time: now(), llm: llmStatus() }));

  // 后台概览
  r.get('/admin', (req, res) => {
    const db = getDb();
    const counts = {};
    for (const [k, v] of Object.entries(db)) {
      if (Array.isArray(v)) counts[k] = v.length;
    }
    res.json({
      status: 'ok', time: now(), llm: llmStatus(),
      profile: db.profile, counts,
      agents: db.agents.map((a) => ({ id: a.id, name: a.name, domain: a.domain })),
      recent: {
        goals: all('goals').slice(-5), tasks: all('tasks').slice(-5),
        fragments: all('fragments').slice(-5).map((f) => ({ id: f.id, type: f.type, title: f.title, summary: f.summary, tags: f.tags })),
        memories: all('memories').slice(-5), reminders: all('reminders').slice(-5),
        solveCases: all('solveCases').slice(-5).map((s) => ({ id: s.id, problem: s.problem, domain: s.domain, status: s.status })),
        healthRecords: all('healthRecords').slice(-5),
      },
    });
  });

  // 后台管理：通用数据 CRUD
  r.get('/admin/collections', (req, res) => {
    const db = getDb();
    const list = Object.keys(db).filter((k) => Array.isArray(db[k])).map((k) => ({ name: k, count: db[k].length }));
    res.json(list);
  });
  r.get('/admin/c/:coll', (req, res) => {
    const db = getDb();
    const { coll } = req.params;
    if (!Array.isArray(db[coll])) return res.status(404).json({ error: '集合不存在' });
    res.json(db[coll]);
  });
  r.post('/admin/c/:coll', (req, res) => {
    const db = getDb();
    const { coll } = req.params;
    if (!Array.isArray(db[coll])) return res.status(404).json({ error: '集合不存在' });
    const item = { id: uid(coll), createdAt: now(), ...(req.body || {}) };
    db[coll].push(item);
    persist();
    res.json(item);
  });
  r.put('/admin/c/:coll/:id', (req, res) => {
    const db = getDb();
    const { coll, id } = req.params;
    if (!Array.isArray(db[coll])) return res.status(404).json({ error: '集合不存在' });
    const item = db[coll].find((x) => x.id === id);
    if (!item) return res.status(404).json({ error: 'not found' });
    Object.assign(item, req.body || {}, { updatedAt: now() });
    persist();
    res.json(item);
  });
  r.delete('/admin/c/:coll/:id', (req, res) => {
    const db = getDb();
    const { coll, id } = req.params;
    if (!Array.isArray(db[coll])) return res.status(404).json({ error: '集合不存在' });
    db[coll] = db[coll].filter((x) => x.id !== id);
    persist();
    res.json({ ok: true });
  });

  r.get('/bootstrap', (req, res) => {
    const db = getDb();
    res.json({
      profile: db.profile,
      onboarded: db.profile.onboarded,
      agents: db.agents,
      meditations: db.meditations,
      settings: db.settings,
      today: AI.todayBrief(),
      counts: {
        goals: all('goals').length, tasks: all('tasks').length, reminders: all('reminders').length,
        fragments: all('fragments').length, memories: all('memories').length, persons: all('persons').length,
        knowledge: all('knowledgeItems').length, solve: all('solveCases').length,
      },
    });
  });

  // ---------- 首次认识 ----------
  r.post('/onboard/reply', async (req, res) => {
    const { history } = req.body || {};
    const out = await AI.onboardReply(Array.isArray(history) ? history : []);
    res.json(out);
  });

  r.post('/onboard/complete', async (req, res) => {
    const { collected } = req.body || {};
    const result = await AI.completeOnboarding(collected || {});
    res.json(result);
  });

  r.post('/onboard/skip', (req, res) => {
    const db = getDb();
    db.profile.name = db.profile.name || '朋友';
    db.profile.nickname = db.profile.name;
    db.profile.onboarded = true;
    persist();
    res.json({ profile: db.profile });
  });

  // ---------- 个人档案 ----------
  r.get('/profile', (req, res) => res.json(getDb().profile));
  r.put('/profile', (req, res) => {
    const db = getDb();
    Object.assign(db.profile, req.body || {}, { updatedAt: now() });
    persist();
    res.json(db.profile);
  });

  // ---------- Today ----------
  r.get('/today', (req, res) => res.json(AI.todayBrief()));

  // ---------- 目标 ----------
  r.get('/goals', (req, res) => res.json(all('goals')));
  r.post('/goals', async (req, res) => {
    const { title, text } = req.body || {};
    const goal = await AI.planGoal(text || title || '');
    insert('goals', goal);
    const tasks = await AI.decomposeGoal(goal);
    for (const t of tasks) insert('tasks', t);
    // 自动重排今天的计划，把新任务排进去
    const blocks = await AI.generateDayPlan();
    res.json({ goal, tasks, blocks });
  });
  r.get('/goals/:id', (req, res) => res.json(get('goals', req.params.id)));
  r.put('/goals/:id', (req, res) => res.json(update('goals', req.params.id, req.body || {})));
  r.delete('/goals/:id', (req, res) => {
    remove('goals', req.params.id);
    findWhere('tasks', { goalId: req.params.id }).forEach((t) => remove('tasks', t.id));
    res.json({ ok: true });
  });
  r.post('/goals/:id/decompose', async (req, res) => {
    const goal = get('goals', req.params.id);
    if (!goal) return res.status(404).json({ error: 'not found' });
    const tasks = await AI.decomposeGoal(goal);
    for (const t of tasks) insert('tasks', t);
    res.json(tasks);
  });

  // ---------- 任务 ----------
  r.get('/tasks', (req, res) => res.json(all('tasks')));
  r.post('/tasks', (req, res) => {
    const t = { id: uid('task'), status: 'pending', priority: 2, estimate: 30, energy: 'medium', due: today(), createdAt: now(), ...(req.body || {}) };
    insert('tasks', t);
    res.json(t);
  });
  r.put('/tasks/:id', (req, res) => res.json(update('tasks', req.params.id, req.body || {})));
  r.delete('/tasks/:id', (req, res) => { remove('tasks', req.params.id); res.json({ ok: true }); });
  r.post('/tasks/:id/toggle', (req, res) => {
    const t = get('tasks', req.params.id);
    if (!t) return res.status(404).json({ error: 'not found' });
    t.status = t.status === 'done' ? 'pending' : 'done';
    t.completedAt = t.status === 'done' ? now() : null;
    persist();
    res.json(t);
  });

  // ---------- 计划 / 时间块 ----------
  r.get('/plan', (req, res) => res.json({ date: today(), blocks: AI.findTodayBlocks?.() || findWhere('timeBlocks', { date: today() }), plan: all('plans').find((p) => p.date === today()) }));
  r.post('/plan/generate', async (req, res) => res.json(await AI.generateDayPlan()));
  r.get('/timeblocks', (req, res) => res.json(all('timeBlocks')));
  r.post('/timeblocks', (req, res) => {
    const tb = { id: uid('tb'), date: today(), part: 'morning', start: '09:00', end: '', title: '', category: 'task', catLabel: '任务', energy: 'medium', reason: '', done: false, source: 'manual', createdAt: now(), ...(req.body || {}) };
    insert('timeBlocks', tb);
    res.json(tb);
  });
  r.put('/timeblocks/:id', (req, res) => res.json(update('timeBlocks', req.params.id, req.body || {})));
  r.delete('/timeblocks/:id', (req, res) => { remove('timeBlocks', req.params.id); res.json({ ok: true }); });

  // ---------- 提醒 ----------
  r.get('/reminders', (req, res) => res.json(all('reminders')));
  r.post('/reminders', (req, res) => {
    const rem = { id: uid('rem'), status: 'pending', source: '手动', followUp: false, createdAt: now(), ...(req.body || {}) };
    insert('reminders', rem);
    res.json(rem);
  });
  r.put('/reminders/:id', (req, res) => res.json(update('reminders', req.params.id, req.body || {})));
  r.delete('/reminders/:id', (req, res) => { remove('reminders', req.params.id); res.json({ ok: true }); });
  r.get('/reminders/candidates', async (req, res) => res.json(await AI.generateReminderCandidates()));

  // ---------- 碎片收件箱 ----------
  r.get('/fragments', (req, res) => res.json(all('fragments')));
  r.post('/fragments', async (req, res) => {
    const { type = 'text', title = '', raw = '', images = [] } = req.body || {};
    const frag = {
      id: uid('frag'), type, title: title || raw.slice(0, 30), raw, images, status: 'processing',
      createdAt: now(), favorite: false,
    };
    insert('fragments', frag);
    const parsed = await AI.parseFragment(frag);
    Object.assign(frag, parsed, { status: 'processed' });
    persist();
    res.json(frag);
  });
  r.post('/fragments/upload', upload.array('files', 6), async (req, res) => {
    const db = getDb();
    const results = [];
    const files = req.files || [];
    for (const f of files) {
      const isImage = f.mimetype.startsWith('image/');
      const frag = {
        id: uid('frag'), type: isImage ? 'image' : f.mimetype.startsWith('audio') ? 'audio' : 'file',
        title: f.originalname, raw: '', images: isImage ? [{ type: 'base64', data: f.buffer.toString('base64'), name: f.originalname }] : [],
        audio: f.mimetype.startsWith('audio') ? { name: f.originalname, mime: f.mimetype, size: f.size } : null,
        status: 'processing', createdAt: now(), favorite: false,
      };
      insert('fragments', frag);
      let parsed;
      if (isImage) parsed = await AI.parseFragment(frag);
      else if (f.mimetype.startsWith('audio')) parsed = { summary: `已收到语音「${f.originalname}」。当前语音转写需要接入语音服务，你可以点击编辑补充文字内容。`, detail: '语音已保存，可在详情页补充文字或手动整理。', points: [], todos: [], people: [], tags: ['语音'], worthRemembering: false, knowledge: false, processedAt: now() };
      else parsed = await AI.parseFragment(frag);
      Object.assign(frag, parsed, { status: 'processed' });
      persist();
      results.push(frag);
    }
    res.json(results);
  });
  r.get('/fragments/:id', (req, res) => res.json(get('fragments', req.params.id)));
  r.put('/fragments/:id', (req, res) => res.json(update('fragments', req.params.id, req.body || {})));
  r.delete('/fragments/:id', (req, res) => { remove('fragments', req.params.id); res.json({ ok: true }); });
  r.post('/fragments/:id/reanalyze', async (req, res) => {
    const frag = get('fragments', req.params.id);
    if (!frag) return res.status(404).json({ error: 'not found' });
    const parsed = await AI.parseFragment(frag);
    Object.assign(frag, parsed, { status: 'processed' });
    persist();
    res.json(frag);
  });
  r.post('/fragments/:id/actions', async (req, res) => {
    const frag = get('fragments', req.params.id);
    if (!frag) return res.status(404).json({ error: 'not found' });
    const { action, data } = req.body || {};
    const out = {};
    if (action === 'task') {
      const t = { id: uid('task'), title: data?.title || frag.summary, goalId: data?.goalId || null, status: 'pending', priority: 2, estimate: 30, due: today(), source: 'fragment', sourceId: frag.id, createdAt: now() };
      insert('tasks', t); out.task = t;
    } else if (action === 'memory') {
      out.memory = AI.addMemory('knowledge', data?.content || frag.summary, frag.title, 'fragment', { sourceId: frag.id });
    } else if (action === 'knowledge') {
      const k = { id: uid('ki'), title: data?.title || frag.title, summary: frag.summary, topic: frag.tags?.[0] || '未分类', source: frag.title, sourceType: 'fragment', reviewState: 'new', createdAt: now() };
      insert('knowledgeItems', k); out.knowledge = k;
    } else if (action === 'favorite') {
      frag.favorite = !frag.favorite; persist(); out.favorite = frag.favorite;
    }
    res.json(out);
  });

  r.get('/inbox/digest', async (req, res) => res.json(await AI.dailyDigest()));
  r.get('/proactive', async (req, res) => res.json(await AI.proactiveBrief()));
  r.get('/interact', async (req, res) => res.json(await AI.interactQuestion()));
  r.get('/explore', async (req, res) => res.json(await AI.searchAndSummarize(req.query.topic || req.query.q || '', req.query.topic || '')));
  r.get('/explore/proactive', async (req, res) => res.json(await AI.proactiveExplore()));

  // ---------- 长期记忆 ----------
  r.get('/memories', (req, res) => res.json(all('memories')));
  r.post('/memories', (req, res) => {
    const m = { id: uid('mem'), type: 'state', confidence: 0.7, confirmed: false, createdAt: now(), ...(req.body || {}) };
    insert('memories', m);
    res.json(m);
  });
  r.put('/memories/:id', (req, res) => res.json(update('memories', req.params.id, req.body || {})));
  r.delete('/memories/:id', (req, res) => { remove('memories', req.params.id); res.json({ ok: true }); });
  r.get('/memories/eyes', (req, res) => res.json(AI.memoryEyes()));
  r.get('/memories/type/:type', (req, res) => res.json(findWhere('memories', { type: req.params.type })));

  // ---------- 重要人物 ----------
  r.get('/persons', (req, res) => res.json(all('persons')));
  r.post('/persons', (req, res) => {
    const p = { id: uid('person'), relation: '朋友', createdAt: now(), ...(req.body || {}) };
    insert('persons', p);
    res.json(p);
  });
  r.get('/persons/:id', (req, res) => res.json(get('persons', req.params.id)));
  r.put('/persons/:id', (req, res) => res.json(update('persons', req.params.id, req.body || {})));
  r.delete('/persons/:id', (req, res) => { remove('persons', req.params.id); res.json({ ok: true }); });

  // ---------- 学习成长 ----------
  r.get('/learning', (req, res) => res.json({ plans: all('learningPlans'), knowledge: all('knowledgeItems') }));
  r.post('/knowledge', (req, res) => {
    const k = { id: uid('ki'), reviewState: 'new', createdAt: now(), ...(req.body || {}) };
    insert('knowledgeItems', k);
    res.json(k);
  });
  r.put('/knowledge/:id', (req, res) => res.json(update('knowledgeItems', req.params.id, req.body || {})));
  r.delete('/knowledge/:id', (req, res) => { remove('knowledgeItems', req.params.id); res.json({ ok: true }); });
  r.post('/learning/generate', async (req, res) => {
    const plan = await AI.generateLearningPlan();
    res.json(plan);
  });

  // ---------- AI 解决 ----------
  r.get('/solve', (req, res) => res.json(all('solveCases')));
  r.post('/solve', async (req, res) => {
    const { problem, context } = req.body || {};
    const analysis = await AI.analyzeProblem(problem || '');
    const sc = {
      id: uid('case'), problem, context: context || '', domain: analysis.domain, urgency: analysis.urgency,
      agentIds: analysis.agentIds, clarifyingQuestions: analysis.clarifyingQuestions || [],
      status: 'analyzing', createdAt: now(), updatedAt: now(),
    };
    insert('solveCases', sc);
    res.json(sc);
  });
  r.get('/solve/:id', (req, res) => {
    const sc = get('solveCases', req.params.id);
    if (!sc) return res.status(404).json({ error: 'not found' });
    const results = findWhere('agentResults', { solveCaseId: sc.id });
    const deliverables = findWhere('deliverables', { solveCaseId: sc.id });
    res.json({ ...sc, results, deliverables });
  });
  r.post('/solve/:id/run', async (req, res) => {
    const sc = get('solveCases', req.params.id);
    if (!sc) return res.status(404).json({ error: 'not found' });
    sc.status = 'running'; persist();
    const { results, synthesis } = await AI.runAgents(sc);
    sc.analysis = synthesis;
    sc.status = 'solved'; sc.solvedAt = now(); persist();
    res.json({ results, synthesis });
  });
  r.post('/solve/:id/execute', async (req, res) => {
    const sc = get('solveCases', req.params.id);
    if (!sc) return res.status(404).json({ error: 'not found' });
    const { deliverable } = req.body || {};
    const d = { id: uid('dl'), solveCaseId: sc.id, type: deliverable?.type || '行动计划', content: deliverable?.content || sc.analysis?.diagnosis || '', createdAt: now() };
    insert('deliverables', d);
    // 把方案步骤转成任务
    const tasks = [];
    for (const step of (sc.analysis?.plan || []).slice(0, 5)) {
      const t = { id: uid('task'), title: step.title, detail: step.detail, goalId: null, status: 'pending', priority: 2, estimate: 30, due: today(), source: 'solve', sourceId: sc.id, createdAt: now() };
      insert('tasks', t); tasks.push(t);
    }
    sc.status = 'executed'; persist();
    res.json({ deliverable: d, tasks });
  });

  // ---------- 专家团队 ----------
  r.get('/agents', (req, res) => res.json(all('agents')));
  r.get('/agents/:id', (req, res) => res.json(get('agents', req.params.id)));

  // ---------- 健康 ----------
  r.get('/health-records', (req, res) => res.json(all('healthRecords')));
  r.post('/health-records', (req, res) => {
    const h = { id: uid('hr'), time: now(), ...(req.body || {}) };
    insert('healthRecords', h);
    res.json(h);
  });
  r.get('/moods', (req, res) => res.json(all('moodRecords')));
  r.post('/moods', (req, res) => {
    const m = { id: uid('mood'), time: now(), createdAt: now(), ...(req.body || {}) };
    insert('moodRecords', m);
    res.json(m);
  });
  // AI 情绪日记
  r.get('/journal', (req, res) => res.json(AI.emotionTrend()));
  r.post('/journal', async (req, res) => {
    const { mood, text } = req.body || {};
    const result = await AI.emotionJournal(text || '', mood || '');
    const j = { id: uid('journal'), mood: mood || '未指定', text: text || '', ...result, createdAt: now() };
    insert('journals', j);
    insert('moodRecords', { id: uid('mood'), value: mood || '平静', time: now(), createdAt: now() });
    res.json(j);
  });
  r.delete('/journal/:id', (req, res) => { remove('journals', req.params.id); res.json({ ok: true }); });
  r.get('/meditations', (req, res) => res.json(all('meditations')));
  r.post('/meditations/session', (req, res) => {
    const s = { id: uid('ms'), createdAt: now(), ...(req.body || {}) };
    insert('meditationSessions', s);
    res.json(s);
  });

  // ---------- 报告 ----------
  r.get('/reviews', (req, res) => res.json(all('reviews')));
  r.post('/reviews/generate', async (req, res) => {
    const { period = 'daily' } = req.body || {};
    res.json(await AI.generateReview(period));
  });

  // ---------- 搜索 / 问过去的自己 ----------
  r.get('/search', (req, res) => res.json(AI.searchAll(req.query.q || '')));
  r.post('/ask', async (req, res) => {
    const { query } = req.body || {};
    res.json(await AI.askPastSelf(query || ''));
  });

  // ---------- AI 对话 ----------
  r.get('/chat', (req, res) => res.json(all('chats')));
  r.post('/chat', async (req, res) => {
    const { message, history = [], context = {} } = req.body || {};
    const reply = await AI.generateChatReply(history.concat([{ role: 'user', content: message }]), context);
    // 从用户消息抽取记忆（未确认）
    const memories = await AI.extractMemories(message, '对话', 'chat');
    for (const m of memories) insert('memories', m);
    // 简单意图：提醒 / 待办
    const created = {};
    if (/提醒我|别忘了|记得/.test(message)) {
      const rem = { id: uid('rem'), title: message.slice(0, 40), reason: '你在对话中提到的', source: '对话', action: '安排时间', status: 'pending', createdAt: now() };
      insert('reminders', rem); created.reminder = rem;
    }
    if (/帮我安排|帮我规划|帮我解决/.test(message)) {
      const t = { id: uid('task'), title: message.slice(0, 40), status: 'pending', source: 'chat', priority: 2, due: today(), createdAt: now() };
      insert('tasks', t); created.task = t;
    }
    // 保存会话
    const chatId = context.chatId || uid('chat');
    let chatRec = get('chats', chatId);
    if (!chatRec) { chatRec = { id: chatId, title: message.slice(0, 20), messages: [], createdAt: now() }; insert('chats', chatRec); }
    chatRec.messages.push({ role: 'user', content: message, time: now() });
    chatRec.messages.push({ role: 'assistant', content: reply, time: now() });
    persist();
    res.json({ reply, memories, created, chatId });
  });

  // ---------- 设置 / 通知 / 授权 ----------
  r.get('/settings', (req, res) => res.json(getDb().settings));
  r.put('/settings', (req, res) => {
    const db = getDb();
    Object.assign(db.settings, req.body || {});
    persist();
    res.json(db.settings);
  });
  r.get('/notifications', (req, res) => res.json(all('notifications')));
  r.post('/notifications/read', (req, res) => {
    for (const n of all('notifications')) n.read = true;
    persist();
    res.json({ ok: true });
  });
  r.get('/consents', (req, res) => res.json(all('consents')));
  r.put('/consents', (req, res) => {
    const db = getDb();
    const { scope, granted } = req.body || {};
    const c = db.consents.find((x) => x.scope === scope);
    if (c) { c.granted = !!granted; c.grantedAt = now(); }
    else db.consents.push({ id: uid('consent'), scope, granted: !!granted, grantedAt: now() });
    persist();
    res.json(db.consents);
  });

  // ---------- 数据导出 / 重置 ----------
  r.get('/export', (req, res) => {
    const db = getDb();
    res.setHeader('Content-Disposition', 'attachment; filename="ai-life-os-export.json"');
    res.setHeader('Content-Type', 'application/json');
    res.send(JSON.stringify({ exportedAt: now(), data: db }, null, 2));
  });
  r.post('/reset', (req, res) => {
    const db = getDb();
    for (const k of Object.keys(db)) {
      if (['meta', 'agents', 'meditations', 'users', 'settings'].includes(k)) continue;
      if (Array.isArray(db[k])) db[k] = [];
      else if (k === 'profile') { db.profile = { ...db.profile, onboarded: false, name: '', nickname: '', bio: '', goals: [], pressures: [], values: [], schedule: '', importantDomains: [], helpScope: [] }; }
    }
    persist();
    res.json({ ok: true });
  });

  return r;
}
