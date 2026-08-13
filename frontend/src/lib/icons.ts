import {
  Briefcase, Clock, Heart, Apple, Moon, BookOpen, Wallet, Rocket, Layers,
  Megaphone, Users, MessageCircle, Mic, Link, Image, FileText, File, Brain,
} from 'lucide-react';

/** 智能体 icon 字段（store.js 里的字符串）→ lucide 组件 */
export const agentIcons: Record<string, any> = {
  briefcase: Briefcase, clock: Clock, heart: Heart, apple: Apple, moon: Moon,
  book: BookOpen, wallet: Wallet, rocket: Rocket, layers: Layers,
  megaphone: Megaphone, users: Users, message: MessageCircle,
};

/** 领域 → lucide 图标 */
export const domainIcons: Record<string, any> = {
  职业: Briefcase, 时间: Clock, 健康: Heart, 心理: Moon, 学习: BookOpen,
  财务: Wallet, 事业: Rocket, 关系: Users, 沟通: MessageCircle,
};

/** 碎片类型 → lucide 图标 */
export const fragmentIcons: Record<string, any> = {
  audio: Mic, link: Link, image: Image, text: FileText, file: File,
};

export { Brain };
