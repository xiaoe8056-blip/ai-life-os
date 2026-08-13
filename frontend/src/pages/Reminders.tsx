import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Check, Clock, Plus } from 'lucide-react';
import { Card, SectionTitle, PageHeader, Pill, AiOrb, Empty, PrimaryButton } from '../components/ui';
import { api } from '../lib/api';
import type { Reminder } from '../lib/types';
import { timeAgo } from '../lib/utils';

export default function Reminders() {
  const navigate = useNavigate();
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [candidates, setCandidates] = useState<any[]>([]);

  useEffect(() => {
    api.get<Reminder[]>('/reminders').then(setReminders).catch(() => {});
    api.get<any[]>('/reminders/candidates').then(setCandidates).catch(() => {});
  }, []);

  async function done(id: string) {
    await api.put(`/reminders/${id}`, { status: 'done' });
    setReminders((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'done' } : r)));
  }
  async function snooze(id: string) {
    await api.put(`/reminders/${id}`, { status: 'snoozed' });
    setReminders((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'snoozed' } : r)));
  }
  async function adopt(c: any) {
    await api.post('/reminders', { title: c.title, reason: c.reason, source: c.source, action: c.action, dueAt: c.dueAt });
    const r = await api.get<Reminder[]>('/reminders');
    setReminders(r);
    setCandidates((prev) => prev.filter((x) => x.id !== c.id));
  }

  const pending = reminders.filter((r) => r.status === 'pending');

  return (
    <div className="max-w-2xl mx-auto px-5 pb-28 pt-5">
      <PageHeader title="AI 提醒" subtitle="有记忆、有原因、有下一步动作" />

      {candidates.length > 0 && (
        <Card className="mb-3 bg-lavender/50 border-brand/10">
          <SectionTitle title="✨ AI 发现的新提醒" />
          <div className="space-y-2">
            {candidates.map((c) => (
              <div key={c.id} className="flex items-center gap-3">
                <AiOrb size={34} className="shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-[14px] font-semibold truncate">{c.title}</p>
                  <p className="text-[12px] text-muted">{c.reason}</p>
                </div>
                <button onClick={() => adopt(c)} className="text-brand text-[13px] font-bold shrink-0">采纳</button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {pending.length === 0 && reminders.filter((r) => r.status !== 'pending').length === 0 ? (
        <Empty icon={<Bell size={26} />} title="暂无提醒" desc="AI 会根据你的记忆、目标和健康数据，主动提醒你重要的事。" action="新建提醒" onAction={() => navigate('/chat')} />
      ) : (
        <div className="space-y-3">
          {reminders.map((r) => (
            <Card key={r.id} className={r.status === 'done' ? 'opacity-55' : ''}>
              <button onClick={() => navigate(`/reminders/${r.id}`)} className="w-full text-left">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full bg-lavender flex items-center justify-center text-brand shrink-0"><Bell size={17} /></div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[15px] font-extrabold leading-6">{r.title}</p>
                    <p className="text-[13px] text-muted mt-1">为什么：{r.reason}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <Pill label={r.source} />
                      {r.followUp && <span className="text-[11px] text-green">AI 持续跟进</span>}
                    </div>
                    {r.action && <p className="text-[13px] text-brand mt-2">→ {r.action}</p>}
                  </div>
                </div>
              </button>
              {r.status === 'pending' && (
                <div className="flex gap-2 mt-3 pt-3 border-t border-line">
                  <button onClick={() => navigate('/time/day')} className="flex-1 h-9 rounded-full btn-gradient text-white text-[13px] font-bold">帮我安排</button>
                  <button onClick={() => snooze(r.id)} className="flex-1 h-9 rounded-full bg-[#f4f4f7] text-[13px] font-semibold flex items-center justify-center gap-1"><Clock size={15} />稍后</button>
                  <button onClick={() => done(r.id)} className="flex-1 h-9 rounded-full bg-[#e7f8f1] text-green text-[13px] font-semibold flex items-center justify-center gap-1"><Check size={15} />已完成</button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
