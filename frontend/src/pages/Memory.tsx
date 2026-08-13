import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Brain, Users, Clock, Search, GitBranch, User, Target, Heart, BookOpen, HelpCircle } from 'lucide-react';
import { Card, SectionTitle, PageHeader, Pill, AiOrb } from '../components/ui';
import { api } from '../lib/api';
import type { Memory, Person } from '../lib/types';

const typeMeta: Record<string, { label: string; icon: any; color: string }> = {
  identity: { label: '我是谁', icon: User, color: '#0d9488' },
  goal: { label: '我想去哪', icon: Target, color: '#3b82f6' },
  habit: { label: '我如何生活', icon: Clock, color: '#10b981' },
  person: { label: '我和谁有关', icon: Users, color: '#f43f5e' },
  knowledge: { label: '我学会了什么', icon: BookOpen, color: '#f59e0b' },
  value: { label: '价值观', icon: Heart, color: '#14b8a6' },
  preference: { label: '偏好', icon: Heart, color: '#14b8a6' },
  state: { label: '状态', icon: HelpCircle, color: '#3b82f6' },
};

export default function Memory() {
  const navigate = useNavigate();
  const [eyes, setEyes] = useState<any>(null);
  const [memories, setMemories] = useState<Memory[]>([]);
  const [persons, setPersons] = useState<Person[]>([]);

  useEffect(() => {
    api.get('/memories/eyes').then(setEyes).catch(() => {});
    api.get<Memory[]>('/memories').then(setMemories).catch(() => {});
    api.get<Person[]>('/persons').then(setPersons).catch(() => {});
  }, []);

  const typeCounts = memories.reduce<Record<string, number>>((acc, m) => { acc[m.type] = (acc[m.type] || 0) + 1; return acc; }, {});

  return (
    <div className="max-w-2xl mx-auto px-5 pb-28 pt-5">
      <PageHeader title="懂我" subtitle="AI 眼中的你，持续生长的个人大脑" />

      {/* 搜索入口 */}
      <button onClick={() => navigate('/search')} className="w-full bg-card border border-line rounded-full px-4 py-3 flex items-center gap-2 text-muted shadow-card mb-4">
        <Search size={18} />
        <span className="text-[14px]">搜索你的记忆、目标、人物、碎片…</span>
      </button>

      {/* AI 眼中的你 */}
      <Card className="mb-4 border-brand/15 bg-gradient-to-br from-lavender/60 to-white">
        <div className="flex items-center gap-3 mb-2">
          <AiOrb size={44} />
          <p className="text-[16px] font-black">AI 眼中的你</p>
        </div>
        <p className="text-[14px] leading-7 text-ink">{eyes?.summary || '我还不太了解你，多和我聊聊吧。'}</p>
        <div className="flex flex-wrap gap-2 mt-3">
          {eyes?.goals?.map((g: string) => <Pill key={g} label={g} />)}
          {eyes?.persons?.map((p: string) => <Pill key={p} label={p} color="#f43f5e" active />)}
          {eyes?.style && <Pill label={`沟通：${eyes.style}`} color="#14b8a6" active />}
        </div>
        {eyes?.missing?.length > 0 && (
          <p className="text-[12px] text-muted mt-3">我还不太了解你的：{eyes.missing.join('、')}，<button onClick={() => navigate('/chat')} className="text-brand font-bold">去补充 →</button></p>
        )}
      </Card>

      {/* 五类核心知识库 */}
      <div className="grid grid-cols-2 gap-2.5">
        {(['identity', 'goal', 'habit', 'person', 'knowledge'] as const).map((t) => {
          const meta = typeMeta[t];
          const Icon = meta.icon;
          return (
            <button key={t} onClick={() => navigate('/memory/timeline')} className="bg-card rounded-md p-4 border border-[#f0eff6] shadow-card text-left active:scale-[0.98] transition-transform">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${meta.color}18`, color: meta.color }}><Icon size={18} /></div>
              <p className="text-[14px] font-extrabold mt-2.5">{meta.label}</p>
              <p className="text-[12px] text-muted mt-1">{typeCounts[t] || 0} 条</p>
            </button>
          );
        })}
      </div>

      {/* 重要人物 */}
      <Card className="mt-4">
        <SectionTitle title="重要的人" action="查看全部" onAction={() => navigate('/persons')} />
        {persons.length === 0 && <p className="text-[13px] text-muted">还没有记录重要的人，AI 会在对话中慢慢记住他们。</p>}
        <div className="flex gap-3 overflow-x-auto no-scrollbar">
          {persons.map((p) => (
            <button key={p.id} onClick={() => navigate(`/persons/${p.id}`)} className="flex flex-col items-center shrink-0 w-16">
              <div className="w-14 h-14 rounded-full bg-lavender flex items-center justify-center text-[20px] font-black text-brand">{p.name?.slice(0, 1)}</div>
              <p className="text-[12px] font-semibold mt-1.5">{p.name}</p>
              <p className="text-[10px] text-muted">{p.relation}</p>
            </button>
          ))}
        </div>
      </Card>

      {/* 快捷入口 */}
      <div className="grid grid-cols-2 gap-2.5 mt-4">
        <button onClick={() => navigate('/memory/timeline')} className="bg-card rounded-md p-4 border border-[#f0eff6] shadow-card flex items-center gap-3 text-left">
          <div className="w-9 h-9 rounded-xl bg-lavender text-brand flex items-center justify-center"><GitBranch size={18} /></div>
          <div><p className="text-[14px] font-bold">记忆时间线</p><p className="text-[11px] text-muted">{memories.length} 条记忆</p></div>
        </button>
        <button onClick={() => navigate('/learning')} className="bg-card rounded-md p-4 border border-[#f0eff6] shadow-card flex items-center gap-3 text-left">
          <div className="w-9 h-9 rounded-xl bg-[#e7f8f1] text-green flex items-center justify-center"><BookOpen size={18} /></div>
          <div><p className="text-[14px] font-bold">学习成长</p><p className="text-[11px] text-muted">知识与技能</p></div>
        </button>
      </div>
    </div>
  );
}
