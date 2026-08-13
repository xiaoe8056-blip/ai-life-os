import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Download, Trash2, RefreshCw } from 'lucide-react';
import { Card, SectionTitle } from '../components/ui';

export default function DataExport() {
  const navigate = useNavigate();

  function exportData() {
    window.open('/api/export', '_blank');
  }
  async function resetAll() {
    if (!confirm('确定删除全部数据？此操作不可撤销。')) return;
    await fetch('/api/reset', { method: 'POST' });
    alert('数据已清除，即将回到首次认识流程。');
    window.location.href = '/';
  }

  return (
    <div className="max-w-2xl mx-auto px-5 pb-28 pt-5">
      <div className="flex items-center gap-3 mb-4">
        <button onClick={() => navigate(-1)} className="text-muted"><ArrowLeft size={22} /></button>
        <h1 className="text-[24px] font-black">数据导出与删除</h1>
      </div>

      <Card className="mb-2.5">
        <SectionTitle title="导出我的数据" />
        <p className="text-[13px] text-muted leading-6">导出你的档案、记忆、目标、任务、碎片、健康记录等全部数据（JSON 格式）。</p>
        <button onClick={exportData} className="mt-3 h-11 px-5 rounded-full btn-gradient text-white text-[14px] font-bold flex items-center gap-2"><Download size={16} />导出全部数据</button>
      </Card>

      <Card className="mb-2.5">
        <SectionTitle title="重新认识我" />
        <p className="text-[13px] text-muted leading-6">清空当前档案，重新走一遍首次认识流程。记忆和内容会保留。</p>
        <button onClick={resetAll} className="mt-3 h-11 px-5 rounded-full border border-brand/30 text-brand text-[14px] font-bold flex items-center gap-2"><RefreshCw size={16} />重置并重新认识</button>
      </Card>

      <Card>
        <SectionTitle title="删除账号" />
        <p className="text-[13px] text-muted leading-6">彻底删除所有数据与个人模型，不可恢复。</p>
        <button onClick={resetAll} className="mt-3 h-11 px-5 rounded-full bg-[#ffe9eb] text-red text-[14px] font-bold flex items-center gap-2"><Trash2 size={16} />删除全部数据</button>
      </Card>
    </div>
  );
}
