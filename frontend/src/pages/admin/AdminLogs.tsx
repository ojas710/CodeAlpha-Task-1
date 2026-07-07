import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Card } from '@/components/ui/Card';
import { adminService } from '@/services/adminService';
import { AdminLog } from '@/types/admin.types';
import { getErrorMessage } from '@/lib/utils';

const ACTION_LABELS: Record<string, string> = {
  ban_user: 'Banned user',
  unban_user: 'Unbanned user',
  delete_user: 'Deleted user',
  change_user_role: 'Changed user role',
  delete_translation: 'Deleted translation',
  export_report: 'Exported report',
};

export default function AdminLogs() {
  const [logs, setLogs] = useState<AdminLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await adminService.listLogs();
        setLogs(res.items);
      } catch (err: unknown) {
        toast.error(getErrorMessage(err, 'Failed to load logs'));
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold">Admin Activity Logs</h1>
      <p className="mt-1 text-slate-500">Audit trail of every admin action on the platform.</p>

      <Card className="mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-400">
            <tr>
              <th className="px-5 py-3">Admin</th>
              <th className="px-5 py-3">Action</th>
              <th className="px-5 py-3">Target</th>
              <th className="px-5 py-3">When</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {isLoading && (
              <tr>
                <td colSpan={4} className="px-5 py-6 text-center text-slate-400">
                  Loading...
                </td>
              </tr>
            )}
            {!isLoading && logs.length === 0 && (
              <tr>
                <td colSpan={4} className="px-5 py-6 text-center text-slate-400">
                  No admin actions logged yet.
                </td>
              </tr>
            )}
            {logs.map((log) => {
              const admin = typeof log.admin === 'string' ? { name: log.admin, email: '' } : log.admin;
              const target =
                typeof log.targetUser === 'string'
                  ? { name: log.targetUser, email: '' }
                  : log.targetUser;
              return (
                <tr key={log._id}>
                  <td className="px-5 py-3">
                    <p className="font-medium">{admin.name}</p>
                    <p className="text-xs text-slate-400">{admin.email}</p>
                  </td>
                  <td className="px-5 py-3">{ACTION_LABELS[log.action] ?? log.action}</td>
                  <td className="px-5 py-3 text-slate-500">
                    {target ? `${target.name}${target.email ? ` (${target.email})` : ''}` : '—'}
                  </td>
                  <td className="px-5 py-3 text-slate-400">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
