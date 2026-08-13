import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Target, ChevronRight } from 'lucide-react';
import { Card, SectionTitle, PageHeader, Pill, Progress, Empty, PrimaryButton } from '../components/ui';
import { api } from '../lib/api';
import type { Goal } from '../lib/types';

const domainColors: Record<string, string> = { 健康: '#f43f5e', 学习: '#10b981', 事业: '#3b82f6', 财务: '#f59e0b', 关系: '#f43f5e', 时间: '#0d9488', 生活: '#14b8a6' };

export default function Goals() {
  const navigate = useNavigate();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { api.get<Goal[]>('/goals').then((g) => { setGoals(g); setLoading(false); }).catch(() => setLoading(false)); }, []);

  const active = goals.filter((g) => g.status === 'active');

  return (
    <div className="max-w-2xl mx-auto px-5 pb-28 pt-5">
      <PageHeader title="目标" subtitle="把大目标，变成每天的行动" />

      <div className="flex justify-end mb-3">
        <PrimaryButton label="新建目标" onClick={() => navigate('/goals/new')} icon={<Plus size={18} />} className="h-11 px-5 text-[14px]" />
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="w-8 h-8 rounded-full border-[3px] border-lavender border-t-brand animate-spin" /></div>
      ) : goals.length === 0 ? (
        <Empty icon={<Target size={26} />} title="还没有目标" desc="让 AI 帮你把一句「我想…」拆解成可执行的目标与计划。" action="创建第一个目标" onAction={() => navigate('/goals/new')} />
      ) : (
        <div className="space-y-3">
          {goals.map((g) => (
            <button key={g.id} onClick={() => navigate(`/goals/${g.id}`)} className="w-full text-left">
              <Card className="hover:shadow-float transition-shadow">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0" style={{ background: `${domainColors[g.domain] || '#0d9488'}18`, color: domainColors[g.domain] || '#0d9488' }}>
                    <Target size={20} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[15px] font-extrabold truncate">{g.title}</p>
                    <p className="text-[12px] text-muted mt-0.5">{g.nextAction || g.metric || '持续推进'}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <Pill label={g.domain} />
                    <span className="text-[11px] text-muted">{g.progress || 0}%</span>
                  </div>
                </div>
                <Progress value={g.progress || 0} color={domainColors[g.domain] || '#0d9488'} className="mt-3" />
              </Card>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
