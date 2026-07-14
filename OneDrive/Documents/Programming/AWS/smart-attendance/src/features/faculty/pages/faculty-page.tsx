import { useState } from 'react';
import { GraduationCap, Plus, Search, MoreVertical } from 'lucide-react';
import { cn } from '@/shared/lib/utils';

interface Faculty {
  id: string;
  name: string;
  email: string;
  department: string;
  role: 'HOD' | 'FACULTY' | 'CLASS_INCHARGE';
  status: 'ACTIVE' | 'INACTIVE';
}

const MOCK_FACULTY: Faculty[] = [
  { id: 'FAC001', name: 'Dr. Alan Turing', email: 'alan@college.edu', department: 'Computer Science', role: 'HOD', status: 'ACTIVE' },
  { id: 'FAC002', name: 'Dr. Marie Curie', email: 'marie@college.edu', department: 'Physics', role: 'FACULTY', status: 'ACTIVE' },
  { id: 'FAC003', name: 'Prof. John Doe', email: 'john@college.edu', department: 'Computer Science', role: 'CLASS_INCHARGE', status: 'INACTIVE' },
];

export function FacultyPage() {
  const [faculty, setFaculty] = useState<Faculty[]>(MOCK_FACULTY);
  const [isAdding, setIsAdding] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('');
  const [role, setRole] = useState<Faculty['role']>('FACULTY');

  const handleAddFaculty = (e: React.FormEvent) => {
    e.preventDefault();
    const newFaculty: Faculty = {
      id: `FAC00${faculty.length + 1}`,
      name,
      email,
      department,
      role,
      status: 'ACTIVE',
    };
    setFaculty([...faculty, newFaculty]);
    setIsAdding(false);
    setName('');
    setEmail('');
    setDepartment('');
    setRole('FACULTY');
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-brand-500" />
            Faculty Management
          </h1>
          <p className="text-[var(--color-text-muted)]">Manage professors, HODs, and class incharges</p>
        </div>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-2 px-4 py-2 bg-brand-500 text-white rounded-xl hover:bg-brand-600 transition-colors text-sm font-medium"
        >
          {isAdding ? 'Cancel' : <><Plus className="w-4 h-4" /> Add Faculty</>}
        </button>
      </div>

      {isAdding && (
        <div className="bg-[var(--color-bg-elevated)] p-6 rounded-2xl border border-[var(--color-border)] animate-in slide-in-from-top-4 fade-in">
          <h2 className="text-lg font-semibold mb-4">Add New Faculty Member</h2>
          <form onSubmit={handleAddFaculty} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm text-[var(--color-text-secondary)] mb-1">Full Name</label>
              <input required value={name} onChange={e => setName(e.target.value)} className="w-full px-4 py-2 rounded-xl bg-[var(--color-surface-base)] border border-[var(--color-border)] text-sm" placeholder="Dr. Jane Smith" />
            </div>
            <div>
              <label className="block text-sm text-[var(--color-text-secondary)] mb-1">College Email</label>
              <input required type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full px-4 py-2 rounded-xl bg-[var(--color-surface-base)] border border-[var(--color-border)] text-sm" placeholder="jane@college.edu" />
            </div>
            <div>
              <label className="block text-sm text-[var(--color-text-secondary)] mb-1">Department</label>
              <input required value={department} onChange={e => setDepartment(e.target.value)} className="w-full px-4 py-2 rounded-xl bg-[var(--color-surface-base)] border border-[var(--color-border)] text-sm" placeholder="Computer Science" />
            </div>
            <div>
              <label className="block text-sm text-[var(--color-text-secondary)] mb-1">Role</label>
              <select value={role} onChange={e => setRole(e.target.value as Faculty['role'])} className="w-full px-4 py-2 rounded-xl bg-[var(--color-surface-base)] border border-[var(--color-border)] text-sm">
                <option value="FACULTY">Faculty</option>
                <option value="CLASS_INCHARGE">Class Incharge</option>
                <option value="HOD">Head of Department</option>
              </select>
            </div>
            <div className="lg:col-span-4 flex justify-end">
              <button type="submit" className="px-6 py-2 bg-brand-500 text-white rounded-xl text-sm font-medium hover:bg-brand-600">
                Save Faculty
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-[var(--color-bg-elevated)] rounded-2xl border border-[var(--color-border)] overflow-hidden">
        <div className="p-4 border-b border-[var(--color-border)] flex gap-4 items-center">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-text-muted)]" />
            <input placeholder="Search faculty..." className="w-full pl-9 pr-4 py-2 rounded-lg bg-[var(--color-surface-base)] border border-[var(--color-border)] text-sm" />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[var(--color-surface-base)] border-b border-[var(--color-border)] text-[var(--color-text-secondary)]">
              <tr>
                <th className="px-6 py-4 font-medium">ID</th>
                <th className="px-6 py-4 font-medium">Faculty Name</th>
                <th className="px-6 py-4 font-medium">Department</th>
                <th className="px-6 py-4 font-medium">Role</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {faculty.map((member) => (
                <tr key={member.id} className="hover:bg-[var(--color-surface-hover)] transition-colors">
                  <td className="px-6 py-4 font-mono text-xs">{member.id}</td>
                  <td className="px-6 py-4">
                    <div className="font-medium">{member.name}</div>
                    <div className="text-xs text-[var(--color-text-muted)]">{member.email}</div>
                  </td>
                  <td className="px-6 py-4">{member.department}</td>
                  <td className="px-6 py-4">
                    <span className="px-2.5 py-1 rounded-full text-xs font-medium border bg-purple-500/10 text-purple-600 border-purple-500/20">
                      {member.role}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "px-2.5 py-1 rounded-full text-xs font-medium border",
                      member.status === 'ACTIVE' ? "bg-green-500/10 text-green-600 border-green-500/20" : "bg-red-500/10 text-red-600 border-red-500/20"
                    )}>
                      {member.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button className="p-2 hover:bg-[var(--color-border)] rounded-lg text-[var(--color-text-muted)] transition-colors">
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
