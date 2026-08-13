import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck, Sparkles, Heart, Check, ArrowRight, ArrowLeft,
  Dumbbell, BookOpen, TrendingUp, Wallet, Users, Timer, Clock, Hourglass,
  Moon, Briefcase, MessagesSquare, CloudRain, Sunrise, Shuffle, Sprout,
  UserPlus, Sun, Minus, Zap, Mountain, Laugh, Calendar, Target, Activity, Laptop,
  Mic, Image as ImageIcon, Link as LinkIcon, FileText, Flag, RefreshCcw,
} from 'lucide-react';
import { AiOrb, PrimaryButton, Card, ChoiceCard } from '../components/ui';
import { api } from '../lib/api';
import { useApp } from '../lib/store';
import { cn } from '../lib/utils';

/* ---------------- 开场引导插画页 ---------------- */
const INTRO = [
  {
    title: '你的 AI 生活系统',
    desc: '它懂你、记住你、替你操心，越用越了解你',
    illu: (
      <div className="relative w-48 h-48 mx-auto">
        <AiOrb size={120} className="mx-auto animate-float" />
        {[[Target, '目标', '-left-2 top-2', '#0d9488'], [Clock, '习惯', '-right-1 top-10', '#3b82f6'], [Users, '重要的人', 'left-4 bottom-0', '#f43f5e']].map(([Icon, t, pos, c]: any, i) => (
          <div key={i} className={cn('absolute bg-white rounded-2xl shadow-float px-2.5 py-2 flex items-center gap-1.5', pos)}>
            <span className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: `${c}18`, color: c }}><Icon size={16} /></span>
            <span className="text-[12px] font-semibold text-ink">{t}</span>
          </div>
        ))}
      </div>
    ),
  },
  {
    title: '时间，替你操心',
    desc: '目标 → 计划 → 提醒 → 复盘，自动帮你理顺每一天',
    illu: (
      <div className="w-56 mx-auto">
        {[
          [Target, '目标', '#0d9488'],
          [Calendar, '计划', '#3b82f6'],
          [RefreshCcw, '复盘', '#10b981'],
        ].map(([Icon, t, c]: any, i) => (
          <div key={i} className="flex items-center gap-3">
            <span className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-card" style={{ background: `${c}18`, color: c }}><Icon size={22} /></span>
            <div className="flex-1 bg-white rounded-2xl shadow-card px-4 py-3">
              <p className="text-[14px] font-bold text-ink">{t}</p>
              <p className="text-[11px] text-muted">{['把大目标拆成每天的行动', 'AI 自动排时间块、留休息', '晚上复盘，明天更高效'][i]}</p>
            </div>
          </div>
        ))}
      </div>
    ),
  },
  {
    title: 'AI秘书，自动整理',
    desc: '语音、图片、链接、文字丢进来，AI 帮你提炼成待办和记忆',
    illu: (
      <div className="grid grid-cols-2 gap-3 w-56 mx-auto">
        {[[Mic, '语音', '#0d9488'], [ImageIcon, '图片', '#3b82f6'], [LinkIcon, '链接', '#10b981'], [FileText, '文字', '#f59e0b']].map(([Icon, t, c]: any) => (
          <div key={t} className="bg-white rounded-2xl shadow-card py-4 flex flex-col items-center gap-2">
            <span className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: `${c}18`, color: c }}><Icon size={22} /></span>
            <span className="text-[13px] font-semibold text-ink">{t}</span>
          </div>
        ))}
      </div>
    ),
  },
  {
    title: '难题交给专家智囊团',
    desc: '工作、健康、关系、财务… 多位专家协同，给你可执行的方案',
    illu: (
      <div className="flex items-center justify-center gap-2.5 w-56 mx-auto">
        {[[Briefcase, '工作', '#0d9488'], [Heart, '健康', '#f43f5e'], [Clock, '时间', '#3b82f6'], [Moon, '心理', '#14b8a6']].map(([Icon, t, c]: any, i) => (
          <div key={t} className="flex flex-col items-center gap-1.5">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-float" style={{ background: `linear-gradient(135deg, ${c}, ${c}cc)`, marginTop: i % 2 ? 12 : 0 }}>
              <Icon size={24} color="#fff" />
            </div>
            <span className="text-[11px] font-semibold text-muted">{t}</span>
          </div>
        ))}
      </div>
    ),
  },
];

