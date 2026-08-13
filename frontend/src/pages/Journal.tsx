import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, Send } from 'lucide-react';
import { Card, SectionTitle, PageHeader, Pill, AiOrb } from '../components/ui';
import { api } from '../lib/api';
import { timeAgo } from '../lib/utils';

const MOODS = ['😄 很好', '🙂 不错', '😐 一般', '😔 低落'];

export default function Journal() {
  const navigate = useNavigate();
  const [text, setText] = useState('');
  const [mood, setMood] = useState('不错');
  const [busy, setBusy] = useState(false);
  const [journals, setJournals] = useState<any[]>([]);
  const [themes, setThemes] = useState<any[]>([]);

  useEffect(() => {
    api.get('/journal').then((d) => { setJournals(d.recent || []); setThemes(d.themes || []); }).catch(() => {});
  }, []);

  async function submit() {
    const t = text.trim();
    if (!t || busy) return;
    setText('');
    setBusy(true);
    const j = await api.post('/journal', { mood, text: t });
    setJournals((prev) => [j, ...prev]);
    setBusy(false);
    const d = await api.get('/journal');
    setThemes(d.themes || []);
  }

  return (
    <div className="max-w-2xl mx-auto px-5 pb-28 pt-5">
      <PageHeader title="情绪日记" subtitle="AI 陪你聊聊天，温柔地倾听你" />

      {/* 情绪选择 + 输入 */}
      <Card>
        <div className="flex gap-2 mb-3">
          {MOODS.map((m) => (
            <button key={m} onClick={() => setMood(m.split(' ')[1])} className={`flex-1 py-2 rounded-xl text-center transition-colors ${mood === m.split(' ')[1] ? 'bg-lavender' : 'hover:bg-[#fafafd]'}`}>
              <span className="text-[20px]">{m.split(' ')[0]}</span>
            </button>
          ))}
        </div>
        <div className="flex items-start gap-3">
          <AiOrb size={44} className="shrink-0" />
          <div className="flex-1">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="此刻的心情、今天发生的事… 想说什么都可以"
              className="w-full bg-[#fafafd] rounded-xl px-4 py-3 text-[14px] outline-none resize-none min-h-[90px]"
              rows={3}
            />
            <div className="flex justify-end mt-2">
              <button onClick={submit} disabled={!text.trim() || busy} className="btn-gradient text-white rounded-full px-5 py-2.5 text-[13px] font-bold disabled:opacity-40 flex items-center gap-1.5">
                <Send size={15} />{busy ? '倾听中…' : '倾诉'}
              </button>
            </div>
          </div>
        </div>
      </Card>

      {/* 情绪主题趋势 */}
      {themes.length > 0 && (
        <Card className="mt-3">
          <SectionTitle title="最近的情绪主题" />
          <div className="flex flex-wrap gap-2">
            {themes.map((t) => <Pill key={t.theme} label={`#${t.theme} · ${t.count}`} />)}
          </div>
        </Card>
      )}

      {/* 情绪日记时间线 */}
      <div className="mt-4 space-y-3">
        {journals.length === 0 && (
          <Card className="text-center py-12 text-muted text-[14px]">写下第一段心情，AI 会温柔地回应你。</Card>
        )}
        {journals.map((j) => (
          <Card key={j.id}>
            <div className="flex items-start gap-3">
              <AiOrb size={38} className="shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[12px] text-muted">{j.mood}</span>
                  <span className="text-[11px] text-muted ml-auto">{timeAgo(j.createdAt)}</span>
                </div>
                <p className="text-[13px] text-muted leading-5 mt-1.5">「{j.text}」</p>
                <p className="text-[14px] text-ink leading-6 mt-2">{j.reply}</p>
                {j.reflection && <p className="text-[13px] text-brand mt-2 flex items-start gap-1"><Heart size={14} className="mt-0.5 shrink-0" />{j.reflection}</p>}
                {j.themes?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">{j.themes.map((t: string) => <Pill key={t} label={`#${t}`} />)}</div>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
