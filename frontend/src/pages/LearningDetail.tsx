import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Check } from 'lucide-react';
import { Card, SectionTitle, Pill, PrimaryButton } from '../components/ui';
import { api } from '../lib/api';
import type { KnowledgeItem } from '../lib/types';

export default function LearningDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [k, setK] = useState<KnowledgeItem | null>(null);

  useEffect(() => {
    api.get<any>('/learning').then((d) => {
      const item = (d.knowledge || []).find((x: any) => x.id === id);
      if (item) setK(item);
    }).catch(() => {});
  }, [id]);

  if (!k) return <div className="max-w-2xl mx-auto px-5 py-10"><div className="flex justify-center"><div className="w-8 h-8 rounded-full border-[3px] border-lavender border-t-brand animate-spin" /></div></div>;

  async function mark() {
    const next = k!.reviewState === 'mastered' ? 'new' : 'mastered';
    await api.put(`/knowledge/${k!.id}`, { reviewState: next });
    setK({ ...k!, reviewState: next });
  }

  return (
    <div className="max-w-2xl mx-auto px-5 pb-28 pt-5">
      <div className="flex items-center gap-3 mb-4">
        <button onClick={() => navigate(-1)} className="text-muted"><ArrowLeft size={22} /></button>
        <h1 className="text-[22px] font-black flex-1">学习详情</h1>
      </div>

      <Card>
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-lavender flex items-center justify-center text-brand shrink-0"><BookOpen size={20} /></div>
          <div className="flex-1">
            <p className="text-[17px] font-extrabold">{k.title}</p>
            <div className="flex items-center gap-2 mt-1">
              <Pill label={k.topic} />
              <span className="text-[12px] text-muted">{k.source}</span>
            </div>
          </div>
        </div>
      </Card>

      <Card className="mt-3">
        <SectionTitle title="要点摘要" />
        <p className="text-[14px] leading-7 text-ink">{k.summary || '暂无摘要。'}</p>
      </Card>

      <Card className="mt-3">
        <SectionTitle title="掌握状态" />
        <p className="text-[14px] text-muted">当前：{k.reviewState === 'mastered' ? '已掌握 ✓' : '学习中'}</p>
        <PrimaryButton label={k.reviewState === 'mastered' ? '标记为学习中' : '标记为已掌握'} onClick={mark} icon={<Check size={17} />} className="mt-3 w-full" />
      </Card>
    </div>
  );
}
