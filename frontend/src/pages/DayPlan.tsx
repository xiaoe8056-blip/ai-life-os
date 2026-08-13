import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Moon, Brain, Coffee, BookOpen, Heart, ClipboardCheck, Sparkles, Plus, Trash2 } from 'lucide-react';
import { Card, SectionTitle, AiOrb, PrimaryButton, IconCircle } from '../components/ui';
import { api } from '../lib/api';
import type { TimeBlock, Review } from '../lib/types';
import { cn } from '../lib/utils';

const catMeta: Record<string, { icon: any; color: string }> = {
  deepwork: { icon: Brain, color: '#0d9488' },
  task: { icon: ClipboardCheck, color: '#3b82f6' },
  rest: { icon: Coffee, color: '#10b981' },
  learn: { icon: BookOpen, color: '#f59e0b' },
  exercise: { icon: Heart, color: '#f43f5e' },
  family: { icon: Heart, color: '#f43f5e' },
  review: { icon: Sparkles, color: '#14b8a6' },
  sleep: { icon: Moon, color: '#14b8a6' },
  routine: { icon: Coffee, color: '#10b981' },
};

export default function DayPlan() {
  const navigate = useNavigate();
  const [blocks, setBlocks] = useState<TimeBlock[]>([]);
  const [review, setReview] = useState<Review | null>(null);
  const [reviewing, setReviewing] = useState(false);
  const [showReview, setShowReview] = useState(false);

  useEffect(() => { load(); }, []);
  async function load() { api.get<any>('/plan').then((p) => setBlocks(p.blocks || [])).catch(() => {}); }

  async function removeBlock(id: string) {
    await api.del(`/timeblocks/${id}`);
    setBlocks((prev) => prev.filter((b) => b.id !== id));
  }
  async function addBlock() {
    const tb = await api.post<TimeBlock>('/timeblocks', { title: '新安排', part: 'morning', start: '10:00', category: 'task', catLabel: '任务' });
    setBlocks((prev) => [...prev, tb]);
  }

  async function startReview() {
    setReviewing(true);
    const r = await api.post<Review>('/reviews/generate', { period: 'daily' });
    setReview(r);
    setReviewing(false);
    setShowReview(true);
  }

  return (
    <div className="max-w-2xl mx-auto px-5 pb-28 pt-5">
      <div className="flex items-center gap-3 mb-4">
        <button onClick={() => navigate(-1)} className="text-muted"><ArrowLeft size={22} /></button>
        <div>
          <h1 className="text-[26px] font-black">日计划</h1>
          <p className="text-[13px] text-muted">今天，专注最重要的事</p>
        </div>
        <AiOrb size={48} className="ml-auto" />
      </div>

      <Card>
        <SectionTitle title="本日目标" />
        <p className="text-[15px] font-bold">轻松高效地完成今天最重要的事</p>
        <p className="text-[13px] text-muted mt-1">✦ 已为你预留休息时间　☕ 保持从容的节奏</p>
      </Card>

      {/* 时间轴 */}
      <div className="flex items-center justify-between mt-4 mb-1">
        <p className="text-[15px] font-bold text-ink">今日时间轴</p>
        <button onClick={addBlock} className="flex items-center gap-1 text-[13px] font-semibold text-brand"><Plus size={15} />添加安排</button>
      </div>
      <div className="space-y-0">
        {blocks.length === 0 && (
          <Card><p className="text-[14px] text-muted text-center py-8">今天还没有安排，点击下方生成。</p></Card>
        )}
        {blocks.map((b, i) => {
          const meta = catMeta[b.category] || catMeta.task;
          const Icon = meta.icon;
          const isRest = b.category === 'rest' || b.category === 'sleep';
          return (
            <div key={b.id} className="flex gap-3 relative">
              <div className="flex flex-col items-center">
                <span className={cn('w-3 h-3 rounded-full mt-1 shrink-0', isRest ? 'bg-[#d9d6f0]' : 'bg-brand')} />
                {i < blocks.length - 1 && <span className="w-px flex-1 bg-line" />}
              </div>
              <div className={cn('flex-1 -mt-0.5 pb-4', isRest && 'opacity-70')}>
                <div className="flex items-center gap-2.5">
                  <span className="text-[13px] font-bold text-muted w-12">{b.start}</span>
                  <IconCircle size={30} color={meta.color} bg={`${meta.color}18`}><Icon size={15} /></IconCircle>
                  <span className="text-[14px] font-semibold flex-1">{b.title}</span>
                  <button onClick={() => removeBlock(b.id)} className="p-1 text-muted hover:text-red transition-colors" aria-label="删除"><Trash2 size={15} /></button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 晚间复盘 */}
      <Card className="mt-2">
        <SectionTitle title="晚间复盘" />
        <p className="text-[13px] text-muted leading-6">回顾今天完成了什么、没完成什么、为什么，为明天做得更好。</p>
        {!showReview ? (
          <PrimaryButton label={reviewing ? '正在生成复盘…' : '开始晚间复盘'} onClick={startReview} disabled={reviewing} className="mt-3 w-full" />
        ) : review && (
          <div className="mt-4 space-y-3">
            <div className="bg-lavender rounded-lg p-3.5">
              <p className="text-[14px] leading-6 text-ink">{review.summary}</p>
            </div>
            {review.highlights.length > 0 && (
              <div>
                <p className="text-[13px] font-bold mb-1.5">✓ 完成得好的</p>
                {review.highlights.map((h, i) => <p key={i} className="text-[13px] text-muted leading-6">· {h}</p>)}
              </div>
            )}
            {review.nextActions.length > 0 && (
              <div>
                <p className="text-[13px] font-bold mb-1.5">→ 明天重点</p>
                {review.nextActions.map((h, i) => <p key={i} className="text-[13px] text-brand leading-6">· {h}</p>)}
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