interface Option { label: string; icon: any; color: string }
interface Step { key: string; title: string; desc?: string; type: 'text' | 'multi' | 'single'; options?: Option[] }

const STEPS: Step[] = [
  { key: 'name', title: '我该怎么称呼你？', desc: '用你的名字或昵称', type: 'text' },
  { key: 'goals', title: '最近最想改变什么？', desc: '选 1～3 个最想达成的', type: 'multi', options: [
    { label: '健康减肥', icon: Dumbbell, color: '#10b981' },
    { label: '学好技能', icon: BookOpen, color: '#3b82f6' },
    { label: '事业提升', icon: TrendingUp, color: '#0d9488' },
    { label: '存钱理财', icon: Wallet, color: '#f59e0b' },
    { label: '陪伴家人', icon: Users, color: '#f43f5e' },
    { label: '时间效率', icon: Timer, color: '#14b8a6' },
  ] },
  { key: 'pressures', title: '现在最让你心累的是什么？', desc: '可多选，不想说可跳过', type: 'multi', options: [
    { label: '时间不够', icon: Clock, color: '#3b82f6' },
    { label: '总是拖延', icon: Hourglass, color: '#f59e0b' },
    { label: '睡眠不好', icon: Moon, color: '#14b8a6' },
    { label: '工作压力', icon: Briefcase, color: '#0d9488' },
    { label: '关系沟通', icon: MessagesSquare, color: '#f43f5e' },
    { label: '焦虑内耗', icon: CloudRain, color: '#3b82f6' },
  ] },
  { key: 'schedule', title: '你的作息更接近哪种？', type: 'single', options: [
    { label: '早睡早起', icon: Sunrise, color: '#f59e0b' },
    { label: '晚睡晚起', icon: Moon, color: '#14b8a6' },
    { label: '不太规律', icon: Shuffle, color: '#3b82f6' },
  ] },
  { key: 'importantDomains', title: '你最看重什么？', desc: '可多选', type: 'multi', options: [
    { label: '家人', icon: Users, color: '#f43f5e' },
    { label: '健康', icon: Heart, color: '#10b981' },
    { label: '事业', icon: Briefcase, color: '#0d9488' },
    { label: '学习成长', icon: Sprout, color: '#10b981' },
    { label: '朋友', icon: UserPlus, color: '#3b82f6' },
    { label: '财务自由', icon: Wallet, color: '#f59e0b' },
  ] },
  { key: 'communicationStyle', title: '希望我怎样陪你？', type: 'single', options: [
    { label: '温暖', icon: Sun, color: '#f59e0b' },
    { label: '简洁', icon: Minus, color: '#3b82f6' },
    { label: '高效', icon: Zap, color: '#0d9488' },
    { label: '严格', icon: Mountain, color: '#14b8a6' },
    { label: '幽默', icon: Laugh, color: '#f43f5e' },
  ] },
  { key: 'helpScope', title: '希望我在哪些方面帮你？', desc: '可多选', type: 'multi', options: [
    { label: '时间管理', icon: Calendar, color: '#0d9488' },
    { label: '目标达成', icon: Target, color: '#f59e0b' },
    { label: '健康', icon: Activity, color: '#10b981' },
    { label: '学习', icon: BookOpen, color: '#3b82f6' },
    { label: '工作', icon: Laptop, color: '#14b8a6' },
    { label: '关系', icon: Heart, color: '#f43f5e' },
    { label: '财务整理', icon: Wallet, color: '#f59e0b' },
  ] },
];

const SCHEDULE_MAP: Record<string, string> = { '早睡早起': '07:00 起床，23:00 休息', '晚睡晚起': '09:00 起床，24:00 休息', '不太规律': '作息不规律' };

