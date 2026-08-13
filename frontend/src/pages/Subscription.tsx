import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Crown, Check } from 'lucide-react';
import { Card, SectionTitle, PrimaryButton } from '../components/ui';

const features = [
  '全部核心能力：时间、目标、提醒、碎片、记忆',
  'AI 解决 · 多专家协同',
  '长期记忆与 Personal Brain',
  '学习成长与知识库',
  '健康管理与冥想',
  '数据导出与删除',
];

export default function Subscription() {
  const navigate = useNavigate();

  return (
    <div className="max-w-2xl mx-auto px-5 pb-28 pt-5">
      <div className="flex items-center gap-3 mb-4">
        <button onClick={() => navigate(-1)} className="text-muted"><ArrowLeft size={22} /></button>
        <h1 className="text-[24px] font-black">订阅</h1>
      </div>

      <Card className="text-center py-8 bg-gradient-to-br from-lavender/60 to-white border-brand/10">
        <div className="w-14 h-14 rounded-2xl btn-gradient mx-auto flex items-center justify-center text-white"><Crown size={26} /></div>
        <h2 className="text-[20px] font-black mt-4">当前：开发者体验版</h2>
        <p className="text-[13px] text-muted mt-2">完整功能免费开放，用于产品验证与体验。</p>
        <div className="text-left mt-6 space-y-2.5">
          {features.map((f) => (
            <p key={f} className="flex items-center gap-2 text-[14px]"><Check size={16} className="text-green" />{f}</p>
          ))}
        </div>
      </Card>

      <Card className="mt-3">
        <SectionTitle title="用量" />
        <div className="space-y-3">
          {[['AI 对话', '不限'], ['碎片解析', '不限'], ['AI 解决案例', '不限'], ['长期记忆', '不限']].map(([k, v]) => (
            <div key={k} className="flex justify-between text-[14px]"><span className="text-muted">{k}</span><span className="font-bold">{v}</span></div>
          ))}
        </div>
      </Card>
    </div>
  );
}
