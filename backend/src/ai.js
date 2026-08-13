// ai.js — AI 编排：每个能力都「LLM 优先、确定性逻辑兜底」，保证功能永远可用
import { chat, chatJson, chatVision, tryChat, parseJson } from './llm.js';
import { getDb, uid, now, today, all, get, insert, update, persist, findWhere } from './store.js';

const MODEL_NOTE = '（AI 生成，可能不完整，请以事实为准）';

// =================================================================
// 1. 首次认识（Onboarding）
// =================================================================
export const ONBOARD_QUESTIONS = [
  { key: 'name', q: '我该怎么称呼你呢？', field: '称呼' },
  { key: 'goals', q: '最近你最想改善或达成的 1～3 件事是什么？', field: '近期目标' },
  { key: 'pressures', q: '当前最让你有压力、最困扰的事情是什么？', field: '压力/困扰' },
  { key: 'schedule', q: '你大致几点起床、几点休息？每天大概有多少可自由支配的时间？', field: '作息与时间' },
  { key: 'importantDomains', q: '你最看重哪些人，或生活中哪些领域对你最重要？', field: '重要的人/领域' },
  { key: 'communicationStyle', q: '你希望我用什么方式陪你？比如温暖、简洁、高效、严格、幽默……', field: '沟通风格' },
  { key: 'helpScope', q: '你希望我在哪些方面帮你？时间、目标、健康、学习、工作、关系、财务整理等都可以。', field: '帮助范围' },
];

// 返回 { reply, extract, done }
export async function onboardReply(history) {
  const assistantMsgs = history.filter((m) => m.role === 'assistant');
  const lastUser = [...history].reverse().find((m) => m.role === 'user');
  const askedCount = assistantMsgs.length;

  // 第一轮：还没有问过问题，直接问第一个
  if (askedCount === 0) {
    return { reply: `你好，我是你的 AI 生活系统。我会主动了解你、记住你、帮你管理时间、整理碎片、解决问题、陪你成长。\n\n${ONBOARD_QUESTIONS[0].q}`, extract: {}, done: false };
  }

  // 刚被回答的问题（上一轮问的）
  const answeredIdx = askedCount - 1;
  const answeredQuestion = ONBOARD_QUESTIONS[answeredIdx];
  const nextIdx = askedCount;
  const isLast = nextIdx >= ONBOARD_QUESTIONS.length;

  const fallback = () => {
    const extract = lastUser ? { [answeredQuestion.key]: lastUser.content } : {};
    if (isLast) {
      return { reply: `好的，我已经大概了解你了。让我为你整理一份「我目前对你的理解」，并创建第一版目标、计划与提醒。`, extract, done: true };
    }
    const next = ONBOARD_QUESTIONS[nextIdx];
    return { reply: `收到～${next.q}`, extract, done: false };
  };

  return tryChat(async () => {
    const system = `你是 AI Life OS 的首次认识助手。你在通过自然对话了解用户。
当前：用户刚刚回答了问题「${answeredQuestion.q}」，你需要：
1) 从用户本条消息里提取这个问题的答案，放入 extract（只填能确定的字段，key 固定为 "${answeredQuestion.key}"，值为字符串）。
2) 用温暖自然的语气简短回应用户，再问下一个问题。${isLast ? '这是最后一个问题，回答完就结束，done=true，告诉用户接下来会生成「我对你的理解」。' : `下一个问题：${ONBOARD_QUESTIONS[nextIdx].q}`}
返回 JSON: {"reply":"...","extract":{"${answeredQuestion.key}":"..."},"done":${isLast}}`;
    const user = JSON.stringify(history.map((m) => ({ role: m.role, content: m.content })));
    const j = await chatJson(system, user, { max_tokens: 1200 });
    return { reply: j.reply || fallback().reply, extract: j.extract || {}, done: !!j.done };
  }, fallback());
}

// 完成 onboarding：生成画像 + 首目标 + 首计划 + 首提醒 + 记忆初稿
export async function completeOnboarding(collected) {
  const db = getDb();
  const profile = db.profile;
  const name = collected.name || '朋友';
  profile.name = name;
  profile.nickname = name;
  profile.onboarded = true;
  profile.goals = splitList(collected.goals);
  profile.pressures = splitList(collected.pressures);
  profile.schedule = collected.schedule || '';
  profile.importantDomains = splitList(collected.importantDomains);
  profile.communicationStyle = collected.communicationStyle || '温暖';
  profile.helpScope = splitList(collected.helpScope);
  profile.bio = profile.goals.length ? `正在努力：${profile.goals.slice(0, 2).join('、')}` : '';
  profile.values = splitList(collected.importantDomains);
  profile.updatedAt = now();

  // 沟通风格偏好
  upsertPreference('communication_style', profile.communicationStyle, 'onboarding');

  // 记忆初稿
  addMemory('identity', `用户希望被称呼为「${name}」`, 'onboarding');
  if (collected.goals) addMemory('goal', `近期最想改善/达成：${collected.goals}`, 'onboarding');
  if (collected.pressures) addMemory('state', `当前压力/困扰：${collected.pressures}`, 'onboarding');
  if (collected.schedule) addMemory('habit', `大致作息：${collected.schedule}`, 'onboarding');
  if (collected.importantDomains) addMemory('value', `最重视：${collected.importantDomains}`, 'onboarding');

  // 首个目标（从 goals 里取第一个，或给一个默认）
  const firstGoalText = profile.goals[0] || '每天都能高效、轻松地度过';
  const goal = await planGoal(firstGoalText);
  const createdGoal = insert('goals', goal);

  // 拆解成任务
  const tasks = await decomposeGoal(createdGoal);
  for (const t of tasks) insert('tasks', t);

  // 生成今日计划时间块
  await generateDayPlan();

  // 首个主动提醒
  insert('reminders', {
    id: uid('rem'), title: `开始推进「${createdGoal.title}」`, reason: '这是你刚定下的首个目标',
    source: '首次认识', sourceType: 'onboarding', action: `完成第一步：${createdGoal.nextAction || '先花 25 分钟启动'}`,
    dueAt: now(), status: 'pending', followUp: true, createdAt: now(),
  });

  persist();
  return { profile: db.profile, goal: createdGoal, tasks, memoryCount: db.memories.length };
}