export default function Onboarding() {
  const navigate = useNavigate();
  const setProfile = useApp((s) => s.setProfile);
  const [phase, setPhase] = useState<'intro' | 'step' | 'summary'>('intro');
  const [introIdx, setIntroIdx] = useState(0);
  const [idx, setIdx] = useState(0);
  const [collected, setCollected] = useState<Record<string, any>>({});
  const [multi, setMulti] = useState<string[]>([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [understanding, setUnderstanding] = useState<any>(null);

  const step = STEPS[idx];
  const isLast = idx === STEPS.length - 1;

  function next() {
    if (isLast) { finish(); return; }
    setIdx((i) => i + 1);
    setMulti([]);
    setText('');
  }
  function back() { if (idx > 0) { setIdx((i) => i - 1); setMulti([]); setText(''); } }
  function selectMulti(label: string) { setMulti((prev) => (prev.includes(label) ? prev.filter((x) => x !== label) : [...prev, label])); }
  function selectSingle(label: string) { setCollected((c) => ({ ...c, [step.key]: label })); setTimeout(next, 200); }
  function submitText() { if (!text.trim()) return; setCollected((c) => ({ ...c, [step.key]: text.trim() })); setText(''); next(); }
  function submitMulti() { if (multi.length) setCollected((c) => ({ ...c, [step.key]: multi })); next(); }

  async function finish() {
    const final = { ...collected };
    if (multi.length) final[step.key] = multi;
    if (final.schedule) final.schedule = SCHEDULE_MAP[final.schedule] || final.schedule;
    setLoading(true);
    await api.post('/onboard/complete', { collected: final });
    const boot = await api.get<any>('/bootstrap');
    setUnderstanding(boot);
    setLoading(false);
    setPhase('summary');
  }

  async function skip() {
    await api.post('/onboard/skip');
    const boot = await api.get<any>('/bootstrap');
    setProfile(boot.profile);
    navigate('/', { replace: true });
  }
  function enter() { if (understanding?.profile) setProfile(understanding.profile); navigate('/', { replace: true }); }

  /* ---------------- 开场引导 ---------------- */
  if (phase === 'intro') {
    const s = INTRO[introIdx];
    const isLastIntro = introIdx === INTRO.length - 1;
    return (
      <div className="min-h-screen bg-bg flex flex-col max-w-md mx-auto px-6 py-8">
        <div className="flex justify-between items-center">
          <span className="text-[13px] text-muted">{introIdx + 1} / {INTRO.length}</span>
          <button onClick={skip} className="text-muted text-[14px] px-2 py-1">跳过</button>
        </div>

        <div className="flex-1 flex flex-col justify-center items-center text-center">
          <div className="mb-6 animate-fade-in-up" key={introIdx}>{s.illu}</div>
          <h1 className="text-[26px] font-extrabold text-ink leading-tight tracking-tight">{s.title}</h1>
          <p className="text-[14px] text-muted mt-2.5 leading-6 max-w-xs">{s.desc}</p>
        </div>

        {/* 圆点指示器 */}
        <div className="flex justify-center gap-2 mb-6">
          {INTRO.map((_, i) => (
            <button key={i} onClick={() => setIntroIdx(i)} className={cn('h-2 rounded-full transition-all', i === introIdx ? 'w-6 bg-brand' : 'w-2 bg-[#d9d6ee]')} />
          ))}
        </div>

        <PrimaryButton
          label={isLastIntro ? '开始认识我' : '下一步'}
          onClick={() => (isLastIntro ? setPhase('step') : setIntroIdx((i) => i + 1))}
          icon={<ArrowRight size={18} />}
          className="w-full"
        />
        <p className="text-center text-[12px] text-muted mt-4 flex items-center justify-center gap-1">
          <ShieldCheck size={13} /> 你的信息仅你可见，可随时修改或删除
        </p>
      </div>
    );
  }

  /* ---------------- 完成摘要 ---------------- */
  if (phase === 'summary') {
    const p = understanding?.profile;
    return (
      <div className="min-h-screen bg-bg px-6 py-8 max-w-md mx-auto flex flex-col">
        <div className="text-center">
          <AiOrb size={84} className="mx-auto" />
          <h1 className="text-[24px] font-extrabold mt-4 tracking-tight">我已经初步了解你了</h1>
          <p className="text-muted text-[13px] mt-1.5">之后会随着使用越来越懂你</p>
        </div>
        <Card className="mt-6 space-y-3">
          {[
            ['称呼', p?.nickname || p?.name],
            ['近期目标', (p?.goals || []).join('、') || '—'],
            ['看重的', (p?.importantDomains || []).join('、') || '—'],
            ['沟通风格', p?.communicationStyle || '温暖'],
          ].filter(([, v]) => v).map(([k, v]) => (
            <div key={k} className="flex gap-3">
              <span className="text-muted text-[13px] w-16 shrink-0">{k}</span>
              <span className="text-[14px] font-semibold text-ink leading-6">{v}</span>
            </div>
          ))}
        </Card>
        <p className="text-[13px] text-muted mt-4 leading-6">已为你准备好：今日建议 · 首个目标 · 首个计划 · 首个提醒</p>
        <div className="mt-auto pt-6">
          <PrimaryButton label="进入我的 AI 生活系统" onClick={enter} icon={<Check size={18} />} className="w-full" />
        </div>
      </div>
    );
  }

  /* ---------------- 选择步骤 ---------------- */
  const canNext = step.type === 'multi' ? multi.length > 0 : step.type === 'single' ? false : text.trim().length > 0;

  return (
    <div className="min-h-screen bg-bg flex flex-col max-w-md mx-auto px-6 py-6">
      <div className="flex items-center gap-3 mb-8">
        <button onClick={() => (idx === 0 ? setPhase('intro') : back())} className="text-muted p-1 -ml-1"><ArrowLeft size={20} /></button>
        <div className="flex-1 h-1.5 rounded-full bg-[#edeaf7] overflow-hidden">
          <div className="h-full bg-brand rounded-full transition-all duration-300" style={{ width: `${((idx + 1) / STEPS.length) * 100}%` }} />
        </div>
        <span className="text-[12px] text-muted">{idx + 1}/{STEPS.length}</span>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar animate-fade-in-up" key={idx}>
        <h2 className="text-[24px] font-extrabold text-ink leading-snug tracking-tight">{step.title}</h2>
        {step.desc && <p className="text-[13px] text-muted mt-1.5">{step.desc}</p>}

        {step.type === 'text' && (
          <div className="mt-6">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && submitText()}
              placeholder="输入你的名字或昵称"
              autoFocus
              className="w-full bg-card border border-line rounded-2xl px-4 py-4 text-[17px] font-semibold outline-none focus:border-brand shadow-card"
            />
          </div>
        )}

        {(step.type === 'multi' || step.type === 'single') && (
          <div className="grid grid-cols-2 gap-2.5 mt-6">
            {step.options!.map((o) => {
              const selected = step.type === 'multi' ? multi.includes(o.label) : collected[step.key] === o.label;
              return (
                <ChoiceCard
                  key={o.label}
                  label={o.label}
                  icon={<o.icon size={18} />}
                  color={o.color}
                  selected={selected}
                  onClick={() => (step.type === 'multi' ? selectMulti(o.label) : selectSingle(o.label))}
                />
              );
            })}
          </div>
        )}
      </div>

      <div className="pt-4">
        {step.type === 'multi' ? (
          <PrimaryButton label={isLast ? '完成' : '下一步'} onClick={submitMulti} disabled={!canNext} className="w-full" />
        ) : step.type === 'text' ? (
          <PrimaryButton label="下一步" onClick={submitText} disabled={!canNext} className="w-full" />
        ) : (
          <button onClick={next} className="w-full text-center text-muted text-[13px] py-2">跳过这一题 →</button>
        )}
        <button onClick={skip} className="w-full text-center text-muted/70 text-[12px] mt-2 py-1">全部跳过</button>
      </div>
    </div>
  );
}
