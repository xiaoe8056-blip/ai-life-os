import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mic, Image as ImageIcon, Link as LinkIcon, Text, FileText, Send, Paperclip } from 'lucide-react';
import { Card, PageHeader, Pill, IconCircle, AiOrb } from '../components/ui';
import { api } from '../lib/api';
import type { Fragment } from '../lib/types';
import { cn, timeAgo } from '../lib/utils';
import { fragmentIcons } from '../lib/icons';

const typeColors: Record<string, string> = { audio: '#0d9488', link: '#3b82f6', image: '#f43f5e', text: '#10b981', file: '#14b8a6' };
const filters = ['全部', '语音', '链接', '图片', '文字'];

export default function Inbox() {
  const navigate = useNavigate();
  const [fragments, setFragments] = useState<Fragment[]>([]);
  const [filter, setFilter] = useState('全部');
  const [input, setInput] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [showLink, setShowLink] = useState(false);
  const [busy, setBusy] = useState(false);
  const [digest, setDigest] = useState<any>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    api.get<Fragment[]>('/fragments').then(setFragments).catch(() => {});
    api.get('/inbox/digest').then(setDigest).catch(() => {});
  }, []);

  async function submitText() {
    const t = input.trim();
    if (!t) return;
    setInput('');
    setBusy(true);
    const f = await api.post<Fragment>('/fragments', { type: 'text', title: t.slice(0, 30), raw: t });
    setFragments((prev) => [f, ...prev]);
    setBusy(false);
  }
  async function submitLink() {
    const u = linkUrl.trim();
    if (!u) return;
    setLinkUrl('');
    setShowLink(false);
    setBusy(true);
    const f = await api.post<Fragment>('/fragments', { type: 'link', title: u.slice(0, 40), raw: u });
    setFragments((prev) => [f, ...prev]);
    setBusy(false);
  }
  async function onFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setBusy(true);
    const results = await api.upload<Fragment[]>('/fragments/upload', files);
    setFragments((prev) => [...results, ...prev]);
    setBusy(false);
    e.target.value = '';
  }

  const shown = filter === '全部' ? fragments : fragments.filter((f) => ({ 语音: 'audio', 链接: 'link', 图片: 'image', 文字: 'text' }[filter] === f.type));

  return (
    <div className="max-w-2xl mx-auto px-5 pb-28 pt-5">
      <PageHeader title="AI秘书" subtitle="语音、图片、链接、文字，随手丢进来，我帮你整理" />

      {/* 今日信息汇总 */}
      {digest && digest.count > 0 && (
        <Card className="mb-3 border-brand/15 bg-gradient-to-br from-lavender/50 to-white">
          <div className="flex items-center justify-between">
            <p className="text-[15px] font-bold">今日已整理 <span className="text-brand">{digest.count}</span> 条信息</p>
          </div>
          {digest.tags?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {digest.tags.map((t: any) => <Pill key={t.tag} label={`#${t.tag} · ${t.count}`} />)}
            </div>
          )}
          {digest.value && <p className="text-[13px] text-ink leading-6 mt-2.5"><span className="font-bold text-brand">价值：</span>{digest.value}</p>}
          {digest.learn && <p className="text-[13px] text-muted leading-6 mt-1"><span className="font-bold">可学习：</span>{digest.learn}</p>}
          {digest.suggestion && <p className="text-[13px] text-muted leading-6 mt-1"><span className="font-bold">建议：</span>{digest.suggestion}</p>}
        </Card>
      )}

      <div className="flex gap-2 overflow-x-auto no-scrollbar my-4">
        {filters.map((f) => <Pill key={f} label={f} active={filter === f} />)}
      </div>

      {/* 捕获 */}
      <Card className="mb-4">
        <div className="flex items-center gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submitText()}
            placeholder="记录灵感、想法或有用的信息…"
            className="flex-1 bg-transparent outline-none text-[15px]"
          />
          <button onClick={submitText} disabled={!input.trim() || busy} className="btn-gradient text-white rounded-full w-9 h-9 flex items-center justify-center disabled:opacity-40"><Send size={16} /></button>
        </div>
        <div className="flex justify-around mt-3 pt-3 border-t border-line">
          <button className="flex flex-col items-center gap-1 text-muted"><IconCircle size={34} color="#0d9488"><Mic size={17} /></IconCircle><span className="text-[11px]">录音</span></button>
          <button onClick={() => fileRef.current?.click()} className="flex flex-col items-center gap-1 text-muted"><IconCircle size={34} color="#3b82f6"><ImageIcon size={17} /></IconCircle><span className="text-[11px]">图片</span></button>
          <button onClick={() => setShowLink((v) => !v)} className="flex flex-col items-center gap-1 text-muted"><IconCircle size={34} color="#10b981"><LinkIcon size={17} /></IconCircle><span className="text-[11px]">链接</span></button>
          <button onClick={() => navigate('/chat')} className="flex flex-col items-center gap-1 text-muted"><IconCircle size={34} color="#f59e0b"><Text size={17} /></IconCircle><span className="text-[11px]">文字</span></button>
        </div>
        <input ref={fileRef} type="file" multiple accept="image/*,audio/*" hidden onChange={onFiles} />
        {showLink && (
          <div className="mt-3 flex items-center gap-2">
            <input value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submitLink()} placeholder="粘贴链接，AI 帮你提炼内容…" className="flex-1 bg-[#f4f4f7] rounded-full px-4 py-2 text-[14px] outline-none" />
            <button onClick={submitLink} disabled={!linkUrl.trim() || busy} className="btn-gradient text-white rounded-full px-4 py-2 text-[13px] font-bold disabled:opacity-40">解析</button>
          </div>
        )}
      </Card>

      {busy && (
        <Card className="mb-3 flex items-center gap-3 border-brand/20 bg-lavender/40">
          <AiOrb size={34} className="animate-pulse-soft" />
          <p className="text-[13px] text-muted">AI 正在解析你的碎片…</p>
        </Card>
      )}

      {shown.map((f) => (
        <button key={f.id} onClick={() => navigate(`/inbox/${f.id}`)} className="w-full text-left mb-3">
          <Card className="flex gap-3.5 hover:shadow-float transition-shadow">
            {(() => { const Icon = fragmentIcons[f.type] || fragmentIcons.text; return <div className="w-[72px] h-[72px] rounded-lg flex items-center justify-center shrink-0" style={{ background: `${typeColors[f.type] || '#0d9488'}18`, color: typeColors[f.type] || '#0d9488' }}><Icon size={26} /></div>; })()}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <Pill label={{ audio: '语音', link: '链接', image: '图片', text: '文字', file: '文件' }[f.type] || f.type} />
                <span className="text-[11px] text-muted ml-auto shrink-0">{timeAgo(f.createdAt)}</span>
              </div>
              <p className="text-[14px] font-extrabold mt-1.5 truncate">{f.title}</p>
              <p className="text-[12px] leading-5 text-[#44495c] mt-1 line-clamp-2">{f.summary}</p>
              {f.tags?.length > 0 && <p className="text-[11px] text-brand mt-1.5">{f.tags.map((t) => `#${t}`).join(' ')}</p>}
            </div>
          </Card>
        </button>
      ))}

      {!busy && shown.length === 0 && (
        <Card className="text-center py-12 text-muted text-[14px]">还没有碎片，把语音、链接、图片、文字交给我吧。</Card>
      )}
    </div>
  );
}
