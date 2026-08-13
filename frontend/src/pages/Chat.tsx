import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send, Mic, Image as ImageIcon, Link as LinkIcon, Paperclip, ArrowLeft } from 'lucide-react';
import { AiOrb } from '../components/ui';
import { api } from '../lib/api';
import { useApp } from '../lib/store';
import { cn } from '../lib/utils';

interface Msg { role: string; content: string; meta?: string }

export default function Chat() {
  const navigate = useNavigate();
  const profile = useApp((s) => s.profile);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [chatId, setChatId] = useState<string>();
  const [suggestions, setSuggestions] = useState<string[]>(['帮我安排今天的计划', '提醒我给妈妈打电话', '总结一下我最近的碎片', '我最近为什么总是累？']);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, typing]);

  async function send(text?: string) {
    const content = (text ?? input).trim();
    if (!content || typing) return;
    const history = [...messages, { role: 'user', content }];
    setMessages(history);
    setInput('');
    setTyping(true);
    setSuggestions([]);
    try {
      const res = await api.post<any>('/chat', { message: content, history: messages, context: { chatId, profile } });
      setChatId(res.chatId);
      const metaParts = [];
      if (res.memories?.length) metaParts.push(`已记录 ${res.memories.length} 条记忆`);
      if (res.created?.task) metaParts.push('已创建待办');
      if (res.created?.reminder) metaParts.push('已创建提醒');
      setMessages([...history, { role: 'assistant', content: res.reply, meta: metaParts.join(' · ') }]);
    } catch (e: any) {
      setMessages([...history, { role: 'assistant', content: '抱歉，我暂时无法回应。请稍后再试。' }]);
    } finally {
      setTyping(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto flex flex-col h-screen">
      <div className="flex items-center gap-3 px-5 py-3.5 border-b border-line bg-card/80 backdrop-blur sticky top-0 z-10">
        <button onClick={() => navigate(-1)} className="text-muted"><ArrowLeft size={22} /></button>
        <AiOrb size={36} />
        <div>
          <p className="font-extrabold text-[15px]">AI 对话</p>
          <p className="text-[12px] text-muted">随时告诉我任何事情</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4 no-scrollbar">
        {messages.length === 0 && (
          <div className="text-center pt-16">
            <AiOrb size={88} className="mx-auto animate-float" />
            <h2 className="text-[22px] font-black mt-4">今天想聊点什么？</h2>
            <p className="text-muted text-[14px] mt-2">你可以让我「记住」「安排」「提醒」「总结」「解决」任何事</p>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={cn('flex', m.role === 'user' ? 'justify-end' : 'justify-start')}>
            {m.role === 'assistant' && <AiOrb size={30} className="mr-2 mt-1 shrink-0" />}
            <div className={cn('max-w-[78%] rounded-2xl px-4 py-3 text-[14px] leading-6 whitespace-pre-line',
              m.role === 'user' ? 'btn-gradient text-white rounded-br-sm' : 'bg-card text-ink border border-line rounded-bl-sm')}>
              {m.content}
              {m.meta && <p className="text-[11px] mt-2 pt-2 border-t border-line text-green">{m.meta}</p>}
            </div>
          </div>
        ))}
        {typing && (
          <div className="flex justify-start">
            <AiOrb size={30} className="mr-2 mt-1" />
            <div className="bg-card border border-line rounded-2xl rounded-bl-sm px-4 py-3 text-muted text-[14px] typing-cursor">正在思考</div>
          </div>
        )}
        {!typing && suggestions.length > 0 && (
          <div className="flex flex-wrap gap-2 justify-center pt-2">
            {suggestions.map((s) => (
              <button key={s} onClick={() => send(s)} className="bg-card border border-line rounded-full px-3.5 py-1.5 text-[13px] text-muted hover:text-brand hover:border-brand/40 transition-colors">{s}</button>
            ))}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="px-4 pb-24 pt-2 bg-gradient-to-t from-bg via-bg to-transparent">
        <div className="flex items-center gap-1.5 bg-card border border-line rounded-full px-3 py-2">
          <button className="text-muted p-1.5 hover:text-brand"><Paperclip size={19} /></button>
          <button className="text-muted p-1.5 hover:text-brand"><ImageIcon size={19} /></button>
          <button className="text-muted p-1.5 hover:text-brand"><LinkIcon size={19} /></button>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && send()}
            placeholder="告诉我任何事情…"
            className="flex-1 bg-transparent outline-none text-[15px] px-1"
          />
          {input.trim() ? (
            <button onClick={() => send()} className="btn-gradient text-white rounded-full w-9 h-9 flex items-center justify-center shrink-0"><Send size={17} /></button>
          ) : (
            <button className="text-brand p-1.5 shrink-0"><Mic size={20} /></button>
          )}
        </div>
      </div>
    </div>
  );
}