// =================================================================
// 2. 目标与计划
// =================================================================
export async function planGoal(text) {
  const fallback = {
    id: uid('goal'), title: text.slice(0, 40), domain: guessDomain(text), motivation: '', due: null,
    metric: '', keyResults: [], phases: [], weekly: '', risks: [], nextAction: '',
    status: 'active', priority: 1, progress: 0, type: 'goal', createdAt: now(), updatedAt: now(),
  };
  return tryChat(async () => {
    const nowStr = new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false });
    const system = `你是目标教练。先判断用户输入属于哪类：
- "goal"：真正的长期目标（如"三个月减重10公斤""学好英语"），需要拆解和计划；
- "oneoff"：一次性或随口说说的事（如"今晚吃胖点""周末陪妈妈吃饭""明天去剪头发"），只要一个简单动作即可，不要拆解、不要"制定本周计划"。

返回 JSON：{"title":"简洁的一句话","type":"goal/oneoff","domain":"领域(事业/健康/学习/时间/关系/财务/生活)","motivation":"为什么","due":"截止日期或空","metric":"衡量标准","keyResults":[],"phases":[],"weekly":"每周投入","risks":[],"nextAction":"下一步动作"}。oneoff 时：title 改成更贴切的一句话，keyResults/phases/weekly 留空，nextAction 就是这件小事本身。`;
    const j = await chatJson(system, `现在时间：${nowStr}\n用户输入：${text}`, { max_tokens: 800 });
    return { ...fallback, title: j.title || fallback.title, type: j.type || 'goal', domain: j.domain || fallback.domain, motivation: j.motivation || '', due: j.due || null, metric: j.metric || '', keyResults: j.keyResults || [], phases: j.phases || [], weekly: j.weekly || '', risks: j.risks || [], nextAction: j.nextAction || '' };
  }, fallback);
}

export async function decomposeGoal(goal) {
  const fallback = goal.type === 'oneoff'
    ? [{ id: uid('task'), title: goal.nextAction || goal.title, goalId: goal.id, status: 'pending', estimate: 30, priority: 1, energy: 'medium', due: today(), createdAt: now() }]
    : [
        { id: uid('task'), title: goal.nextAction || `启动「${goal.title}」`, goalId: goal.id, status: 'pending', estimate: 25, priority: 1, energy: 'high', due: today(), createdAt: now() },
        { id: uid('task'), title: `为「${goal.title}」制定本周计划`, goalId: goal.id, status: 'pending', estimate: 30, priority: 2, energy: 'medium', due: today(), createdAt: now() },
      ];
  if (goal.type === 'oneoff') return fallback;
  return tryChat(async () => {
    const system = `你是目标拆解助手。把目标拆成 3～5 个本周可执行任务。返回 JSON: {"tasks":[{"title":"任务名","estimate":分钟数,"priority":1-3,"energy":"high/medium/low"}]}`;
    const j = await chatJson(system, `目标：${goal.title}；关键结果：${(goal.keyResults || []).join('；')}；最小动作：${goal.nextAction}`, { max_tokens: 800 });
    const tasks = (j.tasks || []).map((t) => ({ id: uid('task'), title: t.title, goalId: goal.id, status: 'pending', estimate: t.estimate || 30, priority: t.priority || 2, energy: t.energy || 'medium', due: today(), createdAt: now() }));
    return tasks.length ? tasks : fallback;
  }, fallback);
}

// 生成/重排今日计划时间块（幂等：每次都清掉今天的旧块再重建）
export async function generateDayPlan() {
  const db = getDb();
  const tasks = all('tasks').filter((t) => t.status !== 'done');
  db.timeBlocks = (db.timeBlocks || []).filter((b) => b.date !== today());

  const profile = db.profile;
  const goals = all('goals').filter((g) => g.status === 'active').map((g) => g.title);
  const d = new Date();
  const nowStr = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  let blocks = null;

  // 用大模型按目标生成个性化计划（时间感知：只排现在之后）
  blocks = await tryChat(async () => {
    const j = await chatJson(
      `你是时间规划师。现在是 ${nowStr}，请根据用户的目标、待办任务和作息，生成「从现在到睡前」的个性化时间安排（只排 ${nowStr} 之后的时段，已经过去的时段一律不排）。要求：具体、贴合目标、预留休息、不排太满。返回 JSON：{"blocks":[{"part":"morning/noon/evening","start":"HH:MM","title":"具体事项","category":"deepwork/task/rest/learn/exercise/family/review/sleep/routine","catLabel":"标签"}]}`,
      `目标：${goals.join('；') || '无'}\n待办任务：${tasks.map((t) => t.title).join('；') || '无'}\n作息：${profile.schedule || '7:00 起床 23:00 睡'}\n现在：${nowStr}`,
      { max_tokens: 1400 }
    );
    const list = (j.blocks || []).map((b) => mkBlock(b.part || 'evening', b.start || '20:00', b.title || '专注一件事', b.category || 'task', b.catLabel || '推进任务'));
    return list.length ? list : null;
  }, null);

  if (!blocks) blocks = buildTemplateBlocks(tasks, profile);

  // 只保留现在之后的时段
  blocks = blocks.filter((b) => b.start >= nowStr);
  if (!blocks.length) blocks = [mkBlock('evening', '23:00', '准备休息', 'sleep', '睡眠')];

  const order = { morning: 0, noon: 1, evening: 2 };
  blocks.sort((a, b) => order[a.part] - order[b.part] || a.start.localeCompare(b.start));

  for (const b of blocks) db.timeBlocks.push(b);
  db.plans = [{ id: uid('plan'), date: today(), objective: '围绕目标，轻松高效地推进今天', blocks: blocks.map((b) => b.id), status: 'active', createdAt: now() }];
  persist();
  return blocks;
}

