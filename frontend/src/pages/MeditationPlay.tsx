import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Play, Pause, Wind, Cloud, Moon, Heart, Target, Sparkles } from 'lucide-react';
import { Card, AiOrb, PrimaryButton } from '../components/ui';
import { api } from '../lib/api';

const iconMap: Record<string, any> = { wind: Wind, cloud: Cloud, moon: Moon, heart: Heart, target: Target, sparkles: Sparkles };

export default function MeditationPlay() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [m, setM] = useState<any>(null);
  const [running, setRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [before, setBefore] = useState('一般');
  const [after, setAfter] = useState('放松');
  const timer = useRef<any>(null);

  useEffect(() => {
    api.get('/meditations').then((list) => {
      const item = list.find((x: any) => x.id === id);
      if (item) { setM(item); setSecondsLeft(item.minutes * 60); }
    }).catch(() => {});
    return () => clearInterval(timer.current);
  }, [id]);

  useEffect(() => {
    if (running && secondsLeft > 0) {
      timer.current = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    } else if (secondsLeft === 0 && running) {
      setRunning(false);
    }
    return () => clearInterval(timer.current);
  }, [running, secondsLeft]);

  async function finish() {
    clearInterval(timer.current);
    setRunning(false);
    await api.post('/meditations/session', { type: m?.name, duration: m?.minutes, before, after });
    navigate('/meditation');
  }

  if (!m) return <div className="max-w-2xl mx-auto px-5 py-10"><div className="flex justify-center"><div className="w-8 h-8 rounded-full border-[3px] border-lavender border-t-brand animate-spin" /></div></div>;

  const Icon = iconMap[m.icon] || Sparkles;
  const mm = Math.floor(secondsLeft / 60);
  const ss = secondsLeft % 60;

  return (
    <div className="max-w-2xl mx-auto px-5 pb-10 pt-5 flex flex-col items-center min-h-screen">
      <div className="flex items-center gap-3 w-full mb-6">
        <button onClick={() => navigate(-1)} className="text-muted"><ArrowLeft size={22} /></button>
        <h1 className="text-[22px] font-black">{m.name}</h1>
      </div>

      <div className="flex flex-col items-center mt-6">
        <div className="relative">
          <div className="w-52 h-52 rounded-full flex items-center justify-center" style={{ background: `radial-gradient(circle, ${m.color}22, ${m.color}08)` }}>
            <AiOrb size={120} className="animate-breathe" />
          </div>
          <div className="absolute -bottom-2 -right-2 w-12 h-12 rounded-2xl flex items-center justify-center text-white" style={{ background: m.color }}><Icon size={22} /></div>
        </div>

        <p className="text-[30px] font-black mt-8 tabular-nums">{String(mm).padStart(2, '0')}:{String(ss).padStart(2, '0')}</p>
        <p className="text-muted text-[14px] mt-1">{running ? '跟随呼吸，放松身心…' : '准备好后开始'}</p>
      </div>

      <div className="mt-8 space-y-2.5 w-full max-w-xs">
        {(m.steps || []).map((s: string, i: number) => (
          <div key={i} className="flex items-center gap-3 bg-card border border-line rounded-full px-4 py-2.5">
            <span className="w-6 h-6 rounded-full bg-lavender text-brand text-[12px] font-bold flex items-center justify-center">{i + 1}</span>
            <span className="text-[14px] font-semibold">{s}</span>
          </div>
        ))}
      </div>

      <div className="mt-auto pt-10 w-full max-w-xs space-y-3">
        {!running && secondsLeft === m.minutes * 60 ? (
          <PrimaryButton label="开始冥想" onClick={() => setRunning(true)} icon={<Play size={18} />} className="w-full" />
        ) : secondsLeft > 0 ? (
          <PrimaryButton label={running ? '暂停' : '继续'} onClick={() => setRunning((r) => !r)} icon={running ? <Pause size={18} /> : <Play size={18} />} className="w-full" />
        ) : (
          <Card className="space-y-2.5">
            <p className="text-[14px] font-bold">冥想结束，记录一下状态吧</p>
            <div className="flex gap-2">
              <select value={before} onChange={(e) => setBefore(e.target.value)} className="flex-1 bg-[#f4f4f7] rounded-lg px-3 py-2 text-[13px] outline-none">
                {['一般', '紧张', '焦虑', '疲惫', '平静'].map((x) => <option key={x}>{x}</option>)}
              </select>
              <span className="text-muted">→</span>
              <select value={after} onChange={(e) => setAfter(e.target.value)} className="flex-1 bg-[#f4f4f7] rounded-lg px-3 py-2 text-[13px] outline-none">
                {['放松', '平静', '清醒', '有能量', '困倦'].map((x) => <option key={x}>{x}</option>)}
              </select>
            </div>
            <PrimaryButton label="完成并记录" onClick={finish} className="w-full" />
          </Card>
        )}
      </div>
    </div>
  );
}
