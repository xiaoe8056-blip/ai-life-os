import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Bell, Check, Clock, Link as LinkIcon } from 'lucide-react';
import { Card, SectionTitle, Pill, AiOrb, PrimaryButton } from '../components/ui';
import { api } from '../lib/api';
import type { Reminder } from '../lib/types';
import { timeAgo } from '../lib/utils';

export default function ReminderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [r, setR] = useState<Reminder | null>(null);

  useEffect(() => { if (id) api.get<Reminder>(`/reminders/${id}`).then(setR).catch(() => {}); }, [id]);

  if (!r) return <div className="max-w-2xl mx-auto px-5 py-10"><div className="flex justify-center"><div className="w-8 h-8 rounded-full border-[3px] border-lavender border-t-brand animate-spin" /></div></div>;

  async function setStatus(s: string) {
    await api.put(`/reminders/${r!.id}`, { status: s });
    setR({ ...r!, status: s });
  }

  return (
    <div className="max-w-2xl mx-auto px-5 pb-28 pt-5">
      <div className="flex items-center gap-3 mb-4">
        <button onClick={() => navigate(-1)} className="text-muted"><ArrowLeft size={22} /></button>
        <h1 className="text-[24px] font-black">提醒详情</h1>
      </div>

      <Card>
        <div className="flex items-start gap-3">
          <AiOrb size={46} className="shrink-0" />
          <p className="text-[18px] font-extrabold leading-7 flex-1">{r.title}</p>
        </div>
        <div className="mt-4 space-y-3">
          <div className="bg-[#fbfbfe] rounded-lg p-3.5">
            <p className="text-[13px] font-bold text-muted mb-1">为什么提醒</p>
            <p className="text-[14px] leading-6">{r.reason}</p>
          </div>
          <div className="bg-[#fbfbfe] rounded-lg p-3.5">
            <p className="text-[13px] font-bold text-muted mb-1">记忆来源</p>
            <div className="flex items-center gap-2">
              <LinkIcon size={14} className="text-brand" />
              <span className="text-[14px] font-semibold">{r.source}</span>
              <Pill label={r.sourceType || '来源'} />
            </div>
          </div>
          <div className="bg-lavender rounded-lg p-3.5">
            <p className="text-[13px] font-bold text-brand mb-1">推荐行动</p>
            <p className="text-[14px] leading-6">{r.action || '安排时间，确认并执行'}</p>
          </div>
          <p className="text-[12px] text-muted">创建于 {timeAgo(r.createdAt)}</p>
        </div>
      </Card>

      <div className="mt-4 space-y-2.5">
        <PrimaryButton label="立即安排到日程" onClick={() => navigate('/time/day')} className="w-full" />
        <div className="grid grid-cols-2 gap-2.5">
          <button onClick={() => setStatus('snoozed')} className="h-12 rounded-full bg-[#f4f4f7] font-bold text-[14px] flex items-center justify-center gap-1.5"><Clock size={17} />稍后提醒</button>
          <button onClick={() => setStatus('done')} className="h-12 rounded-full bg-[#e7f8f1] text-green font-bold text-[14px] flex items-center justify-center gap-1.5"><Check size={17} />已完成</button>
        </div>
        <label className="flex items-center justify-center gap-2 text-[13px] text-muted py-2">
          <input type="checkbox" defaultChecked={!!r.followUp} className="accent-brand" />
          AI 继续跟进结果
        </label>
      </div>
    </div>
  );
}
