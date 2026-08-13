import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Trash2, Check, Pencil } from 'lucide-react';
import { Card, Pill } from '../components/ui';
import { api } from '../lib/api';
import type { Memory } from '../lib/types';
import { cn, timeAgo } from '../lib/utils';

const typeLabels: Record<string, string> = { identity: '身份', goal: '目标', habit: '习惯', person: '人物', knowledge: '知识', value: '价值观', preference: '偏好', state: '状态' };
const typeColors: Record<string, string> = { identity: '#0d9488', goal: '#3b82f6', habit: '#10b981', person: '#f43f5e', knowledge: '#f59e0b', value: '#14b8a6', preference: '#14b8a6', state: '#3b82f6' };
const filters = ['全部', '身份', '目标', '习惯', '人物', '知识', '价值观', '状态'];

export default function MemoryTimeline() {
  const navigate = useNavigate();
  const [memories, setMemories] = useState<Memory[]>([]);
  const [filter, setFilter] = useState('全部');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [editText, setEditText] = useState('');

  useEffect(() => { load(); }, []);
  async function load() { setMemories(await api.get<Memory[]>('/memories')); }
  async function confirm(id: string) { await api.put(`/memories/${id}`, { confirmed: true, confidence: 1 }); load(); }
  async function del(id: string) { if (window.confirm('删除这条记忆？')) { await api.del(`/memories/${id}`); load(); } }
  async function saveEdit(id: string) { await api.put(`/memories/${id}`, { content: editText }); setEditing(null); load(); }

  const shown = filter === '全部' ? memories : memories.filter((m) => typeLabels[m.type] === filter);

  return (
    <div className="max-w-2xl mx-auto px-5 pb-28 pt-5">
      <div className="flex items-center gap-3 mb-4">
        <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-full bg-card border border-line flex items-center justify-center text-muted shrink-0"><ArrowLeft size={19} /></button>
        <h1 className="text-[22px] font-extrabold flex-1">记忆时间线</h1>
      </div>

      <div className="flex gap-2 overflow-x-auto no-scrollbar mb-4">
        {filters.map((f) => <Pill key={f} label={f} active={filter === f} />)}
      </div>

      {shown.length === 0 && <Card className="text-center py-12 text-muted text-[14px]">还没有记忆。你的对话、目标和碎片会自动沉淀为记忆。</Card>}

      <div className="space-y-2">
        {shown.map((m) => {
          const isOpen = expanded === m.id;
          return (
            <Card key={m.id} className={cn(!m.confirmed && 'border-dashed')}>
              <button onClick={() => setExpanded(isOpen ? null : m.id)} className="w-full text-left">
                <div className="flex items-start gap-3">
                  <span className="w-2 h-2 rounded-full mt-1.5 shrink-0" style={{ background: typeColors[m.type] || '#0d9488' }} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <Pill label={typeLabels[m.type] || m.type} color={typeColors[m.type]} active />
                      <span className="text-[11px] text-muted ml-auto shrink-0">{timeAgo(m.createdAt)}</span>
                    </div>
                    {editing === m.id ? (
                      <div className="mt-2 flex gap-2" onClick={(e) => e.stopPropagation()}>
                        <input value={editText} onChange={(e) => setEditText(e.target.value)} className="flex-1 bg-[#f4f4f7] rounded-lg px-3 py-2 text-[13px] outline-none" />
                        <button onClick={() => saveEdit(m.id)} className="btn-gradient text-white rounded-lg px-3 text-[12px] font-bold">保存</button>
                      </div>
                    ) : (
                      <p className={cn('text-[14px] leading-6 mt-1.5', !isOpen && 'line-clamp-2')}>{m.content}</p>
                    )}
                  </div>
                </div>
              </button>
              {/* 展开后显示来源 + 操作 */}
              {isOpen && (
                <div className="mt-3 pt-3 border-t border-line flex items-center gap-2">
                  <span className="text-[11px] text-muted flex-1">来源：{m.source} · 可信度 {Math.round((m.confidence || 0) * 100)}%</span>
                  {!m.confirmed && <button onClick={() => confirm(m.id)} className="p-1.5 text-green" title="确认"><Check size={15} /></button>}
                  <button onClick={() => { setEditing(m.id); setEditText(m.content); }} className="p-1.5 text-muted" title="编辑"><Pencil size={14} /></button>
                  <button onClick={() => del(m.id)} className="p-1.5 text-muted hover:text-red" title="删除"><Trash2 size={14} /></button>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
