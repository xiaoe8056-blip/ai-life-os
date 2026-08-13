import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Bell, Moon } from 'lucide-react';
import { Card, SectionTitle } from '../components/ui';
import { api } from '../lib/api';

export default function NotificationsSettings() {
  const navigate = useNavigate();
  const [settings, setSettings] = useState<any>(null);

  useEffect(() => { api.get('/settings').then(setSettings).catch(() => {}); }, []);

  async function save(patch: any) {
    const s = await api.put('/settings', patch);
    setSettings(s);
  }

  if (!settings) return <div className="max-w-2xl mx-auto px-5 py-10" />;

  return (
    <div className="max-w-2xl mx-auto px-5 pb-28 pt-5">
      <div className="flex items-center gap-3 mb-4">
        <button onClick={() => navigate(-1)} className="text-muted"><ArrowLeft size={22} /></button>
        <h1 className="text-[24px] font-black">通知设置</h1>
      </div>

      <Card className="mb-2.5">
        <SectionTitle title="主动提醒" />
        <p className="text-[13px] text-muted mb-3">AI 主动发现重要事情并提醒你（目标偏离、承诺临近、健康下降等）。</p>
        <div className="flex items-center justify-between">
          <span className="text-[14px] font-semibold">开启主动建议</span>
          <button onClick={() => save({ proactiveEnabled: !settings.proactiveEnabled })} className={`w-12 h-7 rounded-full relative transition-colors ${settings.proactiveEnabled ? 'bg-brand' : 'bg-[#d9d6f0]'}`}>
            <span className={`absolute top-0.5 w-6 h-6 rounded-full bg-white shadow transition-all ${settings.proactiveEnabled ? 'left-[22px]' : 'left-0.5'}`} />
          </button>
        </div>
      </Card>

      <Card className="mb-2.5">
        <SectionTitle title="提醒风格" />
        <div className="flex gap-2">
          {['温和', '适度', '频繁'].map((s) => (
            <button key={s} onClick={() => save({ reminderStyle: s })} className={`px-4 py-2 rounded-full text-[13px] font-semibold ${settings.reminderStyle === s ? 'bg-brand text-white' : 'bg-[#f4f4f7] text-[#555b70]'}`}>{s}</button>
          ))}
        </div>
      </Card>

      <Card>
        <SectionTitle title="安静时间" />
        <p className="text-[13px] text-muted mb-3 flex items-center gap-1.5"><Moon size={14} />在安静时间不打扰你，重要事项除外。</p>
        <div className="flex items-center gap-3">
          <button onClick={() => save({ quietHours: { ...settings.quietHours, enabled: !settings.quietHours?.enabled } })} className={`w-12 h-7 rounded-full relative transition-colors shrink-0 ${settings.quietHours?.enabled ? 'bg-brand' : 'bg-[#d9d6f0]'}`}>
            <span className={`absolute top-0.5 w-6 h-6 rounded-full bg-white shadow transition-all ${settings.quietHours?.enabled ? 'left-[22px]' : 'left-0.5'}`} />
          </button>
          <input value={settings.quietHours?.start} onChange={(e) => save({ quietHours: { ...settings.quietHours, start: e.target.value } })} className="w-20 bg-[#f4f4f7] rounded-lg px-3 py-2 text-[13px] outline-none text-center" />
          <span className="text-muted">至</span>
          <input value={settings.quietHours?.end} onChange={(e) => save({ quietHours: { ...settings.quietHours, end: e.target.value } })} className="w-20 bg-[#f4f4f7] rounded-lg px-3 py-2 text-[13px] outline-none text-center" />
        </div>
      </Card>
    </div>
  );
}
