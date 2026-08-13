import React from 'react';
import { Check, ArrowLeft } from 'lucide-react';
import { cn } from '../lib/utils';
import { Companion } from './avatar';
import { useApp } from '../lib/store';

/* ---------- 基础卡片 ---------- */
export function Card({ children, className, onClick }: { children: React.ReactNode; className?: string; onClick?: () => void }) {
  return (
    <div onClick={onClick} className={cn('bg-card rounded-md p-4 border border-line shadow-card', className)}>
      {children}
    </div>
  );
}

/* ---------- 区块标题 ---------- */
export function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <div className="flex items-center justify-between mb-3">
      <h3 className="text-[15px] font-semibold text-ink tracking-tight">{title}</h3>
      {action && (
        <button onClick={onAction} className="text-[13px] text-muted hover:text-brand font-medium transition-colors">
          {action}
        </button>
      )}
    </div>
  );
}

/* ---------- 标签 ---------- */
export function Pill({ label, active = false, color }: { label: string; active?: boolean; color?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-1 rounded-full text-[12px] font-semibold whitespace-nowrap leading-none',
        active ? 'text-white' : 'text-ink/70'
      )}
      style={{ backgroundColor: active ? color || '#0d9488' : '#f0eef7' }}
    >
      {label}
    </span>
  );
}

/* ---------- 进度条 ---------- */
export function Progress({ value, color = '#0d9488', className }: { value: number; color?: string; className?: string }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className={cn('h-[6px] rounded-full bg-[#edeaf7] overflow-hidden', className)}>
      <div className="h-full rounded-full transition-all duration-500" style={{ width: `${v}%`, backgroundColor: color }} />
    </div>
  );
}

/* ---------- 主按钮 ---------- */
export function PrimaryButton({ label, onClick, disabled, className, icon }: { label: string; onClick?: () => void; disabled?: boolean; className?: string; icon?: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'btn-gradient h-[52px] rounded-full px-6 flex items-center justify-center gap-2 text-white font-bold text-[15px] transition-all disabled:opacity-45 disabled:cursor-not-allowed',
        className
      )}
    >
      {icon}
      {label}
    </button>
  );
}

/* ---------- 圆形图标 ---------- */
export function IconCircle({ children, color = '#0d9488', bg = '#efecff', size = 44, className }: { children: React.ReactNode; color?: string; bg?: string; size?: number; className?: string }) {
  return (
    <div className={cn('flex items-center justify-center rounded-xl shrink-0', className)} style={{ width: size, height: size, backgroundColor: bg, color }}>
      {children}
    </div>
  );
}

/* ---------- AI 形象（真人头像，支持外部图片） ---------- */
export function AiOrb({ size = 52, className }: { size?: number; className?: string }) {
  const avatar = useApp((s) => s.profile?.avatar);
  return (
    <div className={cn('rounded-full overflow-hidden shrink-0 bg-lavender', className)} style={{ width: size, height: size }}>
      {avatar ? (
        <img src={avatar} alt="AI 助手" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      ) : (
        <Companion size={size} />
      )}
    </div>
  );
}

/* ---------- 极光 Hero（今日能量图） ---------- */
export function AuroraHero({ title, subtitle, orb = true, className }: { title: string; subtitle?: string; orb?: boolean; className?: string }) {
  return (
    <div className={cn('aurora relative overflow-hidden rounded-lg px-5 py-5 min-h-[150px] flex items-center gap-4 border border-white/60', className)}>
      <span className="aurora-orb w-32 h-32 -top-8 -left-6" style={{ background: '#2dd4bf' }} />
      <span className="aurora-orb w-24 h-24 bottom-0 right-16" style={{ background: '#7dd3fc' }} />
      <span className="aurora-orb w-28 h-28 -bottom-6 -right-4" style={{ background: '#f9a8d4' }} />
      <div className="relative flex-1">
        <h3 className="text-[19px] leading-7 font-bold text-ink whitespace-pre-line tracking-tight">{title}</h3>
        {subtitle && <p className="text-[13px] text-ink/60 mt-2 leading-5">{subtitle}</p>}
      </div>
      {orb && <AiOrb size={72} className="animate-float relative shrink-0" />}
    </div>
  );
}