function buildTemplateBlocks(tasks, profile) {
  const wake = extractTime(profile?.schedule || '07:30 起床，23:00 休息', '07:30');
  const blocks = [];
  blocks.push(mkBlock('morning', wake, '起床 · 晨间准备', 'routine', '习惯'));
  const slots = [
    ['morning', '09:00', 'deepwork', '深度工作'],
    ['morning', '11:00', 'task', '推进任务'],
    ['noon', '13:30', 'task', '推进任务'],
    ['noon', '16:00', 'learn', '学习'],
    ['evening', '19:30', 'task', '推进任务'],
  ];
  tasks.slice(0, 5).forEach((t, i) => {
    const [part, start, cat, label] = slots[i] || ['noon', '15:00', 'task', '推进任务'];
    blocks.push(mkBlock(part, start, t.title, cat, label));
  });
  if (!tasks.length) blocks.push(mkBlock('morning', '09:00', '专注完成最重要的一件事', 'deepwork', '深度工作'));
  blocks.push(mkBlock('morning', '10:30', '休息 · 放空', 'rest', '休息'));
  blocks.push(mkBlock('noon', '12:00', '午餐 · 放松', 'rest', '生活'));
  blocks.push(mkBlock('noon', '15:30', '休息 · 补充能量', 'rest', '休息'));
  blocks.push(mkBlock('evening', '18:30', '运动 · 锻炼', 'exercise', '健康'));
  blocks.push(mkBlock('evening', '20:30', '家庭 / 自由时间', 'family', '家庭'));
  blocks.push(mkBlock('evening', '21:30', '晚间复盘 · 放松', 'review', '复盘'));
  blocks.push(mkBlock('evening', '22:30', '睡眠', 'sleep', '睡眠'));
  return blocks;
}

function mkBlock(part, start, title, category, catLabel) {
  return { id: uid('tb'), date: today(), part, start, end: '', title, category, catLabel, energy: category === 'deepwork' ? 'high' : 'medium', reason: '', done: false, source: 'ai', createdAt: now() };
}

// =================================================================
// 3. 碎片解析
// =================================================================
function cleanText(s) {
  return (s || '')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#0?183;/g, '·')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

// 联网搜索：返回 [{title, url, snippet}]（Bing）
export async function searchWeb(query, max = 5) {
  if (!query) return [];
  try {
    const url = `https://www.bing.com/search?q=${encodeURIComponent(query)}&mkt=zh-CN&setlang=zh-hans`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36' },
      signal: AbortSignal.timeout(10000),
    });
    const html = await res.text();
    const results = [];
    const re = /<h2[^>]*><a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a><\/h2>[\s\S]*?<p[^>]*>([\s\S]*?)<\/p>/g;
    let m;
    while ((m = re.exec(html)) && results.length < max) {
      const title = cleanText(m[2]);
      const snippet = cleanText(m[3]).slice(0, 160);
      if (title) results.push({ title, url: m[1], snippet });
    }
    return results;
  } catch {
    return [];
  }
}

// 联网搜索 + AI 综合成简报
export async function searchAndSummarize(query, topic = '') {
  const results = await searchWeb(query, 5);
  if (!results.length) return { query, results: [], summary: '暂时没搜到相关内容。', updatedAt: now() };
  const summary = await tryChat(async () => {
    const list = results.map((r, i) => `${i + 1}. ${r.title}\n${r.snippet}`).join('\n');
    const j = await chatJson(
      '你是信息分析助手。基于搜索结果，给用户一段简洁、有信息量的综述（1-3句），并提炼 2-3 个要点。返回 JSON：{"summary":"综述","points":["要点"]}',
      `主题：${topic || query}\n搜索结果：\n${list}`,
      { max_tokens: 500 }
    );
    return j;
  }, { summary: results.slice(0, 3).map((r) => r.title).join('；'), points: [] });
  return { query, results, ...summary, updatedAt: now() };
}

// 抓取链接内容（标题 + 正文文本）
export async function fetchLinkContent(url) {
  if (!/^https?:\/\//i.test(url)) return null;
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15' },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const html = await res.text();
    const title = (html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] || '').trim();
    let text = html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return { title: title.slice(0, 120), text: text.slice(0, 4000) };
  } catch {
    return null;
  }
}

export async function parseFragment(frag) {
  // 链接类型：先抓取网页正文，再交给 AI 分析
  if (frag.type === 'link' && frag.raw) {
    const fetched = await fetchLinkContent(frag.raw);
    if (fetched?.text) {
      frag.raw = `${fetched.title ? fetched.title + '\n' : ''}${fetched.text}`;
      if (fetched.title) frag.title = fetched.title;
    }
  }
  const fallback = deterministicParse(frag);
  return tryChat(async () => {
    const system = `你是信息整理引擎。分析用户提交的碎片，返回 JSON：
{"summary":"一句话摘要","detail":"详细摘要(2-3句)","points":["核心观点"],"todos":["可执行事项"],"people":["涉及人物"],"tags":["标签"],"worthRemembering":true/false,"knowledge":true/false,"relatedGoal":"关联目标或空"}`;
    const images = frag.images || [];
    let result;
    if (images.length) {
      const imgs = images.map((i) => ({ type: 'base64', data: i.data }));
      const r = await chatVision(system, `类型：${frag.type}；内容/标题：${frag.raw || ''}。请分析这张图片。`, imgs, { json: true });
      result = parseJson(r.content);
    } else {
      result = await chatJson(system, `类型：${frag.type}\n内容：\n${frag.raw || frag.title || ''}`, { max_tokens: 1200 });
    }
    return mergeParse(result, fallback);
  }, fallback);
}

function deterministicParse(frag) {
  const text = (frag.raw || frag.title || '').trim();
  const summary = text.length > 60 ? text.slice(0, 60) + '…' : (text || '未识别内容');
  const tags = guessTags(text);
  const todos = extractTodos(text);
  return {
    summary, detail: text.length > 200 ? text.slice(0, 200) + '…' : text,
    points: [], todos, people: [], tags,
    worthRemembering: text.length > 30,
    knowledge: false, relatedGoal: null,
    processedAt: now(), note: MODEL_NOTE,
  };
}

function mergeParse(result, fb) {
  return {
    summary: result.summary || fb.summary,
    detail: result.detail || fb.detail,
    points: result.points || fb.points,
    todos: result.todos || fb.todos,
    people: result.people || fb.people,
    tags: result.tags || fb.tags,
    worthRemembering: typeof result.worthRemembering === 'boolean' ? result.worthRemembering : fb.worthRemembering,
    knowledge: !!result.knowledge,
    relatedGoal: result.relatedGoal || fb.relatedGoal,
    processedAt: now(), note: MODEL_NOTE,
  };
}

