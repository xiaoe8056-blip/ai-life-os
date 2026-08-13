import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Watch, Calendar, Link as LinkIcon, Plus } from 'lucide-react';
import { Card, SectionTitle, PrimaryButton } from '../components/ui';

export default function Devices() {
  const navigate = useNavigate();
  const devices = [
    { icon: Watch, name: '智能手环 / 手表', desc: '睡眠、步数、心率自动同步', connected: false },
    { icon: Calendar, name: '日历', desc: '同步日程，优化时间安排', connected: false },
    { icon: LinkIcon, name: '外部应用', desc: '微信、抖音等分享入口', connected: false },
  ];

  return (
    <div className="max-w-2xl mx-auto px-5 pb-28 pt-5">
      <div className="flex items-center gap-3 mb-4">
        <button onClick={() => navigate(-1)} className="text-muted"><ArrowLeft size={22} /></button>
        <h1 className="text-[24px] font-black">连接设备</h1>
      </div>

      {devices.map((d) => (
        <Card key={d.name} className="mb-2.5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-lavender text-brand flex items-center justify-center"><d.icon size={19} /></div>
            <div className="flex-1">
              <p className="text-[15px] font-bold">{d.name}</p>
              <p className="text-[12px] text-muted mt-0.5">{d.desc}</p>
            </div>
            <button className="h-9 px-4 rounded-full border border-brand/30 text-brand text-[13px] font-bold flex items-center gap-1"><Plus size={14} />连接</button>
          </div>
        </Card>
      ))}

      <Card className="mt-3">
        <SectionTitle title="数据授权范围" />
        <p className="text-[13px] text-muted leading-6">连接后你可以选择授权哪些数据给 AI 使用。授权随时可在「隐私与权限」中撤销，撤销后系统立即停止读取。</p>
      </Card>
    </div>
  );
}
