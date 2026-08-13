import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { Card, PrimaryButton, AiOrb } from '../components/ui';
import { api } from '../lib/api';

const examples = ['最近总是疲惫，工作效率下降，该怎么调整？', '项目总是延期，怎么管理更靠谱？', '想转行做 AI 产品，我该怎么规划？', '和家人的沟通越来越少，怎么改善？'];

export default function NewSolve() {
  const navigate = useNavigate();
  const location = useLocation();
  const [problem, setProblem] = useState((location.state as any)?.example || '');
  const [context, setContext] = useState('');
  const [loading, setLoading] = useState(false);

  async function create() {
    if (!problem.trim() || loading) return;
    setLoading(true);
    const c = await api.post<any>('/solve', { problem, context });
    setLoading(false);
    navigate(`/solve/${c.id}`);
  }

  return (
    <div className="max-w-2xl mx-auto px-5 pb-28 pt-5">
      <div className="flex items-center gap-3 mb-4">
        <button onClick={() => navigate(-1)} className="text-muted"><ArrowLeft size={22} /></button>
        <h1 className="text-[26px] font-black">提交难题</h1>
        <AiOrb size={44} className="ml-auto" />
      </div>

      <Card>
        <p className="text-[13px] font-bold text-muted">描述你的难题</p>
        <textarea
          value={problem}
          onChange={(e) => setProblem(e.target.value)}
          placeholder="把困扰你的事情告诉我…"
          className="w-full mt-3 text-[18px] font-extrabold leading-8 outline-none resize-none min-h-[100px] bg-transparent"
          rows={3}
        />
        <div className="border-t border-line pt-3 mt-2">
          <p className="text-[12px] text-muted mb-1">补充背景（可选）</p>
          <textarea value={context} onChange={(e) => setContext(e.target.value)} placeholder="相关的目标、时间、限制条件…" className="w-full bg-[#f4f4f7] rounded-lg px-3 py-2 text-[13px] outline-none resize-none" rows={2} />
        </div>
      </Card>

      <p className="text-[13px] text-muted mt-4 leading-6">AI 会自动识别问题结构、匹配专业智能体，并行分析后给你统一的诊断、方案与行动步骤。</p>

      <div className="mt-3 space-y-2">
        {examples.map((e) => (
          <button key={e} onClick={() => setProblem(e)} className="w-full text-left bg-card border border-line rounded-lg px-4 py-3 text-[13px] text-muted hover:border-brand/40 hover:text-brand transition-colors">{e}</button>
        ))}
      </div>

      <div className="mt-5">
        <PrimaryButton label={loading ? 'AI 正在分析…' : '交给 AI 解决 →'} onClick={create} disabled={!problem.trim() || loading} icon={<Sparkles size={18} />} className="w-full" />
      </div>
    </div>
  );
}
