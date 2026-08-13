import { useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Home, CalendarDays, Sparkles, Brain, User, MessageCirclePlus, FileText } from 'lucide-react';
import { cn } from '../lib/utils';

const ITEMS = [
  { to: '/', label: '首页', icon: Home, color: '#0d9488' },
  { to: '/time', label: '计划', icon: CalendarDays, color: '#3b82f6' },
  { to: '/solve', label: '解决', icon: Sparkles, color: '#f59e0b' },
  { to: '/memory', label: '懂我', icon: Brain, color: '#f43f5e' },
  { to: '/me', label: '我的', icon: User, color: '#10b981' },
  { to: '/chat', label: '对话', icon: MessageCirclePlus, color: '#14b8a6' },
  { to: '/inbox', label: 'AI秘书', icon: FileText, color: '#0d9488' },
];

const R = 148;
// 半圆扇面：从 175°（左）张开到 70°（右上），7 个图标均匀分布
const ANGLES = ITEMS.map((_, i) => 175 - (i * 105) / (ITEMS.length - 1));

export default function FanMenu() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const navigate = useNavigate();
  const location = useLocation();
  const fabRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) { setActive(-1); return; }
    const onMove = (e: PointerEvent) => {
      const r = fabRef.current?.getBoundingClientRect();
      if (!r) return;
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const ang = (Math.atan2(cy - e.clientY, e.clientX - cx) * 180) / Math.PI;
      let best = -1;
      let bestD = Infinity;
      ANGLES.forEach((a, i) => {
        const d = Math.abs(ang - a);
        if (d < bestD) { bestD = d; best = i; }
      });
      setActive(bestD < 13 ? best : -1);
    };
    window.addEventListener('pointermove', onMove);
    return () => window.removeEventListener('pointermove', onMove);
  }, [open]);

  function go(to: string) {
    navigate(to);
    setOpen(false);
    setActive(-1);
  }

  return (
    <>
      <div
        className={cn('fixed inset-0 z-30 bg-ink/25 backdrop-blur-[2px] transition-opacity duration-200', open ? 'opacity-100' : 'opacity-0 pointer-events-none')}
        onClick={() => setOpen(false)}
      />

      <div ref={fabRef} className="fixed right-5 bottom-5 w-14 h-14 z-40">
        {ITEMS.map((it, i) => {
          const rad = (ANGLES[i] * Math.PI) / 180;
          const x = Math.cos(rad) * R;
          const y = -Math.sin(rad) * R;
          const isActive = active === i;
          const isHere = location.pathname === it.to;
          return (
            <button
              key={it.to}
              onClick={() => go(it.to)}
              className={cn(
                'absolute w-11 h-11 rounded-full flex items-center justify-center text-white shadow-float transition-all duration-300',
                isHere && 'ring-2 ring-white/80'
              )}
              style={{
                left: x + 6,
                top: y + 6,
                background: `linear-gradient(135deg, ${it.color}, ${it.color}cc)`,
                opacity: open ? 1 : 0,
                transform: `scale(${open ? 1 : 0.3})${isActive ? ' scale(1.15)' : ''}`,
                transitionDelay: open ? `${i * 24}ms` : '0ms',
                zIndex: isActive ? 5 : 1,
              }}
              aria-label={it.label}
            >
              <it.icon size={22} strokeWidth={2.1} />
              {/* 激活时的标签 */}
              {isActive && (
                <span className="absolute top-full mt-1.5 left-1/2 -translate-x-1/2 bg-ink text-white text-[11px] font-semibold rounded-full px-2.5 py-0.5 whitespace-nowrap shadow-float">
                  {it.label}
                </span>
              )}
            </button>
          );
        })}

        <button
          onClick={() => setOpen((v) => !v)}
          aria-label="打开菜单"
          className="absolute inset-0 rounded-full flex items-center justify-center text-white shadow-float transition-transform duration-300 active:scale-90"
          style={{ background: 'linear-gradient(135deg, #0d9488 0%, #2dd4bf 100%)' }}
        >
          <span className={cn('absolute inset-0 rounded-full ring-2 ring-brand/30 animate-pulse-soft', open && 'hidden')} />
          <Sparkles size={24} className={cn('transition-transform duration-300', open && 'rotate-45')} />
        </button>
      </div>
    </>
  );
}
