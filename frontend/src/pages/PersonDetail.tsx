import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Cake, Gift, Clock, MessageCircle, Calendar, Sparkles } from 'lucide-react';
import { Card, SectionTitle, Pill, AiOrb, PrimaryButton } from '../components/ui';
import { api } from '../lib/api';
import type { Person } from '../lib/types';

export default function PersonDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [p, setP] = useState<Person | null>(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<Partial<Person>>({});

  useEffect(() => { if (id) api.get<Person>(`/persons/${id}`).then(setP).catch(() => {}); }, [id]);

  async function save() {
    await api.put(`/persons/${id}`, form);
    setP({ ...p!, ...form });
    setEditing(false);
  }
  function edit(k: string, v: string) { setForm((f) => ({ ...f, [k]: v })); }

  if (!p) return <div className="max-w-2xl mx-auto px-5 py-10"><div className="flex justify-center"><div className="w-8 h-8 rounded-full border-[3px] border-lavender border-t-brand animate-spin" /></div></div>;

  return (
    <div className="max-w-2xl mx-auto px-5 pb-28 pt-5">
      <div className="flex items-center gap-3 mb-4">
        <button onClick={() => navigate(-1)} className="text-muted"><ArrowLeft size={22} /></button>
        <h1 className="text-[24px] font-black flex-1">{p.name}</h1>
        <button onClick={() => { setEditing((e) => !e); setForm(p); }} className="text-brand text-[14px] font-bold">{editing ? '取消' : '编辑'}</button>
      </div>

      {/* 人物档案 */}
      <Card className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-lavender flex items-center justify-center text-[26px] font-black text-brand shrink-0">{p.name?.slice(0, 1)}</div>
        <div>
          <div className="flex items-center gap-2">
            <p className="text-[18px] font-black">{p.name}</p>
            <Pill label={p.relation} />
          </div>
          {p.birthday && <p className="text-[12px] text-muted mt-1">🎂 {p.birthday}</p>}
          {p.since && <p className="text-[12px] text-muted mt-0.5">认识于 {p.since}</p>}
        </div>
      </Card>

      {/* 重要日期 */}
      {(p.birthday || p.anniversary) && (
        <Card className="mt-3">
          <SectionTitle title="重要日期" />
          <div className="flex gap-3">
            {p.birthday && <div className="flex-1 bg-lavender rounded-lg p-3 text-center"><Cake size={18} className="text-brand mx-auto" /><p className="text-[13px] font-bold mt-1.5">生日</p><p className="text-[12px] text-muted">{p.birthday}</p></div>}
            {p.anniversary && <div className="flex-1 bg-[#e7f8f1] rounded-lg p-3 text-center"><Gift size={18} className="text-green mx-auto" /><p className="text-[13px] font-bold mt-1.5">纪念日</p><p className="text-[12px] text-muted">{p.anniversary}</p></div>}
          </div>
        </Card>
      )}

      {editing ? (
        <Card className="mt-3 space-y-3">
          <SectionTitle title="编辑档案" />
          {[['relation', '关系'], ['since', '认识时间'], ['birthday', '生日'], ['anniversary', '纪念日'], ['preferences', '对方偏好'], ['quotes', '你说过关于TA的话'], ['commitments', '待兑现承诺'], ['notes', '备注']].map(([k, label]) => (
            <div key={k}>
              <p className="text-[12px] text-muted mb-1">{label}</p>
              <input value={(form as any)[k] || ''} onChange={(e) => edit(k, e.target.value)} className="w-full bg-[#f4f4f7] rounded-lg px-3 py-2 text-[14px] outline-none" />
            </div>
          ))}
          <PrimaryButton label="保存" onClick={save} className="w-full" />
        </Card>
      ) : (
        <>
          {p.preferences && <InfoCard icon={<Clock size={16} />} label="对方偏好" value={p.preferences} color="#3b82f6" />}
          {p.quotes && <InfoCard icon={<MessageCircle size={16} />} label="你说过的话" value={p.quotes} color="#14b8a6" />}
          {p.commitments && <InfoCard icon={<Gift size={16} />} label="待兑现承诺" value={p.commitments} color="#f43f5e" />}
          {p.recentInteractions && <InfoCard icon={<Clock size={16} />} label="最近互动" value={p.recentInteractions} color="#10b981" />}
          {p.notes && <InfoCard icon={<MessageCircle size={16} />} label="备注" value={p.notes} color="#0d9488" />}
        </>
      )}

      {/* AI 建议 */}
      <Card className="mt-3 border-brand/15 bg-gradient-to-br from-lavender/50 to-white">
        <div className="flex items-center gap-3">
          <AiOrb size={38} className="shrink-0" />
          <div className="flex-1">
            <p className="text-[14px] font-bold flex items-center gap-1.5"><Sparkles size={14} className="text-brand" />AI 的建议</p>
            <p className="text-[13px] text-muted leading-6 mt-1">{p.suggestions || '多和 TA 保持联系，重要日期我会提前提醒你。'}</p>
          </div>
        </div>
        <button onClick={() => navigate('/time/day')} className="w-full h-11 rounded-full bg-white border border-brand/30 text-brand font-bold text-[14px] mt-3 flex items-center justify-center gap-1.5"><Calendar size={16} />为 TA 安排时间</button>
      </Card>
    </div>
  );
}

function InfoCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: string; color: string }) {
  return (
    <Card className="mt-3">
      <p className="text-[12px] font-bold flex items-center gap-1.5" style={{ color }}>{icon}{label}</p>
      <p className="text-[14px] leading-6 mt-2">{value}</p>
    </Card>
  );
}
