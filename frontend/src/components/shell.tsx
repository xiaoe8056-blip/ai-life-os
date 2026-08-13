import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { Home, CalendarDays, Sparkles, Bot, User } from 'lucide-react';
import { cn } from '../lib/utils';

const tabs = [
  { to: '/', label: '首页', icon: Home },
  { to: '/time', label: '计划', icon: CalendarDays },
  { to: '/inbox', label: 'AI秘书', icon: Bot },
  { to: '/solve', label: '解决', icon: Sparkles },
  { to: '/me', label: '我的', icon: User },
];

export default function Shell() {
  return (
    <div className="min-h-full">
      <Outlet />

      {/* 底部导航 */}
      <nav className="fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-xl border-t border-line">
        <div className="max-w-2xl mx-auto flex items-center justify-around px-2 py-1.5">
          {tabs.map((t) => {
            const Icon = t.icon;
            return (
              <NavLink
                key={t.to}
                to={t.to}
                end={t.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'flex flex-col items-center justify-center gap-1 rounded-xl px-4 py-1.5 min-w-[56px] transition-colors',
                    isActive ? 'text-brand' : 'text-[#9aa3a0] hover:text-ink'
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span className={cn('rounded-full px-3 py-1 transition-colors', isActive && 'bg-lavender')}>
                      <Icon size={21} strokeWidth={isActive ? 2.4 : 2} />
                    </span>
                    <span className={cn('text-[11px]', isActive ? 'font-bold' : 'font-medium')}>{t.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
