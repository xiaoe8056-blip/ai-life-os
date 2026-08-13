import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Target, FileText, Sparkles, BarChart3, ChevronRight, Clock, Inbox, Heart, Moon } from 'lucide-react';
import { Card, SectionTitle, AiOrb, AuroraHero, Pill } from '../components/ui';
import { api } from '../lib/api';
import type { TodayBrief } from '../lib/types';
import { weekLabel, cn } from '../lib/utils';

const PILLARS = [
  { icon: Target, title: '定目标', sub: 'AI 监督 · 提醒 · 排计划', to: '/goals', color: '#0d9488' },
  { icon: Inbox, title: 'AI秘书', sub: '信息整理 · 提炼要点', to: '/inbox', color: '#3b82f6' },
  { icon: Sparkles, title: '解决', sub: '难题交给专家智囊团', to: '/solve', color: '#f59e0b' },
  { icon: Heart, title: '情绪日记', sub: 'AI 温柔倾听你', to: '/journal', color: '#f43f5e' },
];

const proIcons: Record<string, any> = { target: Target, inbox: Inbox, report: BarChart3, health: Heart };

export default function Today() {
  const navigate = useNavigate();
  const [data, setData] = useState<TodayBrief | null>(null);
  const [proactive, setProactive] = useState<any>(null);
  const [digest, setDigest] = useState<any>(null);
  const [explore, setExplore] = useState<any>(null);
  const [exploring, setExploring] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [goals, setGoals] = useState<any[]>([]);
  const [interact, setInteract] = useState<any>(null);
  const [showInteract, setShowInteract] = useState(false);

  useEffect(() => {
    api.get<TodayBrief>('/today').then(setData).catch(() => {});
    api.get('/proactive').then(setProactive).catch(() => {});
    api.get('/inbox/digest').then(setDigest).catch(() => {});
    api.get<any[]>('/goals').then((g) => setGoals(g.filter((x) => x.status === 'active'))).catch(() => {});
    // 自动推送 AI 主动搜集的新闻/信息
    api.get('/explore/proactive').then((r) => { setExplore(r); setExploring(false); }).catch(() => setExploring(false));
    // 不定时弹出互动提问
    const t = setTimeout(() => {
      api.get('/interact').then((r) => { setInteract(r); setShowInteract(true); }).catch(() => {});
    }, 5000);
    return () => clearTimeout(t);
  }, []);

  async function doExplore() {
    setExploring(true);
    const r = await api.get('/explore/proactive');
    setExplore(r);
    setExploring(false);
  }

  if (!data) return <div className="max-w-2xl mx-auto px-5 py-10 flex justify-center"><div className="w-8 h-8 rounded-full border-[3px] border-lavender border-t-brand animate-spin" /></div>;

  const done = data.progress.done;
  const total = data.progress.total;
  const pct = total ? Math.round((done / total) * 100) : 0;

  return (
    <div className="max-w-2xl mx-auto px-5 pb-28 pt-6">
      {/* 头部 */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-[13px] text-muted">{weekLabel()}</p>
          <h1 className="text-[28px] font-extrabold text-ink mt-1 tracking-tight">{data.greeting}，{data.name || '朋友'}</h1>
        </div>
        <button onClick={() => navigate('/chat')} className="flex flex-col items-center gap-1">
          <AiOrb size={50} />
          <span className="text-[10px] text-muted">AI 秘书</span>
        </button>
      </div>

      {/* 今日主题 */}
      <AuroraHero title="今天，把重要的事做好" subtitle="目标、信息、健康，我替你统筹" />

      {/* 4 大核心能力 */}
      <div className="grid grid-cols-2 gap-2.5 mt-4">
        {PILLARS.map((p) => (
          <button key={p.title} onClick={() => navigate(p.to)} className="text-left">
            <Card className="hover:shadow-float transition-shadow h-full py-3.5">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: `${p.color}18`, color: p.color }}><p.icon size={18} /></span>
                <span className="text-[14px] font-semibold text-ink">{p.title}</span>
              </div>
              <p className="text-[11px] text-muted mt-1.5 leading-4">{p.sub}</p>
            </Card>
          </button>
        ))}
      </div>

      {/* 今日要事（目标监督 + 计划） */}
      <Card className="mt-3">
        <SectionTitle title="今日要事" action="新建目标" onAction={() => navigate('/goals/new')} />
        {goals.length > 0 && (
          <div className="space-y-2 mb-3 pb-3 border-b border-line">
            {goals.slice(0, 3).map((g) => (
              <button key={g.id} onClick={() => navigate(`/goals/${g.id}`)} className="w-full flex items-center gap-2.5 text-left">
                <span className="w-1.5 h-1.5 rounded-full bg-brand shrink-0" />
                <span className="text-[13px] font-semibold flex-1 truncate">{g.title}</span>
                <span className="text-[11px] text-muted shrink-0">{g.progress || 0}%</span>
              </button>
            ))}
          </div>
        )}
        {data.priorities.length === 0 ? (
          <p className="text-[14px] text-muted py-2 text-center">还没有安排，去「新建目标」让 AI 帮你排计划。</p>
        ) : (
          <div className="space-y-0.5">
            {data.priorities.map((t) => (
              <div key={t.id} className="flex items-center gap-3 py-2 border-b border-line last:border-0">
                <span className="w-11 text-[13px] font-bold text-ink/70 shrink-0 tabular-nums">{t.time}</span>
                <span className="w-2 h-2 rounded-full bg-brand shrink-0" />
                <span className="text-[14px] font-semibold flex-1 truncate">{t.title}</span>
                <span className="text-[12px] text-muted shrink-0">{t.duration}</span>
              </div>
            ))}
          </div>
        )}
        <div className="flex items-center gap-3 mt-3 pt-3 border-t border-line">
          <div className="relative w-11 h-11 shrink-0">
            <svg viewBox="0 0 44 44" className="w-11 h-11 -rotate-90">
              <circle cx="22" cy="22" r="19" fill="none" stroke="#e7ecea" strokeWidth="4" />
              <circle cx="22" cy="22" r="19" fill="none" stroke="#0d9488" strokeWidth="4" strokeLinecap="round" strokeDasharray={`${pct * 1.194} 119.4`} />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-[11px] font-bold">{pct}%</span>
          </div>
          <div className="text-[13px] text-muted leading-5">已完成 <span className="text-ink font-bold">{done}/{total}</span> 项，<br />保持轻松的节奏。</div>
        </div>
      </Card>

      {/* AI 主动建议 */}
      {proactive && (proactive.items?.length > 0 || proactive.summary) && (
        <Card className="mt-3 border-brand/15 bg-gradient-to-br from-lavender/50 to-white">
          <SectionTitle title="AI 主动为你操心" action="对话" onAction={() => navigate('/chat')} />
          {proactive.summary && <p className="text-[13px] text-muted leading-6 mb-2.5">{proactive.summary}</p>}
          <div className="space-y-2.5">
            {(proactive.items || []).map((it: any, i: number) => {
              const Icon = proIcons[it.icon] || Sparkles;
              return (
                <div key={i} className="flex items-start gap-3">
                  <span className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 bg-brand/10 text-brand"><Icon size={16} /></span>
                  <div className="flex-1">
                    <p className="text-[14px] font-bold text-ink">{it.title}</p>
                    <p className="text-[12px] text-muted mt-0.5">{it.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* 主动搜集（紧凑列表，点击展开） */}
      <Card className="mt-3">
        <SectionTitle title="AI 主动搜集" action="刷新" onAction={doExplore} />
        {exploring ? (
          <div className="flex items-center gap-3 py-3">
            <div className="w-5 h-5 rounded-full border-[2.5px] border-lavender border-t-brand animate-spin" />
            <p className="text-[13px] text-muted">正在联网搜集…</p>
          </div>
        ) : explore?.briefings?.length ? (
          <div className="space-y-1">
            {explore.briefings.flatMap((b: any) => (b.results || []).slice(0, 3).map((r: any) => ({ ...r, topic: b.topic }))).map((r: any, i: number) => {
              const key = `${r.topic}-${i}`;
              const isOpen = expanded === key;
              return (
                <div key={key} className="border-b border-line last:border-0">
                  <button onClick={() => setExpanded(isOpen ? null : key)} className="w-full flex items-center gap-2 py-2.5 text-left">
                    <span className="text-[12px] text-brand font-bold shrink-0">{r.topic}</span>
                    <span className="text-[13px] text-ink flex-1 truncate">{r.title}</span>
                    <ChevronRight size={15} className={cn('text-muted shrink-0 transition-transform', isOpen && 'rotate-90')} />
                  </button>
                  {isOpen && r.snippet && (
                    <a href={r.url} target="_blank" rel="noreferrer" className="block text-[12px] text-muted leading-5 pb-3 px-6">{r.snippet}</a>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-[13px] text-muted leading-6 py-2">暂时没搜到相关内容，点「刷新」重试。</p>
        )}
      </Card>

      {/* 今日信息 */}
      {digest && digest.count > 0 && (
        <Card className="mt-3">
          <SectionTitle title="今日已整理" action="AI秘书" onAction={() => navigate('/inbox')} />
          <p className="text-[15px] font-bold"><span className="text-brand">{digest.count}</span> 条信息</p>
          {digest.tags?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {digest.tags.map((t: any) => <Pill key={t.tag} label={`#${t.tag}`} />)}
            </div>
          )}
          {digest.suggestion && <p className="text-[13px] text-muted leading-6 mt-2.5">{digest.suggestion}</p>}
        </Card>
      )}

      {/* 健康 */}
      <Card className="mt-3">
        <SectionTitle title="健康状态" action="详情" onAction={() => navigate('/health')} />
        <div className="flex items-center justify-around text-center">
          <div><p className="text-[20px] font-bold text-[#14b8a6]">{data.health.sleep}</p><p className="text-[11px] text-muted mt-0.5">睡眠(h)</p></div>
          <div className="w-px h-8 bg-line" />
          <div><p className="text-[20px] font-bold text-[#3b82f6]">{data.health.steps}</p><p className="text-[11px] text-muted mt-0.5">步数</p></div>
          <div className="w-px h-8 bg-line" />
          <div><p className="text-[20px] font-bold text-[#f43f5e]">{data.health.mood}</p><p className="text-[11px] text-muted mt-0.5">心情</p></div>
        </div>
      </Card>

      {/* 互动提问弹窗 */}
      {showInteract && interact?.question && (
        <div className="fixed inset-x-4 bottom-24 z-40 animate-fade-in-up">
          <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-brand/20 shadow-float p-4 flex items-start gap-3">
            <AiOrb size={40} className="shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-[12px] text-muted">AI 想问你</p>
              <p className="text-[14px] font-bold text-ink mt-0.5 leading-6">{interact.question}</p>
              <div className="flex gap-2 mt-3">
                <button onClick={() => navigate('/chat')} className="flex-1 h-9 rounded-full btn-gradient text-white text-[13px] font-bold">回答</button>
                <button onClick={() => setShowInteract(false)} className="px-4 h-9 rounded-full bg-[#f4f4f7] text-[13px] text-muted font-semibold">跳过</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