// =================================================================
// 4. 记忆抽取
// =================================================================
export async function extractMemories(text, source = '对话', sourceType = 'chat') {
  const fallback = deterministicMemories(text, source, sourceType);
  return tryChat(async () => {
    const system = `你是长期记忆引擎。从内容中提取值得长期记住的用户信息。只提取：身份/偏好/价值观、目标/愿望、习惯/作息、重要人物/关系、承诺、知识/经验/决策。不要记闲聊和一次性内容。
返回 JSON: {"memories":[{"type":"identity/goal/habit/person/commitment/knowledge/value/preference/state","content":"一句完整的话(主语是用户)","confidence":0.8,"confirmed":false}]}`;
    const j = await chatJson(system, `来源：${source}\n内容：${text}`, { max_tokens: 1000 });
    return (j.memories || []).map((m) => ({ id: uid('mem'), type: m.type || 'state', content: m.content, source, sourceType, confidence: m.confidence || 0.7, confirmed: !!m.confirmed, createdAt: now() }));
  }, fallback);
}

function deterministicMemories(text, source, sourceType) {
  if (!text || text.length < 6) return [];
  const out = [];
  if (/我不喜欢|我习惯|我通常|我每天|我每周|我总是|我的作息/.test(text)) {
    out.push({ id: uid('mem'), type: 'habit', content: text.slice(0, 80), source, sourceType, confidence: 0.5, confirmed: false, createdAt: now() });
  } else if (/我(想|要|希望|计划|打算)/.test(text)) {
    out.push({ id: uid('mem'), type: 'goal', content: text.slice(0, 80), source, sourceType, confidence: 0.5, confirmed: false, createdAt: now() });
  } else {
    out.push({ id: uid('mem'), type: 'state', content: text.slice(0, 80), source, sourceType, confidence: 0.4, confirmed: false, createdAt: now() });
  }
  return out;
}

// =================================================================
// 5. AI 解决（多 Agent 协同）
// =================================================================
export async function analyzeProblem(problem) {
  const fallback = {
    domain: guessDomain(problem), urgency: 'medium', clarifyingQuestions: [],
    agentIds: ['agent_time', 'agent_health', 'agent_psych'].filter((a) => all('agents').some((x) => x.id === a)),
  };
  return tryChat(async () => {
    const agents = all('agents').map((a) => `${a.id}|${a.name}|${a.domain}|${a.desc}`).join('\n');
    const system = `你是 AI 解决调度器。分析用户难题，判断领域、紧急程度、缺失的关键信息，并自动匹配最合适的专家（从列表选 2～5 个 id）。
专家列表：\n${agents}\n返回 JSON: {"domain":"领域","urgency":"low/medium/high","clarifyingQuestions":["缺失关键信息"],"agentIds":["agent_x"]}`;
    const j = await chatJson(system, `用户问题：${problem}`, { max_tokens: 800 });
    return { domain: j.domain || fallback.domain, urgency: j.urgency || fallback.urgency, clarifyingQuestions: j.clarifyingQuestions || [], agentIds: (j.agentIds || fallback.agentIds).filter((id) => all('agents').some((a) => a.id === id)) };
  }, fallback);
}

export async function runAgents(solveCase) {
  const db = getDb();
  const agents = all('agents').filter((a) => solveCase.agentIds.includes(a.id));
  const ctx = userContextText();
  // 联网搜索：用领域 + 关键词（短查询比整句更容易出结果）
  const shortQ = (solveCase.problem || '').replace(/[？?！!，,。．.：:；;有什么我该如何怎么该]/g, '').slice(0, 10);
  const webQuery = solveCase.domain ? `${solveCase.domain} ${shortQ}`.trim() : (shortQ || '最新');
  const web = await searchWeb(webQuery, 3);
  const webText = web.length ? '\n联网信息：\n' + web.map((r) => `- ${r.title}${r.snippet ? '：' + r.snippet : ''}`).join('\n') : '';

  const results = [];
  for (const agent of agents) {
    const r = await tryChat(async () => {
      const system = `你是「${agent.name}」（${agent.desc}）。你要像一个真正懂用户的智囊团成员，基于用户的具体情况（他的目标、习惯、作息、记忆、健康）给出「出点子」式的具体建议，而不是泛泛而谈。请务必引用用户的具体情况（比如他正在减肥、他7点起床、他睡眠不足），给出 3 个贴合他个人的、可以立刻做的点子。返回 JSON: {"analysis":"诊断分析(结合用户具体情况，2-3句，直指问题)","suggestions":["3个具体、贴合用户个人情况的点子"],"priority":"高/中/低"}`;
      const j = await chatJson(system, `用户难题：${solveCase.problem}\n用户上下文：\n${ctx}${webText}`, { max_tokens: 900 });
      return { agentId: agent.id, analysis: j.analysis || '', suggestions: j.suggestions || [], priority: j.priority || '中' };
    }, { agentId: agent.id, analysis: `从「${agent.desc}」角度：结合你的目标与现状，建议先明确优先级，再拆解成可执行的小步骤。`, suggestions: ['明确当前最关键的问题', '拆解成 3 天内可执行的动作', '记录执行结果并复盘'], priority: '中' });

    const record = { id: uid('ar'), solveCaseId: solveCase.id, agentId: agent.id, status: 'done', ...r, createdAt: now() };
    insert('agentResults', record);
    results.push(record);
  }
  // 主 AI 综合
  const synthesis = await synthesizeSolution(solveCase, results, web);
  return { results, synthesis, web };
}

