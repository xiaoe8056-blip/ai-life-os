import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { Card, SectionTitle } from '../components/ui';
import { api } from '../lib/api';

const scopes = [
  { key: 'health', label: '健康数据', desc: '睡眠、步数、心率、运动、体重等' },
  { key: 'calendar', label: '日历', desc: '读取日程以优化时间安排' },
  { key: 'external', label: '外部操作', desc: '发送消息、支付、预约等（需逐次确认）' },
  { key: 'location', label: '位置信息', desc: '用于旅行、家庭等场景（可选）' },
];

export default function Privacy() {
  const navigate = useNavigate();
  const [consents, setConsents] = useState<any[]>([]);

  useEffect(() => { api.get('/consents').then(setConsents).catch(() => {}); }, []);

  async function toggle(scope: string, granted: boolean) {
    const r = await api.put('/consents', { scope, granted });
    setConsents(r);
  }

  function isGranted(scope: string) {
    return consents.find((c) => c.scope === scope)?.granted ?? false;
  }

  return (
    <div className="max-w-2xl mx-auto px-5 pb-28 pt-5">
      <div className="flex items-center gap-3 mb-4">
        <button onClick={() => navigate(-1)} className="text-muted"><ArrowLeft size={22} /></button>
        <h1 className="text-[24px] font-black">隐私与权限</h1>
      </div>

      <Card className="mb-4">
        <div className="flex items-center gap-3">
          <ShieldCheck size={22} className="text-green" />
          <p className="text-[13px] text-muted leading-6 flex-1">你随时可以查看、修改、删除 AI 记住的任何信息，也可以设置某类内容不记忆。</p>
        </div>
      </Card>

      {scopes.map((s) => (
        <Card key={s.key} className="mb-2.5">
          <SectionTitle title={s.label} />
          <p className="text-[13px] text-muted">{s.desc}</p>
          <div className="flex justify-end mt-3">
            <button
              onClick={() => toggle(s.key, !isGranted(s.key))}
              className={`w-12 h-7 rounded-full relative transition-colors ${isGranted(s.key) ? 'bg-brand' : 'bg-[#d9d6f0]'}`}
            >
              <span className={`absolute top-0.5 w-6 h-6 rounded-full bg-white shadow transition-all ${isGranted(s.key) ? 'left-[22px]' : 'left-0.5'}`} />
            </button>
          </div>
        </Card>
      ))}

      <Card className="mt-3">
        <SectionTitle title="专业边界" />
        <p className="text-[13px] text-muted leading-6">医疗、心理、法律、投资等高风险领域，AI 只提供信息整理与参考，不冒充专业诊断或保证结果。高风险投资建议设有严格边界。</p>
      </Card>
    </div>
  );
}
