import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Card, SectionTitle, Pill, Progress } from '../components/ui';
import { api } from '../lib/api';
import type { Goal, Task } from '../lib/types';

const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

export default function WeekPlan() {
  const navigate = useNavigate();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    Promise.all([api.get<Goal[]>('/goals'), api.get<Task[]>('/tasks')])
      .then(([g, t]) => { setGoals(g); setTasks(t); });
  }, []);

  const todayIdx = (new Date().getDay() + 6) % 7;
  const weeklyTasks = tasks.filter((t) => t.status !== 'done');
  const done = tasks.filter((t) => t.status === 'done').length;

  return (
    <div className="max-w-2xl mx-auto px-5 pb-28 pt-5">
      <div className="flex items-center gap-3 mb-4">
        <button onClick={() => navigate(-1)} className="text-muted"><ArrowLeft size={22} /></button>
        <h1 className="text-[26px] font-black">周计划</h1>
      </div>

      <Card>
        <SectionTitle title="本周进度" />
        <div className="flex items-center gap-4">
          <span className="text-[28px] font-black text-brand">{done}/{tasks.length}</span>
          <div className="flex-1"><Progress value={tasks.length ? (done / tasks.length) * 100 : 0} /></div>
        </div>
        <div className="grid grid-cols-7 gap-1.5 mt-4 text-center">
          {days.map((d, i) => (
            <div key={d} className={i === todayIdx ? 'bg-brand text-white rounded-lg py-2' : 'bg-[#f4f4f7] rounded-lg py-2'}>
              <p className="text-[11px] opacity-70">{d}</p>
              <p className="text-[14px] font-bold mt-0.5">{i === todayIdx ? '今天' : ''}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card className="mt-3">
        <SectionTitle title="本周待办" action="全部任务" onAction={() => navigate('/time/day')} />
        {weeklyTasks.length === 0 && <p className="text-[14px] text-muted">本周没有待办，很轻松。</p>}
        {weeklyTasks.map((t) => (
          <div key={t.id} className="flex items-center gap-3 py-2.5 border-b border-line last:border-0">
            <div className="flex-1 min-w-0">
              <p className="text-[14px] font-semibold truncate">{t.title}</p>
              <p className="text-[12px] text-muted">{t.estimate} 分钟 · {t.energy === 'high' ? '高能量' : t.energy === 'medium' ? '中能量' : '低能量'}</p>
            </div>
            <Pill label={goals.find((g) => g.id === t.goalId)?.domain || '任务'} />
          </div>
        ))}
      </Card>
    </div>
  );
}
