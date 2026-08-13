import { useEffect, useState } from 'react';
import { Sparkles, CheckCircle2, ArrowRight, AlertTriangle } from 'lucide-react';
import { Card, SectionTitle, PageHeader, Pill, PrimaryButton, MiniStat, Progress } from '../components/ui';
import { api } from '../lib/api';
import type { Review } from '../lib/types';

const periods = [
  { key: 'daily', label: '每日复盘' },
  { key: 'weekly', label: '周报' },
  { key: 'monthly', label: '月报' },
  { key: 'yearly', label: '年报' },
];

export default function Reports() {
  const [tab, setTab] = useState('daily');
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => { api.get<Review[]>('/reviews').then(setReviews).catch(() => {}); }, []);

  async function generate() {
    setLoading(true);
    const r = await api.post<Review>('/reviews/generate', { period: tab });
    setReviews((prev) => [r, ...prev]);
    setLoading(false);
  }

  const current = reviews.find((r) => r.period === tab);
  const label = periods.find((p) => p.key === tab)?.label;

  return (
    <div className="max-w-2xl mx-auto px-5 pb-28 pt-5">
      <PageHeader title="复盘报告" subtitle="回顾过去，让明天做得更好" />

      <div className="flex gap-2 mb-4">
        {periods.map((p) => <Pill key={p.key} label={p.label} active={tab === p.key} />)}
      </div>

      {!current ? (
        <Card className="text-center py-12">
          <p className="text-[14px] text-muted leading-6">还没有{label}。<br />AI 会总结你的目标、时间、健康、学习与情绪。</p>
          <PrimaryButton label={loading ? '正在生成…' : `生成${label}`} onClick={generate} icon={<Sparkles size={17} />} className="mt-5 h-12 px-6 text-[14px]" />
        </Card>
      ) : (
        <>
          {/* 完成率 + 核心数据 */}
          <Card className="mb-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[13px] font-semibold text-muted">目标完成率</span>
              <span className="text-[20px] font-bold text-brand">{current.stats?.completionRate || 0}%</span>
            </div>
            <Progress value={current.stats?.completionRate || 0} />
          </Card>
          <div className="grid grid-cols-4 gap-2.5 mb-3">
            <MiniStat label="完成任务" value={`${current.stats?.tasksDone || 0}/${current.stats?.tasksTotal || 0}`} color="#10b981" />
            <MiniStat label="整理碎片" value={`${current.stats?.fragments || 0}`} color="#0d9488" />
            <MiniStat label="沉淀记忆" value={`${current.stats?.memories || 0}`} color="#14b8a6" />
            <MiniStat label="情绪日记" value={`${current.stats?.journals || 0}`} color="#f43f5e" />
            <MiniStat label="健康记录" value={`${current.stats?.healthRecords || 0}`} color="#f59e0b" />
            <MiniStat label="知识条目" value={`${current.stats?.knowledgeItems || 0}`} color="#3b82f6" />
            <MiniStat label="解决案例" value={`${current.stats?.solveCases || 0}`} color="#0d9488" />
            <MiniStat label="心情" value={`${current.stats?.mood || '—'}`} color="#f43f5e" />
          </div>

          {/* 一句话总结 */}
          <Card className="bg-gradient-to-br from-lavender/60 to-white">
            <p className="text-[12px] text-muted">整体状态 · {current.state}</p>
            <p className="text-[17px] font-bold leading-7 mt-1.5 text-ink">{current.summary}</p>
          </Card>

          {/* 亮点 */}
          {current.highlights?.length > 0 && (
            <Card className="mt-3">
              <div className="flex items-center gap-1.5 mb-2.5"><CheckCircle2 size={16} className="text-green" /><span className="text-[14px] font-bold">做得好的</span></div>
              {current.highlights.map((h, i) => (
                <div key={i} className="flex items-start gap-2 py-1.5"><span className="w-1.5 h-1.5 rounded-full bg-green mt-1.5 shrink-0" /><span className="text-[13px] text-ink leading-5">{h}</span></div>
              ))}
            </Card>
          )}

          {/* 下一步 */}
          {current.nextActions?.length > 0 && (
            <Card className="mt-3">
              <div className="flex items-center gap-1.5 mb-2.5"><ArrowRight size={16} className="text-brand" /><span className="text-[14px] font-bold">下一步</span></div>
              {current.nextActions.map((h, i) => (
                <div key={i} className="flex items-start gap-2 py-1.5"><span className="w-5 h-5 rounded-full bg-brand text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span><span className="text-[13px] text-ink leading-5">{h}</span></div>
              ))}
            </Card>
          )}

          {/* 问题 */}
          {current.issues?.length > 0 && (
            <Card className="mt-3">
              <div className="flex items-center gap-1.5 mb-2.5"><AlertTriangle size={16} className="text-orange" /><span className="text-[14px] font-bold">需要改善</span></div>
              <div className="flex flex-wrap gap-1.5">
                {current.issues.map((h, i) => <span key={i} className="px-3 py-1.5 rounded-full bg-[#fff7ed] text-[12px] text-orange font-medium">{h}</span>)}
              </div>
            </Card>
          )}

          <button onClick={generate} disabled={loading} className="w-full text-center text-muted text-[13px] mt-4">{loading ? '生成中…' : '↻ 重新生成'}</button>
        </>
      )}
    </div>
  );
}
