import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Search as SearchIcon, Sparkles } from 'lucide-react';
import { Card, SectionTitle, Pill, AiOrb } from '../components/ui';
import { api } from '../lib/api';

const collLabels: Record<string, string> = { memories: '记忆', goals: '目标', tasks: '任务', fragments: '碎片', persons: '人物', commitments: '承诺', knowledgeItems: '知识', reviews: '报告', events: '事件' };
const examples = ['我去年什么时候说过想创业？', '我最近为什么总是累？', '我给小雨做过哪些承诺？', '我收藏过哪些关于 AI 产品的内容？', '我最常在哪个时间段完成重要工作？'];

export default function Search() {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [hits, setHits] = useState<any[]>([]);
  const [answer, setAnswer] = useState<string>('');
  const [sources, setSources] = useState<any[]>([]);
  const [thinking, setThinking] = useState(false);

  useEffect(() => { if (q.trim()) doSearch(q); }, [q]);

  async function doSearch(query: string) {
    const h = await api.get<any[]>(`/search?q=${encodeURIComponent(query)}`);
    setHits(h);
  }

  async function ask(query: string) {
    setQ(query);
    setThinking(true);
    const r = await api.post<any>('/ask', { query });
    setAnswer(r.answer);
    setSources(r.sources || []);
    setThinking(false);
  }

  return (
    <div className="max-w-2xl mx-auto px-5 pb-28 pt-5">
      <div className="flex items-center gap-3 mb-4">
        <button onClick={() => navigate(-1)} className="text-muted"><ArrowLeft size={22} /></button>
        <h1 className="text-[24px] font-black">搜索 & 问过去的自己</h1>
      </div>

      <div className="flex items-center gap-2 bg-card border border-line rounded-full px-4 py-3 shadow-card">
        <SearchIcon size={18} className="text-muted" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="搜索你的记忆、目标、人物、碎片…" className="flex-1 bg-transparent outline-none text-[15px]" />
      </div>

      {thinking && (
        <Card className="mt-4 flex items-center gap-3 border-brand/20 bg-lavender/40">
          <AiOrb size={34} className="animate-pulse-soft" />
          <p className="text-[13px] text-muted">AI 正在检索你的记忆…</p>
        </Card>
      )}

      {answer && (
        <Card className="mt-4 border-brand/15 bg-gradient-to-br from-lavender/50 to-white">
          <p className="text-[13px] font-bold text-brand flex items-center gap-1.5"><Sparkles size={14} />AI 的回答</p>
          <p className="text-[14px] leading-7 mt-2 whitespace-pre-line">{answer}</p>
          {sources.length > 0 && (
            <div className="mt-3 pt-3 border-t border-line/60">
              <p className="text-[12px] text-muted mb-1.5">来源：</p>
              {sources.slice(0, 5).map((s, i) => (
                <p key={i} className="text-[12px] text-muted leading-5">· [{collLabels[s.type] || s.type}] {s.title}</p>
              ))}
            </div>
          )}
        </Card>
      )}

      {hits.length > 0 && (
        <div className="mt-4">
          <SectionTitle title={`找到 ${hits.length} 条相关记录`} />
          <div className="space-y-2.5">
            {hits.slice(0, 15).map((h, i) => (
              <Card key={i}>
                <div className="flex items-center gap-2">
                  <Pill label={collLabels[h.coll] || h.coll} />
                  <span className="text-[11px] text-muted">{h.snippet}</span>
                </div>
                <p className="text-[14px] font-semibold mt-2 leading-6">{h.title}</p>
              </Card>
            ))}
          </div>
        </div>
      )}

      {!answer && !thinking && q.trim() && hits.length === 0 && (
        <Card className="mt-4 text-center py-10 text-muted text-[14px]">没有找到相关内容。</Card>
      )}

      {!q.trim() && !answer && (
        <div className="mt-6">
          <p className="text-[13px] font-bold text-muted mb-3">试试问过去的自己</p>
          {examples.map((e) => (
            <button key={e} onClick={() => ask(e)} className="w-full text-left bg-card border border-line rounded-lg px-4 py-3 text-[13px] text-[#555b70] mb-2 hover:border-brand/40 hover:text-brand transition-colors">{e}</button>
          ))}
        </div>
      )}
    </div>
  );
}
