import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Sparkles, RefreshCw } from 'lucide-react';
import { Card, SectionTitle, PageHeader, Pill, PrimaryButton } from '../components/ui';
import { api } from '../lib/api';
import type { KnowledgeItem } from '../lib/types';

export default function Learning() {
  const navigate = useNavigate();
  const [plans, setPlans] = useState<any[]>([]);
  const [knowledge, setKnowledge] = useState<KnowledgeItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => { api.get<any>('/learning').then((d) => { setPlans(d.plans || []); setKnowledge(d.knowledge || []); }).catch(() => {}); }, []);

  async function generate() {
    setLoading(true);
    const p = await api.post<any>('/learning/generate');
    setPlans((prev) => [p, ...prev]);
    setLoading(false);
  }

  const latestPlan = plans[0];

  return (
    <div className="max-w-2xl mx-auto px-5 pb-28 pt-5">
      <PageHeader title="学习成长" subtitle="把碎片、目标和兴趣，变成持续的学习" />

      {/* 今日学习计划 */}
      <Card>
        <SectionTitle title="今日学习计划" action={latestPlan ? '全部' : undefined} onAction={() => {}} />
        {!latestPlan && (
          <div className="text-center py-6">
            <p className="text-[13px] text-muted leading-6">AI 会根据你的目标和碎片，为你生成专属学习计划。</p>
            <PrimaryButton label={loading ? '正在生成…' : '让 AI 生成学习计划'} onClick={generate} icon={<Sparkles size={17} />} className="mt-4 h-12 px-6 text-[14px]" />
          </div>
        )}
        {latestPlan && (
          <div>
            <p className="text-[15px] font-extrabold">{latestPlan.title}</p>
            <p className="text-[13px] text-muted mt-1">{latestPlan.objective}</p>
            <div className="space-y-2.5 mt-3">
              {(latestPlan.items || []).map((it: any, i: number) => (
                <button key={i} onClick={() => navigate(`/learning/${i}`)} className="w-full text-left bg-[#fbfbfe] rounded-lg p-3.5">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-brand text-white text-[11px] font-bold flex items-center justify-center shrink-0">{i + 1}</span>
                    <p className="text-[14px] font-bold flex-1">{it.topic}</p>
                    <span className="text-[11px] text-muted shrink-0">{it.duration}</span>
                  </div>
                  {it.reason && <p className="text-[12px] text-muted mt-1.5">为什么：{it.reason}</p>}
                </button>
              ))}
            </div>
            <button onClick={generate} disabled={loading} className="mt-3 text-brand text-[13px] font-bold flex items-center gap-1.5"><RefreshCw size={14} />换一换推荐</button>
          </div>
        )}
      </Card>

      {/* 学习成果 */}
      <Card className="mt-3">
        <SectionTitle title="学习成果" />
        <div className="flex gap-3">
          <div className="flex-1 bg-lavender rounded-lg p-3.5 text-center"><p className="text-[22px] font-black text-brand">{knowledge.length}</p><p className="text-[12px] text-muted mt-1">知识条目</p></div>
          <div className="flex-1 bg-[#e7f8f1] rounded-lg p-3.5 text-center"><p className="text-[22px] font-black text-green">{plans.length}</p><p className="text-[12px] text-muted mt-1">学习计划</p></div>
          <div className="flex-1 bg-[#fff4ea] rounded-lg p-3.5 text-center"><p className="text-[22px] font-black text-orange">{knowledge.filter((k) => k.reviewState === 'mastered').length}</p><p className="text-[12px] text-muted mt-1">已掌握</p></div>
        </div>
      </Card>

      {/* 知识库 */}
      <Card className="mt-3">
        <SectionTitle title="我的知识库" action="查看全部" onAction={() => navigate('/inbox')} />
        {knowledge.length === 0 && <p className="text-[13px] text-muted">碎片加入学习库后，会出现在这里。</p>}
        {knowledge.slice(0, 5).map((k) => (
          <button key={k.id} onClick={() => navigate(`/learning/${k.id}`)} className="w-full text-left flex items-center gap-3 py-2.5 border-b border-line last:border-0">
            <div className="w-9 h-9 rounded-xl bg-lavender flex items-center justify-center text-brand shrink-0"><BookOpen size={17} /></div>
            <div className="flex-1 min-w-0">
              <p className="text-[14px] font-bold truncate">{k.title}</p>
              <p className="text-[12px] text-muted mt-0.5 truncate">{k.summary}</p>
            </div>
            <Pill label={k.topic} />
          </button>
        ))}
      </Card>
    </div>
  );
}
