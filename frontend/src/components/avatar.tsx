import React, { useId } from 'react';

/**
 * Companion —— 高级的「AI 核心」光球（无脸，纯几何 + 光效 + 动效）
 * 渐变球体 + 高光 + 轨道环 + 星点，避免任何“脸”带来的违和感
 */
export function Companion({ size = 52, className }: { size?: number; className?: string }) {
  const id = useId().replace(/:/g, '');
  const gid = `c${id}`;
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} aria-hidden>
      <defs>
        <radialGradient id={gid} cx="0.38" cy="0.3" r="0.85">
          <stop offset="0%" stopColor="#5EEAD4" />
          <stop offset="45%" stopColor="#14B8A6" />
          <stop offset="100%" stopColor="#0F766E" />
        </radialGradient>
        <radialGradient id={`${gid}h`} cx="0.32" cy="0.22" r="0.5">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* 核心球体 */}
      <circle cx="50" cy="50" r="40" fill={`url(#${gid})`} />
      {/* 高光 */}
      <circle cx="50" cy="50" r="40" fill={`url(#${gid}h)`} />
      {/* 轨道环（旋转） */}
      <g className="companion-orbit">
        <ellipse cx="50" cy="50" rx="46" ry="16" fill="none" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1.6" />
        <circle cx="50" cy="34" r="2.6" fill="#ffffff" />
      </g>
      {/* 星点 */}
      <g className="companion-twinkle">
        <path d="M74 24 l1.5 3.6 3.6 1.5 -3.6 1.5 -1.5 3.6 -1.5 -3.6 -3.6 -1.5 3.6 -1.5 Z" fill="#ffffff" opacity="0.95" />
        <circle cx="24" cy="70" r="1.6" fill="#ffffff" opacity="0.6" />
      </g>
    </svg>
  );
}
