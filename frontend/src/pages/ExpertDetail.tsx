import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, MessageCircle } from 'lucide-react';
import { Card, SectionTitle, Pill, PrimaryButton } from '../components/ui';
import { api } from '../lib/api';
import type { Agent } from '../lib/types';
import { agentIcons, Brain } from '../lib/icons';

export default function ExpertDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [a, setA] = useState<Agent | null>(null);

  useEffect(() => { if (id) api.get<Agent>(`/agents/${id}`).then(setA).catch(() => {}); }, [id]);

  if (!a) return <div className="max-w-2xl mx-auto px-5 py-10"><div className="flex justify-center"><div className="w-8 h-8 rounded-full border-[3px] border-lavender border-t-brand animate-spin" /></div></div>;

  return (
    <div className="max-w-2xl mx-auto px-5 pb-28 pt-5">
      <div className="flex items-center gap-3 mb-4">
        <button onClick={() => navigate(-1)} className="text-muted"><ArrowLeft size={22} /></button>
        <h1 className="text-[24px] font-black flex-1">{a.name}</h1>
      </div>

      <Card className="flex items-center gap-4">
        {(() => { const Icon = agentIcons[a.icon] || Brain; return <div className="w-16 h-16 rounded-2xl flex items-center justify-center shrink-0" style={{ background: `linear-gradient(135deg, ${a.color}, ${a.color}cc)`, color: '#fff' }}><Icon size={30} /></div>; })()}
        <div>
          <p className="text-[18px] font-black">{a.name}</p>
          <p className="text-[12px] text-muted mt-0.5">{a.en} · {a.domain}领域</p>
        </div>
      </Card>

      <Card className="mt-3">
        <SectionTitle title="专长领域" />
        <p className="text-[14px] leading-7 text-ink">{a.desc}</p>
      </Card>

      <Card className="mt-3">
        <SectionTitle title="能力标签" />
        <div className="flex flex-wrap gap-2">
          {a.traits.map((t) => <Pill key={t} label={t} color={a.color} active />)}
        </div>
      </Card>

      <Card className="mt-3">
        <SectionTitle title="擅长解决的场景" />
        <p className="text-[13px] text-muted leading-6">这位专家会在你提交相关难题时，由系统自动匹配并参与协同分析，为你的方案提供专业建议。</p>
      </Card>

      <div className="mt-4">
        <PrimaryButton label="让 AI 咨询这位专家" onClick={() => navigate('/solve/new')} icon={<MessageCircle size={17} />} className="w-full" />
      </div>
    </div>
  );
}
