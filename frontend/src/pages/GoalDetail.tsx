import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Target, CheckCircle2, Circle, Flag, AlertTriangle, Sparkles } from 'lucide-react';
import { Card, SectionTitle, PageHeader, Pill, Progress, PrimaryButton } from '../components/ui';
import { api } from '../lib/api';
import type { Goal, Task } from '../lib/types';

export default function GoalDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [goal, setGoal] = useState<Goal | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    if (!id) return;
    api.get<Goal>(`/goals/${id}`).then(setGoal).catch(() => {});
    api.get<Task[]>('/tasks').then((ts) => setTasks(ts.filter((t) => t.goalId === id))).catch(() => {});
  }, [id]);

  async function toggle(t: Task) {
    const updated = await api.post<Task>(`/tasks/${t.id}/toggle`);
    setTasks((prev) => prev.map((x) => (x.id === t.id ? updated : x)));
    if (goal) {
      const done = tasks.filter((x) => x.status === 'done').length + (updated.status === 'done' ? 1 : 0);
      const total = tasks.length;
      api.put(`/goals/${goal.id}`, { progress: total ? Math.round((done / total) * 100) : 0 });
    }
  }

  async function decompose() {
    if (!goal) return;
    const newTasks = await api.post<Task[]>(`/goals/${goal.id}/decompose`);
    setTasks((prev) => [...prev, ...newTasks]);
  }

  if (!goal) return <div className="max-w-2xl mx-auto px-5 py-10"><div className="flex justify-center"><div className="w-8 h-8 rounded-full border-[3px] border-lavender border-t-brand animate-spin" /></div></div>;

  const done = tasks.filter((t) => t.status === 'done').length;
  const pct = tasks.length ? Math.round((done / tasks.length) * 100) : goal.progress || 0;

  return (
    <div className="max-w-2xl mx-auto px-5 pb-28 pt-5">
      <div className="flex items-center gap-3 mb-4">
        <button onClick={() => navigate(-1)} className="text-muted"><ArrowLeft size={22} /></button>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h1 className="text-[24px] font-black leading-tight">{goal.title}</h1>
            <Pill label={goal.domain} />
          </div>
          <p className="text-[13px] text-muted mt-1">{goal.status === 'active' ? '进行中' : goal.status}</p>
        </div>
      </div>

      <Card>
        <div className="flex items-center justify-between">
          <span className="text-[14px] font-bold">完成度</span>
          <span className="text-[20px] font-black text-brand">{pct}%</span>
        </div>
        <Progress value={pct} className="mt-2" />
      </Card>

      <Card className="mt-3">
        <SectionTitle title="目标详情" />
        <div className="space-y-3 text-[14px]">
          {goal.motivation && <DetailRow label="为什么做" value={goal.motivation} />}
          {goal.due && <DetailRow label="截止时间" value={new Date(goal.due).toLocaleDateString('zh-CN')} />}
          {goal.metric && <DetailRow label="衡量标准" value={goal.metric} />}
          {goal.weekly && <DetailRow label="每周投入" value={goal.weekly} />}
        </div>
      </Card>

      {goal.keyResults?.length > 0 && (
        <Card className="mt-3">
          <SectionTitle title="关键结果" />
          {goal.keyResults.map((kr, i) => (
            <div key={i} className="flex items-start gap-2 py-1.5">
              <Flag size={15} className="text-brand mt-0.5 shrink-0" />
              <span className="text-[14px]">{kr}</span>
            </div>
          ))}
        </Card>
      )}

      {goal.phases?.length > 0 && (
        <Card className="mt-3">
          <SectionTitle title="阶段" />
          <div className="flex flex-wrap gap-2">
            {goal.phases.map((p, i) => <Pill key={i} label={`${i + 1}. ${p}`} />)}
          </div>
        </Card>
      )}

      {goal.risks?.length > 0 && (
        <Card className="mt-3">
          <SectionTitle title="风险提示" />
          {goal.risks.map((r, i) => (
            <div key={i} className="flex items-start gap-2 py-1.5">
              <AlertTriangle size={15} className="text-orange mt-0.5 shrink-0" />
              <span className="text-[14px] text-muted">{r}</span>
            </div>
          ))}
        </Card>
      )}

      <Card className="mt-3">
        <SectionTitle title="执行任务" action="AI 继续拆解" onAction={decompose} />
        {tasks.length === 0 && <p className="text-[13px] text-muted">还没有任务，让 AI 帮你拆解第一步。</p>}
        {tasks.map((t) => (
          <button key={t.id} onClick={() => toggle(t)} className="flex items-center gap-3 w-full py-2.5 border-b border-line last:border-0 text-left">
            {t.status === 'done' ? <CheckCircle2 size={20} className="text-brand shrink-0" /> : <Circle size={20} className="text-[#b8bbcb] shrink-0" />}
            <span className={t.status === 'done' ? 'text-[14px] line-through text-muted flex-1' : 'text-[14px] font-semibold flex-1'}>{t.title}</span>
            <span className="text-[12px] text-muted">{t.estimate}min</span>
          </button>
        ))}
      </Card>

      {goal.nextAction && (
        <div className="mt-4">
          <PrimaryButton label={`最小动作：${goal.nextAction}`} onClick={() => navigate('/time/day')} icon={<Sparkles size={18} />} className="w-full" />
        </div>
      )}
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-3">
      <span className="text-muted w-20 shrink-0">{label}</span>
      <span className="font-semibold flex-1">{value}</span>
    </div>
  );
}
