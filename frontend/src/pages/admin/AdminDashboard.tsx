import { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Users, Ban, UserPlus, Languages, TrendingUp, Sparkles } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { adminService } from '@/services/adminService';
import { PlatformAnalytics, AiUsageStats } from '@/types/admin.types';
import { SUPPORTED_LANGUAGES } from '@/constants/languages';

const COLORS = ['#7c3aed', '#2563eb', '#06b6d4', '#a78bfa', '#f472b6', '#facc15', '#34d399', '#fb923c'];

function langName(code: string): string {
  return SUPPORTED_LANGUAGES.find((l) => l.code === code)?.name ?? code;
}

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState<PlatformAnalytics | null>(null);
  const [aiStats, setAiStats] = useState<AiUsageStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [platform, ai] = await Promise.all([
          adminService.getPlatformAnalytics(),
          adminService.getAiUsageStats(),
        ]);
        setAnalytics(platform);
        setAiStats(ai);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const stats = [
    { label: 'Total Users', value: analytics?.totalUsers ?? 0, icon: Users },
    { label: 'Active Users', value: analytics?.activeUsers ?? 0, icon: UserPlus },
    { label: 'Banned Users', value: analytics?.bannedUsers ?? 0, icon: Ban },
    { label: 'Total Translations', value: analytics?.totalTranslations ?? 0, icon: Languages },
    { label: 'New This Week', value: analytics?.newUsersThisWeek ?? 0, icon: TrendingUp },
    { label: 'AI Calls', value: aiStats?.totalCalls ?? 0, icon: Sparkles },
  ];

  const signupData = (analytics?.signupTrend ?? []).map((d) => ({
    date: new Date(d.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    count: d.count,
  }));

  const translationData = (analytics?.translationTrend ?? []).map((d) => ({
    date: new Date(d.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    count: d.count,
  }));

  const languagePieData = (analytics?.topLanguages ?? []).map((l) => ({
    name: langName(l.language),
    value: l.count,
  }));

  const aiActionData = (aiStats?.byAction ?? []).map((a) => ({
    action: a.action.replace('_', ' '),
    count: a.count,
  }));

  return (
    <div>
      <h1 className="text-2xl font-bold">Platform Overview</h1>
      <p className="mt-1 text-slate-500">Usage and growth across the entire platform.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {stats.map(({ label, value, icon: Icon }) => (
          <Card key={label} className="p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs text-slate-500">{label}</p>
              <Icon className="h-4 w-4 text-brand-500" />
            </div>
            <p className="mt-2 text-2xl font-bold">{isLoading ? '—' : value}</p>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="font-semibold">User Signups (30 days)</h2>
          <div className="mt-4 h-64">
            {signupData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={signupData}>
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="count" stroke="#7c3aed" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState />
            )}
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="font-semibold">Translations (30 days)</h2>
          <div className="mt-4 h-64">
            {translationData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={translationData}>
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#2563eb" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState />
            )}
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="font-semibold">Top Languages Platform-Wide</h2>
          <div className="mt-4 h-64">
            {languagePieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={languagePieData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={45}
                    outerRadius={75}
                    paddingAngle={4}
                  >
                    {languagePieData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState />
            )}
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="font-semibold">AI Feature Usage</h2>
          <div className="mt-4 h-64">
            {aiActionData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={aiActionData} layout="vertical">
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} />
                  <YAxis type="category" dataKey="action" width={100} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#06b6d4" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState label="No AI usage yet" />
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

function EmptyState({ label = 'No data yet' }: { label?: string }) {
  return <div className="flex h-full items-center justify-center text-sm text-slate-400">{label}</div>;
}