async function synthesizeSolution(solveCase, results, web = []) {
  const fallback = {
    diagnosis: `综合 ${results.length} 位专家的分析，你的问题主要涉及：${results.map((r) => all('agents').find((a) => a.id === r.agentId)?.domain).filter(Boolean).join('、')}。`,
    causes: ['目标不清晰或缺乏优先级', '精力与时间分配不合理'],
    plan: results.flatMap((r) => r.suggestions.slice(0, 1).map((s, i) => ({ title: s, detail: `来自${all('agents').find((a) => a.id === r.agentId)?.name}的建议`, when: `第 ${i + 1} 步` }))),
    effects: ['状态更稳定', '效率提升'],
    risks: ['需要持续执行与复盘'],
  };
  return tryChat(async () => {
    const input = results.map((r) => `${all('agents').find((a) => a.id === r.agentId)?.name}：${r.analysis}（建议：${(r.suggestions || []).join('；')}）`).join('\n');
    const webText = web.length ? '\n联网资料：\n' + web.map((r) => `- ${r.title}${r.snippet ? '：' + r.snippet : ''}`).join('\n') : '';
    const system = `你是主 AI，负责把多位专家的分析整合成统一方案（不把矛盾答案直接丢给用户）。要像懂用户的智囊团，给出直击本质、贴合用户个人情况的结论。返回 JSON: {"diagnosis":"一句话核心结论(不超过30字，结合用户具体情况直指本质)","causes":["关键原因(每条3-8字)","..."],"plan":[{"title":"行动步骤(简短)","detail":"具体怎么做(一句话，含动作)","when":"时间(今天/今晚/本周/第X天)"}],"effects":["预期效果(具体)","..."],"risks":["风险(简短)","..."]}`;
    const j = await chatJson(system, `问题：${solveCase.problem}\n专家分析：\n${input}${webText}`, { max_tokens: 1200 });
    return { diagnosis: j.diagnosis || fallback.diagnosis, causes: j.causes || fallback.causes, plan: j.plan || fallback.plan, effects: j.effects || fallback.effects, risks: j.risks || fallback.risks };
  }, fallback);
}

// 构建用户上下文（AI 大脑）：目标 + 记忆 + 碎片 + 健康 + 人物
export function buildUserContext() {
  const db = getDb();
  const goals = all('goals').filter((g) => g.status === 'active').map((g) => `${g.title}${g.nextAction ? '（下一步：' + g.nextAction + '）' : ''}`);
  const memories = all('memories').map((m) => m.content).slice(-20);
  const fragments = all('fragments').slice(-10).map((f) => `[${f.type}]${f.summary}`);
  const persons = all('persons').map((p) => `${p.name}（${p.relation}）`);
  const health = all('healthRecords').slice(-5).map((h) => `${h.metric}:${h.value}`);
  const name = db.profile?.nickname || db.profile?.name || '用户';
  const style = db.profile?.communicationStyle || '温暖';
  return { name, style, goals, memories, fragments, persons, health };
}

export function userContextText() {
  const c = buildUserContext();
  return [
    `用户称呼：${c.name}；沟通风格：${c.style}`,
    `目标：${c.goals.join('；') || '无'}`,
    `记忆：${c.memories.join('；') || '无'}`,
    `最近信息：${c.fragments.join('；') || '无'}`,
    `重要人物：${c.persons.join('；') || '无'}`,
    `健康：${c.health.join('；') || '无'}`,
  ].join('\n');
}

// =================================================================
// 6. 主动提醒候选
// =================================================================
export async function generateReminderCandidates() {
  const db = getDb();
  const out = [];
  // 承诺临近
  for (const c of all('commitments').filter((x) => x.status === 'pending')) {
    out.push({ id: uid('rem_cand'), title: `兑现承诺：${c.content}`, reason: `你答应过：${c.content}`, source: '承诺', action: '确认并安排时间', dueAt: c.due || now() });
  }
  // 目标久未推进
  for (const g of all('goals').filter((x) => x.status === 'active')) {
    const recent = all('tasks').filter((t) => t.goalId === g.id && t.status === 'done');
    if (!recent.length) {
      out.push({ id: uid('rem_cand'), title: `推进目标「${g.title}」`, reason: `这个目标已经有一段时间没有推进了`, source: '目标', action: g.nextAction || '拆分下一步', dueAt: now() });
    }
  }
  // 健康趋势
  const sleep = all('healthRecords').filter((h) => h.metric === 'sleep' && h.value < 7).slice(-3);
  if (sleep.length >= 2) {
    out.push({ id: uid('rem_cand'), title: '注意睡眠与休息', reason: `最近${sleep.length}天睡眠不足 7 小时`, source: '健康', action: '今晚提前休息，减少高强度安排', dueAt: now() });
  }
  return out.slice(0, 5);
}

// =================================================================
// 7. 报告 / 复盘
// =================================================================
export async function generateReview(period = 'daily') {
  const db = getDb();
  const done = all('tasks').filter((t) => t.status === 'done').length;
  const total = all('tasks').length;
  const fragments = all('fragments').length;
  const memories = all('memories').length;
  const goals = all('goals').filter((g) => g.status === 'active');
  const journals = all('journals').length;
  const healthRecords = all('healthRecords').length;
  const knowledgeItems = all('knowledgeItems').length;
  const solveCases = all('solveCases').length;
  const moodLast = all('moodRecords').slice(-1)[0]?.value || '—';

  const stats = {
    period, tasksDone: done, tasksTotal: total, completionRate: total ? Math.round((done / total) * 100) : 0,
    fragments, memories, activeGoals: goals.length, journals, healthRecords, knowledgeItems, solveCases, mood: moodLast,
  };

  const fallback = {
    summary: `本期完成 ${done} 项任务（共 ${total} 项），整理了 ${fragments} 条碎片，沉淀 ${memories} 条记忆。`,
    highlights: ['持续推进重要目标', '保持记录与整理'],
    issues: total > done ? ['部分任务尚未完成，可以缩小粒度'] : [],
    nextActions: ['聚焦最重要的 1 件事', '预留休息时间'],
    state: '稳定',
  };

  const review = await tryChat(async () => {
    const tasksList = all('tasks').slice(0, 20).map((t) => `${t.title} [${t.status}]`).join('\n');
    const system = `你是复盘助手。基于数据生成${period === 'daily' ? '每日' : period === 'weekly' ? '每周' : period === 'monthly' ? '每月' : '每年'}复盘。返回 JSON: {"summary":"总结","highlights":["亮点"],"issues":["问题"],"nextActions":["下期行动"],"state":"整体状态"}`;
    const j = await chatJson(system, `任务：\n${tasksList}\n碎片数：${fragments}；记忆数：${memories}`, { max_tokens: 800 });
    return { summary: j.summary || fallback.summary, highlights: j.highlights || fallback.highlights, issues: j.issues || fallback.issues, nextActions: j.nextActions || fallback.nextActions, state: j.state || fallback.state };
  }, fallback);

  const record = { id: uid('review'), period, date: today(), stats, ...review, createdAt: now() };
  insert('reviews', record);
  return record;
}

