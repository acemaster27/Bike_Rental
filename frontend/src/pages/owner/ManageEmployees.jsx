import { useState, useEffect } from 'react';
import { owner } from '../../api';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import GlassCard from '../../components/ui/GlassCard';
import Modal from '../../components/ui/Modal';
import { PageLoader } from '../../components/ui/Spinner';
import { formatDate } from '../../utils';

export default function ManageEmployees() {
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const fetchStaff = async () => {
    try {
      const data = await owner.getStaff();
      setStaffList(data.staff || []);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { fetchStaff(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await owner.createStaff(form);
      setShowAdd(false);
      setForm({ name: '', email: '', password: '' });
      await fetchStaff();
    } catch (err) {
      setError(err.message || 'Failed to add employee');
    }
    setSubmitting(false);
  };

  const handleRemove = async (id) => {
    if (!confirm('Deactivate this employee?')) return;
    try {
      await owner.deleteStaff(id);
      await fetchStaff();
    } catch {}
  };

  if (loading) return <PageLoader />;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Manage Employees</h1>
          <p className="text-gray-500 dark:text-gray-400">{staffList.length} employee{staffList.length !== 1 ? 's' : ''}</p>
        </div>
        <Button onClick={() => setShowAdd(true)}>+ Add Employee</Button>
      </div>

      {staffList.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-lg mb-2">No employees yet</p>
          <p className="text-sm">Add your first employee to get started</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {staffList.map(member => (
            <GlassCard key={member.id} hover={false} className="relative">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-snap-yellow/20 text-snap-yellow rounded-full flex items-center justify-center font-bold text-sm">
                    {member.name[0]?.toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 dark:text-white">{member.name}</h3>
                    <p className="text-xs text-gray-500">{member.email}</p>
                  </div>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full ${member.isActive ? 'bg-cyan-frost/10 text-cyan-frost' : 'bg-gray-200 dark:bg-gray-700 text-gray-400'}`}>
                  {member.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              <p className="text-xs text-gray-400 mb-3">Added {formatDate(member.createdAt)}</p>
              {member.isActive && (
                <Button variant="ghost" size="sm" className="w-full text-danger hover:bg-danger/10" onClick={() => handleRemove(member.id)}>
                  Deactivate
                </Button>
              )}
            </GlassCard>
          ))}
        </div>
      )}

      <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title="Add Employee">
        {error && <div className="bg-danger/10 text-danger text-sm px-4 py-3 rounded-xl mb-4">{error}</div>}
        <form onSubmit={handleAdd} className="space-y-4">
          <Input label="Full Name" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required />
          <Input label="Email" type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required />
          <Input label="Password" type="password" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required />
          <Button type="submit" size="lg" className="w-full" loading={submitting}>Add Employee</Button>
        </form>
      </Modal>
    </div>
  );
}
