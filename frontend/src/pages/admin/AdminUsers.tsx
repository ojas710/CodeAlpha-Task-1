import { useEffect, useState } from 'react';
import { Ban, CheckCircle2, Trash2, Download, ShieldCheck, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { adminService, downloadBlob } from '@/services/adminService';
import { AdminUser } from '@/types/admin.types';
import { getErrorMessage } from '@/lib/utils';

export default function AdminUsers() {
  const [items, setItems] = useState<AdminUser[]>([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<'all' | 'active' | 'banned'>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const load = async () => {
    setIsLoading(true);
    try {
      const res = await adminService.listUsers({
        search: search || undefined,
        status: status === 'all' ? undefined : status,
        limit: 50,
      });
      setItems(res.items);
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Failed to load users'));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const timeout = setTimeout(load, 300);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, status]);

  const handleBanToggle = async (u: AdminUser) => {
    try {
      const updated = u.isBanned ? await adminService.unbanUser(u._id) : await adminService.banUser(u._id);
      setItems((prev) => prev.map((item) => (item._id === u._id ? updated : item)));
      toast.success(updated.isBanned ? 'User banned' : 'User unbanned');
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Action failed'));
    }
  };

  const handleRoleToggle = async (u: AdminUser) => {
    const newRole = u.role === 'admin' ? 'user' : 'admin';
    try {
      const updated = await adminService.changeUserRole(u._id, newRole);
      setItems((prev) => prev.map((item) => (item._id === u._id ? updated : item)));
      toast.success(`Role updated to ${newRole}`);
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Role change failed'));
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await adminService.deleteUser(id);
      setItems((prev) => prev.filter((u) => u._id !== id));
      toast.success('User deleted');
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Delete failed'));
    } finally {
      setConfirmDeleteId(null);
    }
  };

  const handleExport = async () => {
    try {
      const blob = await adminService.exportUsersCsv();
      downloadBlob(blob, 'users-report.csv');
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Export failed'));
    }
  };

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Users</h1>
          <p className="mt-1 text-slate-500">Manage accounts, roles, and bans.</p>
        </div>
        <Button variant="outline" size="sm" onClick={handleExport}>
          <Download className="h-4 w-4" /> Export CSV
        </Button>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex gap-2">
          {(['all', 'active', 'banned'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setStatus(s)}
              className={`rounded-lg px-3 py-2 text-sm font-medium capitalize transition ${
                status === s
                  ? 'bg-brand-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <Card className="mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-400">
            <tr>
              <th className="px-5 py-3">Name</th>
              <th className="px-5 py-3">Email</th>
              <th className="px-5 py-3">Role</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Joined</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {isLoading && (
              <tr>
                <td colSpan={6} className="px-5 py-6 text-center text-slate-400">
                  Loading...
                </td>
              </tr>
            )}
            {!isLoading && items.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-6 text-center text-slate-400">
                  No users found.
                </td>
              </tr>
            )}
            {items.map((u) => (
              <tr key={u._id}>
                <td className="px-5 py-3 font-medium">{u.name}</td>
                <td className="px-5 py-3 text-slate-500">{u.email}</td>
                <td className="px-5 py-3">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      u.role === 'admin'
                        ? 'bg-brand-100 text-brand-700 dark:bg-brand-700/30 dark:text-brand-300'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {u.role}
                  </span>
                </td>
                <td className="px-5 py-3">
                  {u.isBanned ? (
                    <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-600 dark:bg-red-950 dark:text-red-400">
                      Banned
                    </span>
                  ) : (
                    <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700 dark:bg-green-950 dark:text-green-400">
                      Active
                    </span>
                  )}
                </td>
                <td className="px-5 py-3 text-slate-400">
                  {new Date(u.createdAt).toLocaleDateString()}
                </td>
                <td className="px-5 py-3">
                  <div className="flex justify-end gap-1">
                    <button
                      title={u.role === 'admin' ? 'Demote to user' : 'Promote to admin'}
                      onClick={() => handleRoleToggle(u)}
                      className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <ShieldCheck className="h-4 w-4" />
                    </button>
                    <button
                      title={u.isBanned ? 'Unban user' : 'Ban user'}
                      onClick={() => handleBanToggle(u)}
                      disabled={u.role === 'admin'}
                      className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
                    >
                      {u.isBanned ? <CheckCircle2 className="h-4 w-4" /> : <Ban className="h-4 w-4" />}
                    </button>
                    <button
                      title="Delete user"
                      onClick={() => setConfirmDeleteId(u._id)}
                      disabled={u.role === 'admin'}
                      className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950 disabled:opacity-30"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-6">
          <Card className="w-full max-w-sm p-6">
            <h3 className="font-semibold">Delete this user?</h3>
            <p className="mt-2 text-sm text-slate-500">
              This permanently deletes the account and all of their translations. This cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setConfirmDeleteId(null)}>
                Cancel
              </Button>
              <button
                onClick={() => handleDelete(confirmDeleteId)}
                className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
