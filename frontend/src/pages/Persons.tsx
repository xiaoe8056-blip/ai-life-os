import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Users } from 'lucide-react';
import { Card, PageHeader, Pill, Empty, PrimaryButton } from '../components/ui';
import { api } from '../lib/api';
import type { Person } from '../lib/types';

export default function Persons() {
  const navigate = useNavigate();
  const [persons, setPersons] = useState<Person[]>([]);

  useEffect(() => { api.get<Person[]>('/persons').then(setPersons).catch(() => {}); }, []);

  async function add() {
    const name = prompt('输入重要的人的名字：');
    if (!name) return;
    const p = await api.post<Person>('/persons', { name, relation: '朋友' });
    setPersons((prev) => [...prev, p]);
    navigate(`/persons/${p.id}`);
  }

  return (
    <div className="max-w-2xl mx-auto px-5 pb-28 pt-5">
      <PageHeader title="重要的人" subtitle="记住对你重要的人，兑现每一份承诺" />

      <div className="flex justify-end mb-3">
        <PrimaryButton label="添加人物" onClick={add} icon={<Plus size={18} />} className="h-11 px-5 text-[14px]" />
      </div>

      {persons.length === 0 ? (
        <Empty icon={<Users size={26} />} title="还没有重要的人" desc="AI 会在对话中记住你的家人、朋友和伙伴，也会提醒你兑现对他们的承诺。" action="添加一位" onAction={add} />
      ) : (
        <div className="space-y-3">
          {persons.map((p) => (
            <button key={p.id} onClick={() => navigate(`/persons/${p.id}`)} className="w-full text-left">
              <Card className="flex items-center gap-4 hover:shadow-float transition-shadow">
                <div className="w-14 h-14 rounded-full bg-lavender flex items-center justify-center text-[22px] font-black text-brand shrink-0">{p.name?.slice(0, 1)}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-[16px] font-extrabold">{p.name}</p>
                  <p className="text-[12px] text-muted mt-0.5">{p.relation}{p.since ? ` · 认识于 ${p.since}` : ''}</p>
                  {p.notes && <p className="text-[12px] text-[#555b70] mt-1 truncate">{p.notes}</p>}
                </div>
                <Pill label={p.relation} />
              </Card>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
