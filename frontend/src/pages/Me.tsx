import { useNavigate } from 'react-router-dom';
import { ChevronRight, User, Brain, ShieldCheck, Radar, Database } from 'lucide-react';
import { Card, PageHeader, AiOrb } from '../components/ui';
import { useApp } from '../lib/store';

export default function Me() {
  const navigate = useNavigate();
  const { profile } = useApp();

  const items = [
    { icon: User, label: '个人档案', to: '/me/profile', color: '#0d9488' },
    { icon: Brain, label: 'AI 对我的理解', to: '/me/memory', color: '#14b8a6' },
    { icon: Radar, label: '主动搜集设置', to: '/me/explore', color: '#3b82f6' },
    { icon: ShieldCheck, label: '隐私与权限', to: '/me/privacy', color: '#10b981' },
    { icon: Database, label: '数据导出与删除', to: '/me/data', color: '#0d9488' },
  ];

  return (
    <div className="max-w-2xl mx-auto px-5 pb-28 pt-5">
      <PageHeader title="我的" subtitle="由你掌控" />

      {/* 档案卡片 */}
      <button onClick={() => navigate('/me/profile')} className="w-full text-left mb-4">
        <Card className="flex items-center gap-3.5">
          <AiOrb size={52} />
          <div className="flex-1 min-w-0">
            <p className="text-[17px] font-bold">{profile?.nickname || profile?.name || '朋友'}</p>
            <p className="text-[13px] text-muted mt-0.5 truncate">{profile?.bio || '完善你的个人档案'}</p>
          </div>
          <ChevronRight size={18} className="text-muted shrink-0" />
        </Card>
      </button>

      {/* 菜单 */}
      <div className="space-y-2.5">
        {items.map((it) => (
          <button key={it.label} onClick={() => navigate(it.to)} className="w-full text-left">
            <Card className="flex items-center gap-3 hover:shadow-float transition-shadow">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${it.color}18`, color: it.color }}><it.icon size={19} /></div>
              <span className="flex-1 text-[14px] font-semibold text-ink">{it.label}</span>
              <ChevronRight size={16} className="text-muted shrink-0" />
            </Card>
          </button>
        ))}
      </div>
    </div>
  );
}