// =================================================================
// 8. 问过去的自己（搜索 + 生成式回答）
// =================================================================
export async function askPastSelf(query) {
  const hits = searchAll(query);
  const sources = hits.slice(0, 10).map((h) => ({ type: h.coll, id: h.id, title: h.title || h.content, snippet: h.snippet }));
  const answer = await tryChat(async () => {
    const ctx = sources.map((s) => `[${s.type}] ${s.title}`).join('\n');
    const system = `你是用户自己的记忆助手。根据检索到的用户真实数据回答，并引用来源。若数据不足则诚实说明。用中文回答，简洁。`;
    const r = await chat([{ role: 'system', content: system }, { role: 'user', content: `问题：${query}\n相关数据：\n${ctx || '（无）'}` }], { max_tokens: 600 });
    return r.content;
  }, `根据你现有的记录，找到 ${sources.length} 条相关内容。${sources.length ? `例如：${sources[0].title}` : '暂时没有直接相关的记录。'}`);
  return { answer, sources };
}

// 本地跨域搜索
export function searchAll(query) {
  const q = (query || '').toLowerCase();
  if (!q) return [];
  const db = getDb();
  const hits = [];
  const scan = (coll, titleKey = 'title', contentKeys = ['content', 'summary', 'detail', 'raw', 'bio', 'notes']) => {
    for (const item of all(coll)) {
      const title = item[titleKey] || '';
      const content = contentKeys.map((k) => item[k] || '').join(' ');
      if ((title + ' ' + content).toLowerCase().includes(q)) {
        hits.push({ coll, id: item.id, title: title || content.slice(0, 50), content, snippet: content.slice(0, 120) });
      }
    }
  };
  scan('memories', 'content', ['content']);
  scan('goals', 'title', ['title', 'motivation']);
  scan('tasks', 'title', ['title']);
  scan('fragments', 'title', ['title', 'summary', 'detail', 'raw']);
  scan('persons', 'name', ['name', 'notes']);
  scan('commitments', 'content', ['content']);
  scan('knowledgeItems', 'title', ['title', 'summary']);
  scan('reviews', 'summary', ['summary']);
  scan('events', 'title', ['title', 'content']);
  return hits;
}

// =================================================================
// 8.5 AI 眼中的你
// =================================================================
export function findTodayBlocks() { return findWhere('timeBlocks', { date: today() }); }

export function memoryEyes() {
  const db = getDb();
  const name = db.profile.nickname || db.profile.name || '你';
  const values = db.profile.values?.length ? db.profile.values : db.memories.filter((m) => m.type === 'value').map((m) => m.content);
  const goals = all('goals').filter((g) => g.status === 'active').map((g) => g.title);
  const persons = all('persons').map((p) => p.name);
  const style = db.profile.communicationStyle || '温暖';
  const schedule = db.profile.schedule || '';
  const recentState = db.memories.filter((m) => m.type === 'state').slice(-2).map((m) => m.content);
  const habits = db.memories.filter((m) => m.type === 'habit').slice(-3).map((m) => m.content);
  const pressures = db.profile.pressures || [];
  const knownCount = db.memories.length + all('persons').length + goals.length;
  const missing = [];
  if (!values.length) missing.push('你的核心价值观');
  if (!persons.length) missing.push('对你最重要的人');
  if (!habits.length) missing.push('你的日常作息与习惯');
  if (!goals.length) missing.push('你当前最想达成的目标');
  return {
    name, summary: `我眼中的${name}：${goals.length ? `正在为「${goals[0]}」等 ${goals.length} 个目标努力` : '正在探索自己的方向'}，${pressures.length ? `目前有一些压力需要被温柔对待` : '整体状态平稳'}，沟通上偏好${style}的方式。`,
    values, goals, persons, style, schedule, recentState, habits, pressures, knownCount, missing,
  };
}

export async function generateLearningPlan() {
  const db = getDb();
  const goals = all('goals').filter((g) => g.status === 'active').map((g) => g.title);
  const knowledge = all('knowledgeItems');
  const fallback = {
    id: uid('lp'), title: '本周学习计划', objective: '围绕目标补齐关键能力', items: [],
    createdAt: now(),
  };
  const plan = await tryChat(async () => {
    const system = `你是学习顾问。根据用户目标和已有知识，生成本周学习计划（3～5 个学习主题）。返回 JSON: {"title":"计划名","objective":"目标","items":[{"topic":"主题","reason":"为什么学","duration":"时长","actions":["行动"]}]}`;
    const j = await chatJson(system, `目标：${goals.join('；') || '个人成长'}\n已收集知识：${knowledge.map((k) => k.title).join('；') || '无'}`, { max_tokens: 1000 });
    return { id: uid('lp'), title: j.title || fallback.title, objective: j.objective || fallback.objective, items: j.items || [], createdAt: now() };
  }, fallback);
  insert('learningPlans', plan);
  return plan;
}

// =================================================================
// 9. Today 简报
// =================================================================
export function todayBrief() {
  const db = getDb();
  const hour = new Date().getHours();
  const name = db.profile.nickname || db.profile.name || '';
  const greeting = hour < 5 ? '夜深了' : hour < 12 ? '早上好' : hour < 18 ? '下午好' : '晚上好';
  const tasks = all('tasks').filter((t) => t.status !== 'done').slice(0, 3);
  const doneCount = all('tasks').filter((t) => t.status === 'done').length;
  const total = all('tasks').length;
  const fragmentsToday = all('fragments').filter((f) => f.createdAt >= today()).length;
  const reminders = all('reminders').filter((r) => r.status === 'pending').slice(0, 3);
  const theme = pickTheme();
  const SCHEDULE_SLOTS = ['09:00', '10:30', '14:00', '15:30', '19:00'];
  return {
    greeting, name, date: today(), theme,
    priorities: tasks.map((t, i) => ({ id: t.id, title: t.title, time: SCHEDULE_SLOTS[i] || '—', duration: t.estimate ? `${t.estimate} 分钟` : '', category: t.energy || 'focus' })),
    progress: { done: doneCount, total },
    aiProcessed: { fragments: fragmentsToday, tasksGenerated: total, reminders: all('reminders').length, analyses: all('solveCases').length },
    energy: energySummary(),
    reminders: reminders.map((r) => ({ id: r.id, title: r.title, reason: r.reason, source: r.source, action: r.action })),
    health: healthSummary(),
  };
}

