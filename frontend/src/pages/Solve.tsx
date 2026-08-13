import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Briefcase, Clock, BookOpen, Heart, Users, Wallet, Compass } from 'lucide-react';
import { Card, PageHeader, Pill, AiOrb, PrimaryButton } from '../components/ui';
import { api } from '../lib/api';
import type { SolveCase } from '../lib/types';
import { timeAgo } from '../lib/utils';

const CAPABILITIES = [
  { key: '工作', icon: Briefcase, color: '#0d9488', desc: '项目延期 · 汇报 · 职业选择 · 创业', example: '项目老是延期怎么办？' },
  { key: '时间', icon: Clock, color: '#3b82f6', desc: '事情太多 · 拖延 · 效率低', example: '事情太多，怎么安排更高效？' },
  { key: '学习', icon: BookOpen, color: '#10b981', desc: '不知道学什么 · 记不住 · 技能提升', example: '想转行做 AI 产品，怎么规划？' },
  { key: '健康', icon: Heart, color: '#f43f5e', desc: '作息 · 运动 · 压力 · 饮食', example: '总是疲惫，怎么调整状态？' },
  { key: '关系', icon: Users, color: '#14b8a6', desc: '沟通 · 陪伴 · 人际冲突', example: '和家人沟通越来越少，怎么改善？' },
  { key: '财务', icon: Wallet, color: '#f59e0b', desc: '预算 · 消费整理 · 储蓄', example: '想存钱，怎么控制消费？' },
  { key: '生活', icon: Compass, color: '#10b981', desc: '旅行 · 购买决策 · 搬家', example: '帮我规划一次旅行' },
];

const statusMap: Record<string, { label: string; color: string }> = {
  analyzing: { label: '分析中', color: '#f59e0b' },
  running: { label: '分析中', color: '#3b82f6' },
  solved: { label: '已解决', color: '#10b981' },
  executed: { label: '已执行', color: '#0d9488' },
};

export default function Solve() {
  const navigate = useNavigate();
  const [cases, setCases] = useState<SolveCase[]>([]);

  useEffect(() => { api.get<SolveCase[]>('/solve').then(setCases).catch(() => {}); }, []);

  function start(cap: string, example: string) {
    navigate('/solve/new', { state: { domain: cap, example } });
  }

  return (
    <div className="max-w-2xl mx-auto px-5 pb-28 pt-5">
      <PageHeader title="AI 解决" subtitle="把难题交给专家智囊团，拿到可执行的方案" />

      <p className="text-[15px] font-bold text-ink mb-2.5">我能帮你解决什么</p>
      <div className="grid grid-cols-2 gap-2.5">
        {CAPABILITIES.map((c) => (
          <button key={c.key} onClick={() => start(c.key, c.example)} className="text-left">
            <Card className="hover:shadow-float transition-shadow h-full">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${c.color}18`, color: c.color }}><c.icon size={20} /></div>
              <p className="text-[15px] font-extrabold mt-2.5">{c.key}</p>
              <p className="text-[12px] text-muted mt-1 leading-5">{c.desc}</p>
            </Card>
          </button>
        ))}
      </div>

      <PrimaryButton label="提交我的难题" onClick={() => navigate('/solve/new')} icon={<Plus size={18} />} className="w-full mt-4" />

      {cases.length > 0 && (
        <>
          <div className="flex items-center justify-between mt-6 mb-2.5">
            <p className="text-[15px] font-bold text-ink">我的解决记录</p>
            <span className="text-[12px] text-muted">{cases.length} 个</span>
          </div>
          <div className="space-y-2.5">
            {cases.map((c) => {
              const st = statusMap[c.status] || statusMap.analyzing;
              return (
                <button key={c.id} onClick={() => navigate(`/solve/${c.id}`)} className="w-full text-left">
                  <Card className="flex items-start gap-3 hover:shadow-float transition-shadow">
                    <AiOrb size={38} className="shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-[14px] font-extrabold leading-6 line-clamp-2">{c.problem}</p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <Pill label={c.domain} />
                        <Pill label={st.label} color={st.color} active />
                        <span className="text-[11px] text-muted ml-auto shrink-0">{timeAgo(c.createdAt)}</span>
                      </div>
                    </div>
                  </Card>
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
