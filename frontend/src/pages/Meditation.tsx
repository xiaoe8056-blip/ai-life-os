import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Wind, Cloud, Moon, Heart, Target, Sparkles, Play } from 'lucide-react';
import { Card, PageHeader } from '../components/ui';
import { api } from '../lib/api';

const iconMap: Record<string, any> = { wind: Wind, cloud: Cloud, moon: Moon, heart: Heart, target: Target, sparkles: Sparkles };

export default function Meditation() {
  const navigate = useNavigate();
  const [meditations, setMeditations] = useState<any[]>([]);

  useEffect(() => { api.get('/meditations').then(setMeditations).catch(() => {}); }, []);

  return (
    <div className="max-w-2xl mx-auto px-5 pb-28 pt-5">
      <PageHeader title="冥想空间" subtitle="放松身心，找回内在的平静" />

      <div className="grid grid-cols-2 gap-3">
        {meditations.map((m) => {
          const Icon = iconMap[m.icon] || Sparkles;
          return (
            <button key={m.id} onClick={() => navigate(`/meditation/${m.id}`)} className="text-left">
              <Card className="hover:shadow-float transition-shadow h-full">
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-2xl flex items-center justify-center" style={{ background: `${m.color}18`, color: m.color }}><Icon size={20} /></div>
                  <span className="text-[11px] text-muted">{m.minutes} 分钟</span>
                </div>
                <p className="text-[15px] font-extrabold mt-3">{m.name}</p>
                <p className="text-[12px] text-muted mt-1.5 line-clamp-2">{m.desc}</p>
                <div className="flex items-center gap-1.5 mt-3 text-brand">
                  <Play size={14} />
                  <span className="text-[12px] font-bold">开始</span>
                </div>
              </Card>
            </button>
          );
        })}
      </div>

      <Card className="mt-4">
        <p className="text-[13px] text-muted leading-6">冥想完成后会记录你的状态变化，形成长期趋势，帮助 AI 更了解你的身心状态。</p>
      </Card>
    </div>
  );
}