function pickTheme() {
  const themes = [
    { text: '愿你专注热爱，轻松高效，享受生活的每一刻', emoji: '☀️' },
    { text: '别赶路，去感受路。今天也为重要的事留一点空间', emoji: '🌿' },
    { text: '你已经做得很好，剩下的交给今天', emoji: '✨' },
    { text: '把最重要的一件事做好，今天就很值得', emoji: '🎯' },
  ];
  const d = new Date().getDate();
  return themes[d % themes.length];
}

function energySummary() {
  const hour = new Date().getHours();
  if (hour < 11) return { level: '精力充沛', tip: '高效时段 10:00 - 12:00，适合深度工作' };
  if (hour < 15) return { level: '平稳运行', tip: '午后适合沟通与推进，预留 20 分钟休息' };
  if (hour < 19) return { level: '能量回落', tip: '低能量时段，安排轻松事务或运动' };
  return { level: '放松恢复', tip: '晚上适合家庭、学习与放松，早睡保持状态' };
}

function healthSummary() {
  const sleep = all('healthRecords').filter((h) => h.metric === 'sleep').slice(-1)[0];
  const steps = all('healthRecords').filter((h) => h.metric === 'steps').slice(-1)[0];
  const mood = all('moodRecords').slice(-1)[0];
  return {
    sleep: sleep ? `${sleep.value} 小时` : '—',
    steps: steps ? `${steps.value}` : '—',
    mood: mood ? mood.value : '—',
  };
}

// =================================================================
// 工具函数
// =================================================================
function splitList(v) {
  if (!v) return [];
  if (Array.isArray(v)) return v.map((x) => String(x).trim()).filter(Boolean);
  return String(v).split(/[,，、;；\n]/).map((x) => x.trim()).filter(Boolean);
}

function guessDomain(text) {
  const t = text || '';
  if (/减|瘦|运动|睡|健康|饮食|体重|锻炼/.test(t)) return '健康';
  if (/英语|学|课程|读书|考试|技能/.test(t)) return '学习';
  if (/工作|项目|产品|创业|上线|汇报|职业|面试/.test(t)) return '事业';
  if (/钱|存|财务|预算|消费|储蓄|投资/.test(t)) return '财务';
  if (/家人|父母|妈妈|爸爸|老婆|孩子|伴侣|朋友|关系/.test(t)) return '关系';
  if (/时间|效率|拖延|计划|安排/.test(t)) return '时间';
  return '生活';
}

function guessTags(text) {
  const map = [['产品', /产品|需求|用户|上线/], ['AI', /AI|人工智能|大模型|GPT/], ['健康', /健康|运动|睡眠|饮食/], ['学习', /学习|课程|读书/], ['工作', /工作|项目|会议|汇报/], ['家庭', /家庭|家人|父母|孩子/], ['财务', /钱|财务|预算|消费/], ['效率', /效率|时间|拖延/]];
  const tags = map.filter(([, re]) => re.test(text)).map(([tag]) => tag);
  return tags.length ? tags.slice(0, 4) : ['生活'];
}

function extractTodos(text) {
  const todos = [];
  const m = text.match(/(?:要|需要|记得|别忘了|去|安排)([^。！？\n]{2,30})/g);
  if (m) for (const x of m.slice(0, 3)) todos.push(x);
  return todos;
}

function extractTime(schedule, def) {
  const m = (schedule || '').match(/(\d{1,2}):(\d{2})/);
  return m ? `${m[1]}:${m[2]}` : def;
}

export function addMemory(type, content, source, sourceType = 'system', extra = {}) {
  const mem = { id: uid('mem'), type, content, source, sourceType, confidence: 0.9, confirmed: false, createdAt: now(), ...extra };
  insert('memories', mem);
  return mem;
}

function upsertPreference(type, value, source) {
  const db = getDb();
  const existing = db.preferences.find((p) => p.type === type);
  if (existing) { existing.value = value; existing.source = source; existing.confidence = 1; }
  else db.preferences.push({ id: uid('pref'), type, value, confidence: 1, source, confirmed: false });
  persist();
}

// 主动建议：根据用户目标/记忆/碎片/健康，生成今天的主动建议
export async function proactiveBrief() {
  const c = buildUserContext();
  const fragTags = {};
  all('fragments').filter((f) => f.createdAt >= today()).forEach((f) => (f.tags || []).forEach((t) => { fragTags[t] = (fragTags[t] || 0) + 1; }));
  const topTag = Object.keys(fragTags)[0];
  const firstGoal = c.goals[0] ? c.goals[0].split('（')[0] : '';

  const fallback = {
    items: [
      { icon: 'target', title: firstGoal ? `推进「${firstGoal}」` : '定下今天最重要的一个目标', desc: firstGoal ? '这是你正在努力的目标，今天推进一小步' : '有目标，AI 才能帮你监督和提醒' },
      { icon: 'inbox', title: topTag ? `你最近在看「${topTag}」相关内容` : '把看过的信息丢给随手记', desc: 'AI 帮你自动整理、分类、提炼要点' },
      { icon: 'report', title: '查看你的成长报告', desc: '按天/周/月看到自己的变化' },
    ],
    summary: '',
  };

  const brief = await tryChat(async () => {
    const j = await chatJson(
      '你是用户的 AI 超级秘书。根据用户的真实情况，给用户 3 条今天最值得的主动建议（可执行、有温度、不制造焦虑）。返回 JSON：{"summary":"一句话总览","items":[{"icon":"target/inbox/report/health","title":"建议标题","desc":"为什么/怎么做"}]}',
      userContextText(),
      { max_tokens: 700 }
    );
    return { summary: j.summary || '', items: (j.items || []).slice(0, 3) };
  }, fallback);

  return brief;
}

