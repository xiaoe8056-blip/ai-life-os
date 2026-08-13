import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { Card, SectionTitle, PageHeader, Pill } from '../components/ui';
import { api } from '../lib/api';
import type { Agent } from '../lib/types';
import { agentIcons, Brain } from '../lib/icons';

export default function Experts() {
  const navigate = useNavigate();
  const [agents, setAgents] = useState<Agent[]>([]);

  useEffect(() => { api.get<Agent[]>('/agents').then(setAgents).catch(() => {}); }, []);

  return (
    <div className="max-w-2xl mx-auto px-5 pb-28 pt-5">
      <PageHeader title="专家团队" subtitle="你不需要自己选专家，AI 会自动匹配" />

      <Card className="mb-4 bg-gradient-to-br from-lavender/60 to-white border-brand/10">
        <p className="text-[13px] text-muted leading-6">提交难题时，系统会自动组合最合适的专家协同分析；这里只是让你了解「都有哪些专家」。</p>
      </Card>

      <SectionTitle title={`${agents.length} 位专家`} />
      <div className="space-y-2.5">
        {agents.map((a) => {
          const Icon = agentIcons[a.icon] || Brain;
          return (
            <button key={a.id} onClick={() => navigate(`/experts/${a.id}`)} className="w-full text-left">
              <Card className="flex items-center gap-3.5 hover:shadow-float transition-shadow">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0" style={{ background: `linear-gradient(135deg, ${a.color}, ${a.color}cc)`, color: '#fff' }}>
                  <Icon size={22} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-[15px] font-bold">{a.name}</p>
                    <Pill label={a.domain} />
                  </div>
                  <p className="text-[12px] text-muted mt-0.5 truncate">{a.desc}</p>
                </div>
                <ChevronRight size={17} className="text-muted shrink-0" />
              </Card>
            </button>
          );
        })}
      </div>
    </div>
  );
}
