import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Play, Rocket, CheckCircle2, AlertTriangle, TrendingUp, Target, ListChecks } from 'lucide-react';
import { Card, SectionTitle, Pill, AiOrb, PrimaryButton } from '../components/ui';
import { api } from '../lib/api';
import type { SolveCase, Agent } from '../lib/types';
import { agentIcons, Brain } from '../lib/icons';

const domainColor: Record<string, string> = { 工作: '#0d9488', 时间: '#3b82f6', 学习: '#10b981', 健康: '#f43f5e', 关系: '#14b8a6', 财务: '#f59e0b', 生活: '#10b981', 事业: '#0d9488' };

export default function SolveDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [sc, setSc] = useState<SolveCase | null>(null);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!id) return;
    api.get<SolveCase>(`/solve/${id}`).then(setSc).catch(() => {});
    api.get<Agent[]>('/agents').then(setAgents).catch(() => {});
  }, [id]);

  const matchedAgents = agents.filter((a) => sc?.agentIds?.includes(a.id));

  async function run() {
    setRunning(true);
    const r = await api.post<any>(`/solve/${id}/run`);
    setSc((prev) => prev ? { ...prev, analysis: r.synthesis, results: r.results, status: 'solved' } : prev);
    setRunning(false);
  }
  async function execute() {
    const r = await api.post<any>(`/solve/${id}/execute`, { deliverable: { type: '行动计划' } });
    setSc((prev) => prev ? { ...prev, status: 'executed' } : prev);
    alert(`已生成 ${r.tasks.length} 个任务，并同步到你的日程。`);
  }

  if (!sc) return <div className="max-w-2xl mx-auto px-5 py-10"><div className="flex justify-center"><div className="w-8 h-8 rounded-full border-[3px] border-lavender border-t-brand animate-spin" /></div></div>;

  const analysis = sc.analysis;
  const stLabel: Record<string, string> = { analyzing: '分析中', running: '分析中', solved: '已解决', executed: '已执行' };
  const color = domainColor[sc.domain] || '#0d9488';

  return (
    <div className="max-w-2xl mx-auto px-5 pb-28 pt-5">
      <div className="flex items-center gap-3 mb-4">
        <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-full bg-card border border-line flex items-center justify-center text-muted shrink-0"><ArrowLeft size={19} /></button>
        <h1 className="text-[20px] font-extrabold flex-1">解决方案</h1>
        <Pill label={stLabel[sc.status] || sc.status} color={color} active />
      </div>

      {/* 问题 */}
      <Card>
        <p className="text-[12px] text-muted">你的问题</p>
        <p className="text-[20px] font-extrabold leading-8 mt-1.5">{sc.problem}</p>
        <div className="flex gap-2 mt-3">
          <Pill label={sc.domain} color={color} active />
          <Pill label={sc.urgency === 'high' ? '紧急' : sc.urgency === 'low' ? '不急' : '一般'} />
        </div>
      </Card>

      {/* 协同专家（横排头像，简洁） */}
      {matchedAgents.length > 0 && (
        <Card className="mt-3">
          <SectionTitle title={`${matchedAgents.length} 位专家协同`} />
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {matchedAgents.map((a) => {
              const Icon = agentIcons[a.icon] || Brain;
              return (
                <div key={a.id} className="flex flex-col items-center gap-1 shrink-0 w-16">
                  <div className="w-11 h-11 rounded-full flex items-center justify-center text-white" style={{ background: `linear-gradient(135deg, ${a.color}, ${a.color}cc)` }}><Icon size={20} /></div>
                  <span className="text-[11px] font-semibold text-ink">{a.name.replace('顾问', '').replace('教练', '').replace('师', '').replace('支持', '')}</span>
                </div>
              );
            })}
          </div>
          {sc.status === 'running' && <p className="text-[12px] text-blue mt-2 animate-pulse-soft">● 专家正在分析…</p>}
        </Card>
      )}

      {/* 开始分析按钮 */}
      {!analysis && (
        <div className="mt-4">
          <PrimaryButton label={running ? '专家正在协同分析…' : '开始协同分析'} onClick={run} disabled={running} icon={running ? undefined : <Play size={17} />} className="w-full" />
        </div>
      )}

      {analysis && (
        <>
          {/* 诊断结论（视觉核心） */}
          <Card className="mt-3 bg-gradient-to-br from-lavender/60 to-white">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp size={18} className="text-brand" />
              <span className="text-[15px] font-bold">诊断结论</span>
            </div>
            <p className="text-[17px] font-bold leading-7 text-ink">{analysis.diagnosis}</p>
            {analysis.causes?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3">
                {analysis.causes.map((c: string, i: number) => (
                  <span key={i} className="px-3 py-1.5 rounded-full bg-white/80 border border-line text-[12px] font-semibold text-ink/80">· {c}</span>
                ))}
              </div>
            )}
          </Card>

          {/* 行动方案（步骤时间轴） */}
          <Card className="mt-3">
            <SectionTitle title="行动步骤" />
            <div className="space-y-0">
              {(analysis.plan || []).map((p: any, i: number) => (
                <div key={i} className="flex gap-3 relative">
                  <div className="flex flex-col items-center">
                    <span className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[13px] font-bold shrink-0" style={{ background: color }}>{i + 1}</span>
                    {i < (analysis.plan || []).length - 1 && <span className="w-px flex-1 bg-line my-1" />}
                  </div>
                  <div className="flex-1 pb-4 -mt-0.5">
                    <p className="text-[14px] font-bold text-ink">{p.title}</p>
                    {p.when && <span className="inline-block text-[11px] text-white rounded-full px-2 py-0.5 mt-1" style={{ background: color }}>{p.when}</span>}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* 效果 + 风险（并排） */}
          <div className="grid grid-cols-2 gap-2.5 mt-3">
            <Card>
              <div className="flex items-center gap-1.5 mb-2">
                <TrendingUp size={15} className="text-green" />
                <span className="text-[13px] font-bold text-green">预期效果</span>
              </div>
              {(analysis.effects || []).map((e: string, i: number) => (
                <p key={i} className="text-[13px] text-ink leading-6 flex items-start gap-1.5"><CheckCircle2 size={14} className="text-green mt-0.5 shrink-0" />{e}</p>
              ))}
            </Card>
            <Card>
              <div className="flex items-center gap-1.5 mb-2">
                <AlertTriangle size={15} className="text-orange" />
                <span className="text-[13px] font-bold text-orange">注意</span>
              </div>
              {(analysis.risks || []).map((r: string, i: number) => (
                <p key={i} className="text-[12px] text-muted leading-5 flex items-start gap-1.5">· {r}</p>
              ))}
            </Card>
          </div>

          {sc.status !== 'executed' ? (
            <div className="mt-4">
              <PrimaryButton label="转为任务并执行" onClick={execute} icon={<Rocket size={17} />} className="w-full" />
            </div>
          ) : (
            <Card className="mt-4 bg-[#e7f8f1] border-green/20 text-center">
              <CheckCircle2 size={26} className="text-green mx-auto" />
              <p className="text-[14px] font-bold mt-2">已转为任务执行</p>
              <button onClick={() => navigate('/time/day')} className="text-brand font-bold text-[13px] mt-1.5">查看日程 →</button>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
