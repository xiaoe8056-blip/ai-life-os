export interface Profile {
  id: string;
  name: string;
  nickname: string;
  onboarded: boolean;
  roles: string[];
  bio: string;
  values: string[];
  goals: string[];
  pressures: string[];
  schedule: string;
  importantDomains: string[];
  communicationStyle: string;
  helpScope: string[];
  avatar: string;
}

export interface Agent {
  id: string;
  name: string;
  en: string;
  icon: string;
  color: string;
  domain: string;
  desc: string;
  traits: string[];
}

export interface Goal {
  id: string;
  title: string;
  domain: string;
  motivation: string;
  due: string | null;
  metric: string;
  keyResults: string[];
  phases: string[];
  weekly: string;
  risks: string[];
  nextAction: string;
  status: string;
  priority: number;
  progress: number;
}

export interface Task {
  id: string;
  title: string;
  detail?: string;
  goalId: string | null;
  status: string;
  priority: number;
  estimate: number;
  energy: string;
  due: string;
  source?: string;
  sourceId?: string;
  createdAt: string;
  completedAt?: string | null;
}

export interface TimeBlock {
  id: string;
  date: string;
  part: string;
  start: string;
  end: string;
  title: string;
  category: string;
  catLabel: string;
  energy: string;
  reason: string;
  done: boolean;
  source?: string;
}

export interface Reminder {
  id: string;
  title: string;
  reason: string;
  source: string;
  sourceType?: string;
  action: string;
  dueAt: string;
  status: string;
  followUp: boolean;
  createdAt: string;
}

export interface Fragment {
  id: string;
  type: string;
  title: string;
  raw: string;
  images: any[];
  summary: string;
  detail: string;
  points: string[];
  todos: string[];
  people: string[];
  tags: string[];
  worthRemembering: boolean;
  knowledge: boolean;
  relatedGoal: string | null;
  status: string;
  favorite: boolean;
  createdAt: string;
}

export interface Memory {
  id: string;
  type: string;
  content: string;
  source: string;
  sourceType: string;
  confidence: number;
  confirmed: boolean;
  createdAt: string;
}

export interface Person {
  id: string;
  name: string;
  relation: string;
  since?: string;
  birthday?: string;
  anniversary?: string;
  notes?: string;
  preferences?: string;
  quotes?: string;
  commitments?: string;
  recentInteractions?: string;
  suggestions?: string;
}

export interface KnowledgeItem {
  id: string;
  title: string;
  summary: string;
  topic: string;
  source: string;
  sourceType: string;
  reviewState: string;
  createdAt: string;
}

export interface SolveCase {
  id: string;
  problem: string;
  context?: string;
  domain: string;
  urgency: string;
  agentIds: string[];
  clarifyingQuestions: string[];
  status: string;
  analysis?: any;
  results?: any[];
  deliverables?: any[];
  createdAt: string;
  solvedAt?: string;
}

export interface HealthRecord {
  id: string;
  metric: string;
  value: number;
  time: string;
  source?: string;
}

export interface MoodRecord {
  id: string;
  value: string;
  note?: string;
  time: string;
  createdAt: string;
}

export interface Review {
  id: string;
  period: string;
  date: string;
  stats: any;
  summary: string;
  highlights: string[];
  issues: string[];
  nextActions: string[];
  state: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  time?: string;
}

export interface TodayBrief {
  greeting: string;
  name: string;
  date: string;
  theme: { text: string; emoji: string };
  priorities: { id: string; title: string; time: string; duration: string; category: string }[];
  progress: { done: number; total: number };
  aiProcessed: { fragments: number; tasksGenerated: number; reminders: number; analyses: number };
  energy: { level: string; tip: string };
  reminders: { id: string; title: string; reason: string; source: string; action: string }[];
  health: { sleep: string; steps: string; mood: string };
}

export interface Bootstrap {
  profile: Profile;
  onboarded: boolean;
  agents: Agent[];
  meditations: any[];
  settings: any;
  today: TodayBrief;
  counts: Record<string, number>;
}
