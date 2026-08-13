import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, RefreshCw, Target, ChevronRight } from 'lucide-react';
import { Card, SectionTitle, PageHeader, Pill, Progress, PrimaryButton } from '../components/ui';
import { api } from '../lib/api';
import type { Goal, TimeBlock } from '../lib/types';

export default function Time() {
  const navigate = useNavigate();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [blocks, setBlocks] = useState<TimeBlock[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get<Goal[]>('/goals'), api.get<any>('/plan')])
      .then(([g, p]) => { setGoals(g); setBlocks(p.blocks || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  async function regenerate() {
    setLoading(true);
    const b = await api.post<any>('/plan/generate');
    setBlocks(b);
    setLoading(false);
  }

  const active = goals.filter((g) => g.status === 'active');
  const partLabel: Record<string, string> = { morning: '上午', noon: '下午', evening: '晚上' };

  return (
    <div className="max-w-2xl mx-auto px-5 pb-28 pt-5">
      <PageHeader title="计划" subtitle="定目标 → AI 排计划 → 提醒 → 复盘" />

      {/* 今日目标 */}
      <Card>
        <SectionTitle title="进行中的目标" action={active.length ? undefined : '新建'} onAction={() => navigate('/goals/new')} />
        {active.length === 0 ? (
          <div className="text-center py-6">
            <div className="w-12 h-12 rounded-2xl bg-lavender flex items-center justify-center text-brand mx-auto"><Target size={22} /></div>
            <p className="text-[14px] font-bold mt-3">还没有目标</p>
            <p className="text-[12px] text-muted mt-1">定一个目标，AI 帮你拆解成每天的行动</p>
            <PrimaryButton label="定第一个目标" onClick={() => navigate('/goals/new')} icon={<Plus size={17} />} className="mt-4 h-11 px-5 text-[14px]" />
          </div>
        ) : (
          active.map((g) => (
            <button key={g.id} onClick={() => navigate(`/goals/${g.id}`)} className="w-full text-left py-3 border-b border-line last:border-0">
              <div className="flex items-center gap-2">
                <span className="text-[15px] font-bold flex-1 truncate">{g.title}</span>
                <span className="text-[12px] text-muted shrink-0">{g.progress || 0}%</span>
                <ChevronRight size={16} className="text-muted shrink-0" />
              </div>
              <Progress value={g.progress || 0} className="mt-2" />
              {g.nextAction && <p className="text-[12px] text-muted mt-1.5">下一步：{g.nextAction}</p>}
            </button>
          ))
        )}
      </Card>

      {/* 今日时间安排 */}
      <Card className="mt-3">
        <SectionTitle title="今天的时间安排" action="重新安排" onAction={regenerate} />
        {loading ? (
          <div className="flex justify-center py-8"><div className="w-7 h-7 rounded-full border-[3px] border-lavender border-t-brand animate-spin" /></div>
        ) : blocks.length === 0 ? (
          <p className="text-[14px] text-muted py-3 text-center">还没有安排，点「重新安排」让 AI 帮你生成。</p>
        ) : (
          ['morning', 'noon', 'evening'].map((part) => {
            const partBlocks = blocks.filter((b) => b.part === part);
            if (!partBlocks.length) return null;
            return (
              <div key={part} className="mb-3 last:mb-0">
                <p className="text-[12px] font-bold text-muted mb-1.5">{partLabel[part]}</p>
                {partBlocks.map((b) => (
                  <div key={b.id} className="flex items-center gap-2.5 py-1.5">
                    <span className="text-[13px] font-semibold text-ink/70 w-11 tabular-nums shrink-0">{b.start}</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-brand shrink-0" />
                    <span className="text-[14px] font-medium text-ink flex-1">{b.title}</span>
                    {b.catLabel && <Pill label={b.catLabel} />}
                    <span className={`text-[10px] shrink-0 rounded-full px-1.5 py-0.5 ${b.source === 'manual' ? 'bg-[#fff7ed] text-orange' : 'bg-lavender text-brand'}`}>{b.source === 'manual' ? '手动' : 'AI'}</span>
                  </div>
                ))}
              </div>
            );
          })
        )}
      </Card>

      {/* 快捷入口 */}
      <div className="grid grid-cols-2 gap-2.5 mt-3">
        <button onClick={() => navigate('/goals/new')} className="bg-card rounded-md p-4 border border-line shadow-card flex items-center gap-3 text-left hover:shadow-float transition-shadow">
          <div className="w-9 h-9 rounded-xl bg-lavender text-brand flex items-center justify-center"><Plus size={18} /></div>
          <div><p className="text-[14px] font-bold">新建目标</p><p className="text-[11px] text-muted">让 AI 帮你拆解</p></div>
        </button>
        <button onClick={() => navigate('/time/day')} className="bg-card rounded-md p-4 border border-line shadow-card flex items-center gap-3 text-left hover:shadow-float transition-shadow">
          <div className="w-9 h-9 rounded-xl bg-lavender text-brand flex items-center justify-center"><RefreshCw size={18} /></div>
          <div><p className="text-[14px] font-bold">日计划详情</p><p className="text-[11px] text-muted">查看/编辑时间轴</p></div>
        </button>
      </div>
    </div>
  );
}
