import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, Moon, Footprints, Activity, Droplets, Weight, Smile, Plus } from 'lucide-react';
import { Card, SectionTitle, PageHeader, MiniStat, PrimaryButton, Pill } from '../components/ui';
import { api } from '../lib/api';
import type { HealthRecord, MoodRecord } from '../lib/types';

const metrics = [
  { key: 'sleep', label: '睡眠(小时)', icon: Moon, color: '#14b8a6', unit: 'h' },
  { key: 'steps', label: '步数', icon: Footprints, color: '#3b82f6', unit: '步' },
  { key: 'heart', label: '心率', icon: Activity, color: '#f43f5e', unit: 'bpm' },
  { key: 'weight', label: '体重', icon: Weight, color: '#f59e0b', unit: 'kg' },
  { key: 'water', label: '饮水', icon: Droplets, color: '#10b981', unit: '杯' },
];

export default function Health() {
  const navigate = useNavigate();
  const [records, setRecords] = useState<HealthRecord[]>([]);
  const [moods, setMoods] = useState<MoodRecord[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [metric, setMetric] = useState('sleep');
  const [value, setValue] = useState('');
  const [journalText, setJournalText] = useState('');
  const [journals, setJournals] = useState<any[]>([]);
  const [journalBusy, setJournalBusy] = useState(false);

  useEffect(() => {
    api.get<HealthRecord[]>('/health-records').then(setRecords).catch(() => {});
    api.get<MoodRecord[]>('/moods').then(setMoods).catch(() => {});
    api.get('/journal').then((d) => setJournals(d.recent || [])).catch(() => {});
  }, []);

  async function submitJournal() {
    const text = journalText.trim();
    if (!text || journalBusy) return;
    setJournalText('');
    setJournalBusy(true);
    const j = await api.post('/journal', { mood: '记录', text });
    setJournals((prev) => [j, ...prev]);
    setJournalBusy(false);
  }

  async function add() {
    const v = parseFloat(value);
    if (isNaN(v)) return;
    await api.post('/health-records', { metric, value: v });
    const r = await api.get<HealthRecord[]>('/health-records');
    setRecords(r);
    setValue('');
    setShowForm(false);
  }
  async function mood(m: string) {
    await api.post('/moods', { value: m });
    const r = await api.get<MoodRecord[]>('/moods');
    setMoods(r);
  }

  const latest = (k: string) => [...records].reverse().find((r) => r.metric === k)?.value ?? '—';

  return (
    <div className="max-w-2xl mx-auto px-5 pb-28 pt-5">
      <PageHeader title="健康中心" subtitle="记录身心状态，AI 会据此调整你的计划" />

      {/* 状态摘要 */}
      <div className="grid grid-cols-3 gap-2.5">
        {metrics.map((m) => (
          <MiniStat key={m.key} label={m.label} value={`${latest(m.key)}${m.unit}`} color={m.color} />
        ))}
      </div>

      {/* 心情 */}
      <Card className="mt-3">
        <SectionTitle title="今日心情" />
        <div className="flex justify-between">
          {['😄 很好', '🙂 不错', '😐 一般', '😔 低落'].map((m) => (
            <button key={m} onClick={() => mood(m.split(' ')[1])} className="flex-1 text-center py-3 rounded-lg hover:bg-lavender transition-colors">
              <span className="text-[22px]">{m.split(' ')[0]}</span>
              <p className="text-[11px] text-muted mt-1">{m.split(' ')[1]}</p>
            </button>
          ))}
        </div>
        {moods.length > 0 && <p className="text-[12px] text-muted mt-2 text-center">最近心情：{moods[moods.length - 1].value}</p>}
      </Card>

      {/* AI 情绪日记 */}
      <Card className="mt-3">
        <SectionTitle title="AI 情绪日记" />
        <p className="text-[13px] text-muted mb-3">写下此刻的心情或发生的事，我会温柔地倾听你。</p>
        <div className="flex gap-2">
          <input value={journalText} onChange={(e) => setJournalText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submitJournal()} placeholder="今天感觉怎么样？" className="flex-1 bg-[#f4f4f7] rounded-full px-4 py-2.5 text-[14px] outline-none" />
          <button onClick={submitJournal} disabled={!journalText.trim() || journalBusy} className="btn-gradient text-white rounded-full px-5 text-[13px] font-bold disabled:opacity-40">{journalBusy ? '倾听中…' : '倾诉'}</button>
        </div>
        {journals.length > 0 && (
          <div className="mt-4 space-y-3">
            {journals.slice(0, 3).map((j, i) => (
              <div key={j.id || i} className="bg-lavender/50 rounded-xl p-3.5">
                <p className="text-[13px] text-muted leading-5">「{j.text}」</p>
                <p className="text-[14px] text-ink leading-6 mt-2">{j.reply}</p>
                {j.reflection && <p className="text-[13px] text-brand mt-2">💭 {j.reflection}</p>}
                {j.themes?.length > 0 && <div className="flex flex-wrap gap-1.5 mt-2">{j.themes.map((t: string) => <Pill key={t} label={`#${t}`} />)}</div>}
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* AI 建议 */}
      <Card className="mt-3 border-brand/15 bg-gradient-to-br from-lavender/50 to-white">
        <p className="text-[14px] font-bold">💡 AI 健康建议</p>
        <p className="text-[13px] text-muted leading-6 mt-2">
          {latest('sleep') !== '—' && Number(latest('sleep')) < 7
            ? '最近睡眠不足，我已建议把高强度运动调整到晚上，并为你预留更多恢复时间。'
            : '保持规律作息，适当运动和补水。AI 会根据你的状态自动调整日程安排。'}
        </p>
        <div className="flex gap-2 mt-3">
          <button onClick={() => navigate('/meditation')} className="flex-1 h-11 rounded-full btn-gradient text-white text-[13px] font-bold">去冥想</button>
          <button onClick={() => setShowForm((v) => !v)} className="flex-1 h-11 rounded-full bg-white border border-brand/30 text-brand text-[13px] font-bold flex items-center justify-center gap-1"><Plus size={15} />记录数据</button>
        </div>
      </Card>

      {showForm && (
        <Card className="mt-3">
          <SectionTitle title="记录健康数据" />
          <div className="flex gap-2 flex-wrap mb-3">
            {metrics.map((m) => (
              <button key={m.key} onClick={() => setMetric(m.key)} className={`px-3 py-1.5 rounded-full text-[13px] font-semibold ${metric === m.key ? 'bg-brand text-white' : 'bg-[#f4f4f7] text-[#555b70]'}`}>{m.label}</button>
            ))}
          </div>
          <div className="flex gap-2">
            <input value={value} onChange={(e) => setValue(e.target.value)} type="number" placeholder="数值" className="flex-1 bg-[#f4f4f7] rounded-full px-4 py-2.5 text-[14px] outline-none" />
            <button onClick={add} className="btn-gradient text-white rounded-full px-5 text-[14px] font-bold">保存</button>
          </div>
        </Card>
      )}
    </div>
  );
}
