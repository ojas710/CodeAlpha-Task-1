import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, Languages, ScrollText, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

const links = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/translations', label: 'Translations', icon: Languages },
  { to: '/admin/logs', label: 'Admin Logs', icon: ScrollText },
];

export function AdminSidebar() {
  return (
    <aside className="flex gap-2 overflow-x-auto border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 lg:w-64 lg:shrink-0 lg:flex-col lg:overflow-visible lg:border-b-0 lg:border-r lg:px-4 lg:py-6">
      <div className="mb-4 hidden items-center gap-2 px-2 lg:flex">
        <ShieldCheck className="h-5 w-5 text-brand-600" />
        <span className="font-semibold">Admin Panel</span>
      </div>
      {links.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            cn(
              'flex shrink-0 items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition',
              isActive
                ? 'bg-brand-gradient text-white shadow-md'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800',
            )
          }
        >
          <Icon className="h-4 w-4 shrink-0" />
          <span className="whitespace-nowrap">{label}</span>
        </NavLink>
      ))}
    </aside>
  );
}
