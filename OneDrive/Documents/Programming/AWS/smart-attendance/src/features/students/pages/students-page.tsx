import { useState } from 'react';
import { Users, Plus, Search, MoreVertical } from 'lucide-react';
import { cn } from '@/shared/lib/utils';

interface Student {
  id: string;
  name: string;
  email: string;
  department: string;
  status: 'ACTIVE' | 'INACTIVE';
}

const MOCK_STUDENTS: Student[] = [
  { id: 'STU001', name: 'Alice Smith', email: 'alice@college.edu', department: 'Computer Science', status: 'ACTIVE' },
  { id: 'STU002', name: 'Bob Jones', email: 'bob@college.edu', department: 'Mechanical', status: 'ACTIVE' },
  { id: 'STU003', name: 'Charlie Brown', email: 'charlie@college.edu', department: 'Electronics', status: 'INACTIVE' },
];

export function StudentsPage() {
  const [students, setStudents] = useState<Student[]>(MOCK_STUDENTS);
  const [isAdding, setIsAdding] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('');

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    const newStudent: Student = {
      id: `STU00${students.length + 1}`,
      name,
      email,
      department,
      status: 'ACTIVE',
    };
    setStudents([...students, newStudent]);
    setIsAdding(false);
    setName('');
    setEmail('');
    setDepartment('');
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Users className="w-6 h-6 text-brand-500" />
            Students Management
          </h1>
          <p className="text-[var(--color-text-muted)]">Manage student records and enrollments</p>
        </div>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-2 px-4 py-2 bg-brand-500 text-white rounded-xl hover:bg-brand-600 transition-colors text-sm font-medium"
        >
          {isAdding ? 'Cancel' : <><Plus className="w-4 h-4" /> Add Student</>}
        </button>
      </div>

      {isAdding && (
        <div className="bg-[var(--color-bg-elevated)] p-6 rounded-2xl border border-[var(--color-border)] animate-in slide-in-from-top-4 fade-in">
          <h2 className="text-lg font-semibold mb-4">Add New Student</h2>
          <form onSubmit={handleAddStudent} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm text-[var(--color-text-secondary)] mb-1">Full Name</label>
              <input required value={name} onChange={e => setName(e.target.value)} className="w-full px-4 py-2 rounded-xl bg-[var(--color-surface-base)] border border-[var(--color-border)] text-sm" placeholder="John Doe" />
            </div>
            <div>
              <label className="block text-sm text-[var(--color-text-secondary)] mb-1">College Email</label>
              <input required type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full px-4 py-2 rounded-xl bg-[var(--color-surface-base)] border border-[var(--color-border)] text-sm" placeholder="john@college.edu" />
            </div>
            <div>
              <label className="block text-sm text-[var(--color-text-secondary)] mb-1">Department</label>
              <input required value={department} onChange={e => setDepartment(e.target.value)} className="w-full px-4 py-2 rounded-xl bg-[var(--color-surface-base)] border border-[var(--color-border)] text-sm" placeholder="Computer Science" />
            </div>
            <div className="md:col-span-3 flex justify-end">
              <button type="submit" className="px-6 py-2 bg-brand-500 text-white rounded-xl text-sm font-medium hover:bg-brand-600">
                Save Student
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-[var(--color-bg-elevated)] rounded-2xl border border-[var(--color-border)] overflow-hidden">
        <div className="p-4 border-b border-[var(--color-border)] flex gap-4 items-center">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-text-muted)]" />
            <input placeholder="Search students..." className="w-full pl-9 pr-4 py-2 rounded-lg bg-[var(--color-surface-base)] border border-[var(--color-border)] text-sm" />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[var(--color-surface-base)] border-b border-[var(--color-border)] text-[var(--color-text-secondary)]">
              <tr>
                <th className="px-6 py-4 font-medium">ID</th>
                <th className="px-6 py-4 font-medium">Student Name</th>
                <th className="px-6 py-4 font-medium">Department</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {students.map((student) => (
                <tr key={student.id} className="hover:bg-[var(--color-surface-hover)] transition-colors">
                  <td className="px-6 py-4 font-mono text-xs">{student.id}</td>
                  <td className="px-6 py-4">
                    <div className="font-medium">{student.name}</div>
                    <div className="text-xs text-[var(--color-text-muted)]">{student.email}</div>
                  </td>
                  <td className="px-6 py-4">{student.department}</td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "px-2.5 py-1 rounded-full text-xs font-medium border",
                      student.status === 'ACTIVE' ? "bg-green-500/10 text-green-600 border-green-500/20" : "bg-red-500/10 text-red-600 border-red-500/20"
                    )}>
                      {student.status}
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