/* ---------- 迷你统计 ---------- */
export function MiniStat({ label, value, hint, color = '#0d9488' }: { label: string; value: string; hint?: string; color?: string }) {
  return (
    <div className="flex-1 min-w-[88px] bg-[#fafafd] rounded-lg px-3 py-3 text-center">
      <p className="text-[12px] text-muted">{label}</p>
      <p className="text-[20px] font-bold mt-1 leading-none" style={{ color }}>{value}</p>
      {hint && <p className="text-[11px] text-muted mt-1">{hint}</p>}
    </div>
  );
}

/* ---------- 页面容器 ---------- */
export function Page({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('max-w-2xl mx-auto px-5 pb-28 pt-5', className)}>{children}</div>;
}

/* ---------- 页面头部 ---------- */
export function PageHeader({ title, subtitle, orb = true }: { title: string; subtitle?: string; orb?: boolean }) {
  return (
    <div className="flex items-center justify-between mb-5">
      <div>
        <h1 className="text-[28px] font-extrabold text-ink leading-tight tracking-tight">{title}</h1>
        {subtitle && <p className="text-[14px] text-muted mt-1">{subtitle}</p>}
      </div>
      {orb && <AiOrb size={56} />}
    </div>
  );
}

/* ---------- 子页面顶部栏（带返回键，统一） ---------- */
export function TopBar({ title, subtitle, onBack }: { title: string; subtitle?: string; onBack?: () => void }) {
  return (
    <div className="flex items-center gap-3 mb-5">
      {onBack && (
        <button onClick={onBack} className="w-9 h-9 rounded-full bg-card border border-line flex items-center justify-center text-muted hover:text-ink shrink-0" aria-label="返回">
          <ArrowLeft size={19} />
        </button>
      )}
      <div className="flex-1 min-w-0">
        <h1 className="text-[24px] font-extrabold text-ink leading-tight tracking-tight">{title}</h1>
        {subtitle && <p className="text-[13px] text-muted mt-0.5 truncate">{subtitle}</p>}
      </div>
      <AiOrb size={44} />
    </div>
  );
}

/* ---------- 选择块（用于认识我 / 表单） ---------- */
export function ChoiceChip({ label, selected, onClick, emoji }: { label: string; selected?: boolean; onClick?: () => void; emoji?: string }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'px-3.5 py-2.5 rounded-full text-[13px] font-semibold border transition-all active:scale-[0.97]',
        selected ? 'border-brand bg-brand text-white shadow-float' : 'border-line bg-card text-ink/75 hover:border-brand/40'
      )}
    >
      {emoji && <span className="mr-1">{emoji}</span>}
      {label}
    </button>
  );
}

/* ---------- 选择卡片（用于认识我 / 偏好选择） ---------- */
export function ChoiceCard({ icon, label, selected, onClick, color = '#0d9488' }: { icon: React.ReactNode; label: string; selected?: boolean; onClick?: () => void; color?: string }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex items-center gap-3 rounded-2xl p-3.5 border-2 text-left transition-all active:scale-[0.98]',
        selected ? 'border-brand bg-brand/5 shadow-float' : 'border-line bg-card hover:border-brand/30'
      )}
    >
      <span
        className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors"
        style={{ backgroundColor: selected ? color : `${color}18`, color: selected ? '#fff' : color }}
      >
        {icon}
      </span>
      <span className="text-[14px] font-semibold text-ink">{label}</span>
      {selected && <Check className="ml-auto text-brand shrink-0" size={16} />}
    </button>
  );
}

/* ---------- 空状态 ---------- */
export function Empty({ icon, title, desc, action, onAction }: { icon?: React.ReactNode; title: string; desc?: string; action?: string; onAction?: () => void }) {
  return (
    <div className="text-center py-12">
      <div className="w-14 h-14 mx-auto rounded-2xl bg-lavender flex items-center justify-center text-brand">{icon}</div>
      <p className="font-bold text-ink mt-4">{title}</p>
      {desc && <p className="text-[13px] text-muted mt-1.5 leading-6 max-w-xs mx-auto">{desc}</p>}
      {action && <button onClick={onAction} className="mt-5 text-brand font-bold text-[14px]">{action} →</button>}
    </div>
  );
}

/* ---------- 加载 ---------- */
export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3">
      <div className="w-8 h-8 rounded-full border-[3px] border-lavender border-t-brand animate-spin" />
      {label && <p className="text-[13px] text-muted">{label}</p>}
    </div>
  );
}
