import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Card, SectionTitle, PrimaryButton } from '../components/ui';
import { api } from '../lib/api';
import { useApp } from '../lib/store';

export default function Profile() {
  const navigate = useNavigate();
  const profile = useApp((s) => s.profile);
  const setProfile = useApp((s) => s.setProfile);
  const [form, setForm] = useState<any>({
    name: profile?.nickname || profile?.name || '',
    bio: profile?.bio || '',
    roles: (profile?.roles || []).join('、'),
    values: (profile?.values || []).join('、'),
    goals: (profile?.goals || []).join('、'),
    pressures: (profile?.pressures || []).join('、'),
    schedule: profile?.schedule || '',
    importantDomains: (profile?.importantDomains || []).join('、'),
    communicationStyle: profile?.communicationStyle || '温暖',
    helpScope: (profile?.helpScope || []).join('、'),
    avatar: profile?.avatar || '',
  });

  async function save() {
    const toList = (v: string) => v.split(/[,，、;；]/).map((x) => x.trim()).filter(Boolean);
    const p = await api.put<any>('/profile', {
      name: form.name, nickname: form.name, bio: form.bio,
      roles: toList(form.roles), values: toList(form.values), goals: toList(form.goals),
      pressures: toList(form.pressures), schedule: form.schedule,
      importantDomains: toList(form.importantDomains), communicationStyle: form.communicationStyle,
      helpScope: toList(form.helpScope), avatar: form.avatar || '',
    });
    setProfile(p);
    navigate(-1);
  }

  const fields: [string, string, boolean?][] = [
    ['name', '称呼', false], ['bio', '一句话介绍', false],
    ['roles', '身份/角色', false], ['values', '价值观', false],
    ['goals', '长期目标', false], ['pressures', '当前压力', false],
    ['schedule', '作息与可支配时间', false], ['importantDomains', '最重视的人/领域', false],
    ['helpScope', '希望 AI 帮助的范围', false], ['avatar', '头像图片链接（留空用默认头像）', false],
  ];

  return (
    <div className="max-w-2xl mx-auto px-5 pb-28 pt-5">
      <div className="flex items-center gap-3 mb-4">
        <button onClick={() => navigate(-1)} className="text-muted"><ArrowLeft size={22} /></button>
        <h1 className="text-[24px] font-black">个人档案</h1>
      </div>

      <Card className="space-y-3.5">
        {fields.map(([key, label]) => (
          <div key={key}>
            <p className="text-[12px] text-muted mb-1">{label}</p>
            <input value={form[key]} onChange={(e) => setForm((f: any) => ({ ...f, [key]: e.target.value }))} className="w-full bg-[#f4f4f7] rounded-lg px-3 py-2.5 text-[14px] outline-none" />
          </div>
        ))}
        <div>
          <p className="text-[12px] text-muted mb-1">沟通风格</p>
          <div className="flex gap-2 flex-wrap">
            {['温暖', '简洁', '高效', '严格', '幽默'].map((s) => (
              <button key={s} onClick={() => setForm((f: any) => ({ ...f, communicationStyle: s }))} className={`px-4 py-1.5 rounded-full text-[13px] font-semibold ${form.communicationStyle === s ? 'bg-brand text-white' : 'bg-[#f4f4f7] text-[#555b70]'}`}>{s}</button>
            ))}
          </div>
        </div>
      </Card>

      <div className="mt-5">
        <PrimaryButton label="保存档案" onClick={save} className="w-full" />
      </div>
    </div>
  );
}
