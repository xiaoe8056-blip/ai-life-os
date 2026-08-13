import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Radar } from 'lucide-react';
import { Card, SectionTitle, PrimaryButton, ChoiceChip } from '../components/ui';
import { api } from '../lib/api';

const CATEGORIES = ['科技', 'AI', '财经', '股票', '健康', '学习', '娱乐', '体育', '汽车', '房产', '美食', '旅游', '新闻', '创业'];

export default function ExploreSettings() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState<string[]>([]);
  const [enabled, setEnabled] = useState(true);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api.get('/settings').then((s) => {
      setSelected(s.explore?.categories || []);
      setEnabled(s.explore?.enabled ?? true);
    }).catch(() => {});
  }, []);

  async function save() {
    await api.put('/settings', { explore: { enabled, categories: selected } });
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  }

  function toggle(cat: string) {
    setSelected((prev) => (prev.includes(cat) ? prev.filter((x) => x !== cat) : [...prev, cat]));
  }

  return (
    <div className="max-w-2xl mx-auto px-5 pb-28 pt-5">
      <div className="flex items-center gap-3 mb-5">
        <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-full bg-card border border-line flex items-center justify-center text-muted shrink-0"><ArrowLeft size={19} /></button>
        <h1 className="text-[22px] font-extrabold">主动搜集设置</h1>
      </div>

      <Card className="mb-3">
        <SectionTitle title="开启主动搜集" />
        <p className="text-[13px] text-muted mb-3">AI 会定期联网搜集你关注分类的最新信息，推送到首页。</p>
        <div className="flex items-center justify-between">
          <span className="text-[14px] font-semibold">开启</span>
          <button onClick={() => setEnabled(!enabled)} className={`w-12 h-7 rounded-full relative transition-colors ${enabled ? 'bg-brand' : 'bg-[#d9d6f0]'}`}>
            <span className={`absolute top-0.5 w-6 h-6 rounded-full bg-white shadow transition-all ${enabled ? 'left-[22px]' : 'left-0.5'}`} />
          </button>
        </div>
      </Card>

      <Card>
        <SectionTitle title="关注哪些分类" />
        <p className="text-[13px] text-muted mb-3">选 1～4 个你最想关注的方向（可多选）。</p>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <ChoiceChip key={c} label={c} selected={selected.includes(c)} onClick={() => toggle(c)} />
          ))}
        </div>
      </Card>

      <div className="mt-5">
        <PrimaryButton label={saved ? '已保存 ✓' : '保存设置'} onClick={save} className="w-full" />
      </div>
    </div>
  );
}
