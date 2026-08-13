import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, RefreshCw, Star, Trash2, CheckSquare, Brain, BookOpen, Target } from 'lucide-react';
import { Card, SectionTitle, Pill, PrimaryButton } from '../components/ui';
import { api } from '../lib/api';
import type { Fragment, Goal } from '../lib/types';
import { cn, timeAgo } from '../lib/utils';

const typeLabels: Record<string, string> = { audio: '语音', link: '链接', image: '图片', text: '文字', file: '文件' };

export default function FragmentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [f, setF] = useState<Fragment | null>(null);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (id) api.get<Fragment>(`/fragments/${id}`).then(setF).catch(() => {});
    api.get<Goal[]>('/goals').then(setGoals).catch(() => {});
  }, [id]);

  async function reanalyze() {
    setBusy(true);
    const r = await api.post<Fragment>(`/fragments/${id}/reanalyze`);
    setF(r);
    setBusy(false);
  }
  async function act(action: string, data?: any) {
    setBusy(true);
    await api.post(`/fragments/${id}/actions`, { action, data });
    if (action === 'favorite') setF((prev) => prev ? { ...prev, favorite: !prev.favorite } : prev);
    setBusy(false);
  }
  async function del() {
    if (!confirm('确定删除这条碎片？')) return;
    await api.del(`/fragments/${id}`);
    navigate('/inbox');
  }

  if (!f) return <div className="max-w-2xl mx-auto px-5 py-10"><div className="flex justify-center"><div className="w-8 h-8 rounded-full border-[3px] border-lavender border-t-brand animate-spin" /></div></div>;

  return (
    <div className="max-w-2xl mx-auto px-5 pb-28 pt-5">
      <div className="flex items-center gap-3 mb-4">
        <button onClick={() => navigate(-1)} className="text-muted"><ArrowLeft size={22} /></button>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h1 className="text-[20px] font-black leading-tight flex-1">{f.title}</h1>
            <button onClick={() => act('favorite')} className={cn('p-1.5 rounded-full', f.favorite ? 'text-orange' : 'text-muted')}><Star size={19} fill={f.favorite ? '#f59e0b' : 'none'} /></button>
            <button onClick={del} className="p-1.5 rounded-full text-muted hover:text-red"><Trash2 size={19} /></button>
          </div>
          <div className="flex items-center gap-2 mt-1">
            <Pill label={typeLabels[f.type] || f.type} />
            <span className="text-[12px] text-muted">{timeAgo(f.createdAt)}</span>
          </div>
        </div>
      </div>

      {/* 原内容 */}
      {f.raw && (
        <Card>
          <SectionTitle title="原内容" />
          <p className="text-[13px] text-[#555b70] leading-6 whitespace-pre-wrap break-words max-h-40 overflow-y-auto thin-scroll">{f.raw}</p>
        </Card>
      )}

      {/* AI 摘要 */}
      <Card className="mt-3">
        <div className="flex items-center justify-between mb-2">
          <p className="text-[15px] font-extrabold">✨ AI 摘要</p>
          <button onClick={reanalyze} disabled={busy} className="flex items-center gap-1 text-[12px] text-brand font-semibold"><RefreshCw size={13} className={busy ? 'animate-spin' : ''} />重新分析</button>
        </div>
        <p className="text-[15px] font-bold leading-7">{f.summary}</p>
        {f.detail && <p className="text-[13px] text-muted leading-6 mt-2">{f.detail}</p>}
        <p className="text-[11px] text-[#a0a4b4] mt-2">⚠️ AI 生成，不保证完全准确</p>
      </Card>

      {/* 核心观点 */}
      {f.points?.length > 0 && (
        <Card className="mt-3">
          <SectionTitle title="核心观点" />
          {f.points.map((p, i) => (
            <div key={i} className="flex items-start gap-2 py-1.5">
              <span className="w-5 h-5 rounded-full bg-lavender text-brand text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>
              <span className="text-[14px] leading-6">{p}</span>
            </div>
          ))}
        </Card>
      )}

      {/* 可执行事项 */}
      {f.todos?.length > 0 && (
        <Card className="mt-3">
          <SectionTitle title="可执行事项" />
          {f.todos.map((t, i) => (
            <div key={i} className="flex items-start gap-2 py-1.5">
              <CheckSquare size={15} className="text-green mt-1 shrink-0" />
              <span className="text-[14px]">{t}</span>
            </div>
          ))}
        </Card>
      )}

      {/* 关联 */}
      <Card className="mt-3">
        <SectionTitle title="智能关联" />
        <div className="space-y-2 text-[13px]">
          <div className="flex items-center gap-2">
            <Target size={15} className="text-brand" />
            <span className="text-muted">关联目标：</span>
            <span className="font-semibold">{f.relatedGoal || (goals.length ? goals[0].title : '未明确关联')}</span>
          </div>
          <div className="flex items-center gap-2">
            <Brain size={15} className="text-brand" />
            <span className="text-muted">记忆价值：</span>
            <span className="font-semibold">{f.worthRemembering ? '值得长期记忆' : '一般'}</span>
          </div>
          {f.tags?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {f.tags.map((t) => <Pill key={t} label={`#${t}`} />)}
            </div>
          )}
        </div>
      </Card>

      {/* 操作 */}
      <div className="mt-4 space-y-2.5">
        <PrimaryButton label="一键生成任务" onClick={() => act('task', { title: f.summary })} icon={<CheckSquare size={17} />} className="w-full" />
        <div className="grid grid-cols-2 gap-2.5">
          <button onClick={() => act('memory', { content: f.summary })} className="h-12 rounded-full bg-lavender text-brand font-bold text-[14px] flex items-center justify-center gap-1.5"><Brain size={17} />写入记忆</button>
          <button onClick={() => act('knowledge', { title: f.title })} className="h-12 rounded-full bg-[#e7f8f1] text-green font-bold text-[14px] flex items-center justify-center gap-1.5"><BookOpen size={17} />加入学习库</button>
        </div>
      </div>
    </div>
  );
}
