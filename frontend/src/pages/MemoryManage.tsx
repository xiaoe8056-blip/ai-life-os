import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Brain, Pencil, Trash2, Check } from 'lucide-react';
import { Card, SectionTitle, Pill } from '../components/ui';
import { api } from '../lib/api';
import type { Memory } from '../lib/types';

const typeLabels: Record<string, string> = { identity: '身份', goal: '目标', habit: '习惯', person: '人物', knowledge: '知识', value: '价值观', preference: '偏好', state: '状态' };

export default function MemoryManage() {
  const navigate = useNavigate();
  const [memories, setMemories] = useState<Memory[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [text, setText] = useState('');

  useEffect(() => { load(); }, []);
  async function load() { setMemories(await api.get<Memory[]>('/memories')); }
  async function confirmMem(id: string) { await api.put(`/memories/${id}`, { confirmed: true }); load(); }
  async function del(id: string) { if (window.confirm('删除这条记忆？')) { await api.del(`/memories/${id}`); load(); } }
  async function save(id: string) { await api.put(`/memories/${id}`, { content: text }); setEditing(null); load(); }

  return (
    <div className="max-w-2xl mx-auto px-5 pb-28 pt-5">
      <div className="flex items-center gap-3 mb-4">
        <button onClick={() => navigate(-1)} className="text-muted"><ArrowLeft size={22} /></button>
        <h1 className="text-[24px] font-black">AI 记忆管理</h1>
      </div>

      <Card className="mb-4">
        <p className="text-[13px] text-muted leading-6">AI 记住了什么、为什么记住、来自哪里——你都可以查看、修改或删除。删除后，AI 不会再引用这条记忆。</p>
      </Card>

      {memories.map((m) => (
        <Card key={m.id} className="mb-2.5">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-lavender text-brand flex items-center justify-center shrink-0"><Brain size={16} /></div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <Pill label={typeLabels[m.type] || m.type} />
                <span className="text-[11px] text-muted">来源：{m.source}</span>
                {m.confirmed && <Check size={13} className="text-green" />}
              </div>
              {editing === m.id ? (
                <div className="mt-2 flex gap-2">
                  <input value={text} onChange={(e) => setText(e.target.value)} className="flex-1 bg-[#f4f4f7] rounded-lg px-3 py-2 text-[13px] outline-none" />
                  <button onClick={() => save(m.id)} className="btn-gradient text-white rounded-lg px-3 text-[13px] font-bold">保存</button>
                </div>
              ) : (
                <p className="text-[13px] leading-6 mt-1.5">{m.content}</p>
              )}
            </div>
            <div className="flex gap-1 shrink-0">
              {!m.confirmed && <button onClick={() => confirmMem(m.id)} className="p-1.5 text-green" title="确认"><Check size={15} /></button>}
              <button onClick={() => { setEditing(m.id); setText(m.content); }} className="p-1.5 text-muted" title="修改"><Pencil size={14} /></button>
              <button onClick={() => del(m.id)} className="p-1.5 text-muted hover:text-red" title="删除"><Trash2 size={14} /></button>
            </div>
          </div>
        </Card>
      ))}

      {memories.length === 0 && <Card className="text-center py-12 text-muted text-[14px]">暂无记忆。</Card>}
    </div>
  );
}
