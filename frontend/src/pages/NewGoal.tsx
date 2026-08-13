import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { Card, PrimaryButton, AiOrb } from '../components/ui';
import { api } from '../lib/api';

export default function NewGoal() {
  const navigate = useNavigate();
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);

  async function create() {
    if (!text.trim() || loading) return;
    setLoading(true);
    const res = await api.post<any>('/goals', { text });
    setLoading(false);
    // 创建后直接跳到计划页，让用户看到 AI 自动拆解并排好的计划
    navigate('/time');
  }

  return (
    <div className="max-w-2xl mx-auto px-5 pb-28 pt-5">
      <div className="flex items-center gap-3 mb-4">
        <button onClick={() => navigate(-1)} className="text-muted"><ArrowLeft size={22} /></button>
        <h1 className="text-[26px] font-black">新建目标</h1>
        <AiOrb size={44} className="ml-auto" />
      </div>

      <Card>
        <p className="text-[13px] font-bold text-muted">告诉 AI 你想达成什么</p>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="例如：三个月减重 10 公斤 / 完成产品上线 / 学好英语 / 每周陪家人…"
          className="w-full mt-3 text-[20px] font-extrabold leading-8 outline-none resize-none min-h-[110px] bg-transparent"
          rows={3}
        />
      </Card>

      <p className="text-[13px] text-muted mt-4 leading-6">AI 会自动帮你补全：为什么做、截止时间、衡量标准、关键结果、阶段、每周投入、风险、最小可执行动作。</p>

      <div className="mt-6">
        <PrimaryButton label={loading ? 'AI 正在拆解并排计划…' : '让 AI 生成完整目标 →'} onClick={create} disabled={!text.trim() || loading} icon={<Sparkles size={18} />} className="w-full" />
      </div>
    </div>
  );
}