// 主动搜集：根据用户兴趣（目标领域 + 碎片标签 + 帮助范围）联网搜新闻/信息
export async function proactiveExplore() {
  const db = getDb();
  // 优先用用户设置的关注分类
  const userCats = db.settings?.explore?.categories || [];
  let topics;
  if (userCats.length) {
    topics = userCats.slice(0, 4);
  } else {
    const domains = all('goals').filter((g) => g.status === 'active').map((g) => g.domain).filter(Boolean);
    const tagCount = {};
    all('fragments').forEach((f) => (f.tags || []).forEach((t) => { tagCount[t] = (tagCount[t] || 0) + 1; }));
    const topTags = Object.entries(tagCount).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([t]) => t);
    topics = [...new Set([...domains, ...topTags].filter(Boolean))].slice(0, 3);
    if (!topics.length) topics.push('科技', '财经');
  }

  const briefings = [];
  for (const t of topics) {
    const r = await searchAndSummarize(t + ' 最新资讯', t);
    briefings.push({ topic: t, ...r });
  }
  return { topics, briefings };
}

// 互动提问：主动问用户一个问题（首页不定时弹出）
export async function interactQuestion() {
  return tryChat(async () => {
    const j = await chatJson(
      '你是用户的 AI 秘书。请基于用户的具体情况（目标、习惯、作息、记忆、最近心情），生成一句今天想主动和用户说的话。要求真实、有意义、自然口语化，可以从下面选一种：(1)了解用户的一个习惯或爱好（如"你平时一般几点到公司？"）；(2)结合目标提醒/告诉用户今天该做什么（如"你减肥目标这几天没推进，今天要不要先做个10分钟运动？"）；(3)和用户商量一件事（如"你昨天说想学英语，要不要我帮你排个每天15分钟的计划？"）。务必引用用户的具体情况。返回 JSON:{"question":"这句话"}',
      userContextText(),
      { max_tokens: 300 }
    );
    return { question: j.question || '今天有什么我可以帮你的吗？' };
  }, { question: '今天有什么我可以帮你的吗？' });
}

// AI 情绪日记：用户写感受，AI 温暖倾听 + 总结 + 引导反思
export async function emotionJournal(text, mood) {
  const fallback = {
    reply: '谢谢你愿意和我分享这些。你的感受很重要，我会一直在这里陪你。',
    summary: (text || '').slice(0, 60),
    themes: [],
    reflection: '此刻最让你困扰的，是哪一件小事？',
  };
  return tryChat(async () => {
    const j = await chatJson(
      '你是一个温暖的心理陪伴者（不是医疗诊断，不贴标签）。用户正在写情绪日记。请：1) 用温暖、共情、不评判的语气回应（2-3句，先接纳感受，再给一点支持）；2) 用一句话总结用户表达的核心；3) 提炼 1-3 个情绪主题标签（如"压力""疲惫""开心""焦虑""迷茫"）；4) 给一个温和的引导反思问题。返回 JSON：{"reply":"共情回应","summary":"总结","themes":["主题标签"],"reflection":"反思问题"}',
      `心情：${mood || '未指定'}\n用户写下：${text}`,
      { max_tokens: 600 }
    );
    return { reply: j.reply || fallback.reply, summary: j.summary || '', themes: j.themes || [], reflection: j.reflection || '' };
  }, fallback);
}

// 情绪趋势
export function emotionTrend() {
  const journals = all('journals');
  const moods = all('moodRecords');
  const themes = {};
  journals.forEach((j) => (j.themes || []).forEach((t) => { themes[t] = (themes[t] || 0) + 1; }));
  return {
    count: journals.length,
    themes: Object.entries(themes).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([theme, count]) => ({ theme, count })),
    recent: journals.slice(-6).map((j) => ({ mood: j.mood, text: j.text, reply: j.reply, themes: j.themes, createdAt: j.createdAt })),
    moods: moods.slice(-7).map((m) => m.value),
  };
}

// 今日信息汇总：分类标签 + 价值 + 学习建议
export async function dailyDigest() {
  const db = getDb();
  const frags = all('fragments').filter((f) => f.createdAt >= today());
  const tagCount = {};
  frags.forEach((f) => (f.tags || []).forEach((t) => { tagCount[t] = (tagCount[t] || 0) + 1; }));
  const tags = Object.entries(tagCount).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([tag, count]) => ({ tag, count }));

  const summary = await tryChat(async () => {
    const list = frags.map((f) => `- ${f.summary}`).join('\n');
    const j = await chatJson(
      '你是信息价值分析师。总结用户今天阅读的信息，返回 JSON：{"value":"这些信息对用户的价值(1句)","learn":"可以学到什么(1句)","suggestion":"给用户的建议(1句)"}',
      `今天阅读了 ${frags.length} 条：\n${list || '（暂无）'}`,
      { max_tokens: 400 }
    );
    return j;
  }, { value: '', learn: '', suggestion: '' });

  return {
    count: frags.length,
    tags,
    list: frags.map((f) => ({ id: f.id, type: f.type, title: f.title, summary: f.summary, tags: f.tags, createdAt: f.createdAt })),
    ...summary,
  };
}

// 生成式对话（全局 AI 对话）
export async function generateChatReply(history, context) {
  const fallback = '我收到啦～ 你可以继续告诉我更多，或者让我帮你「安排」「提醒」「总结」「解决」某件事。';
  return tryChat(async () => {
    const ctx = userContextText();
    const sys = `你是 AI Life OS，一个了解用户、记住用户、主动帮助用户的个人 AI 生活系统。以下是关于用户的真实情况（你的 AI 大脑记忆）：\n${ctx}\n\n请基于以上信息与用户对话：语气自然温暖，不过度奉承，不制造焦虑，不机械重复。可以帮用户安排、提醒、总结、解决、记忆。简洁地回复。`;
    const msgs = history.map((m) => ({ role: m.role, content: m.content }));
    const r = await chat([{ role: 'system', content: sys }, ...msgs], { max_tokens: 800 });
    return r.content;
  }, fallback);
}
