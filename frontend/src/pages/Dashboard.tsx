import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Languages, Star, TrendingUp, Globe2 } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { translationService } from '@/services/translationService';
import { AnalyticsResponse, Translation } from '@/types/translation.types';
import { SUPPORTED_LANGUAGES } from '@/constants/languages';

const COLORS = ['#7c3aed', '#2563eb', '#06b6d4', '#a78bfa', '#f472b6'];

function langName(code: string): string {
  return SUPPORTED_LANGUAGES.find((l) => l.code === code)?.name ?? code;
}

export default function Dashboard() {
  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null);
  const [recent, setRecent] = useState<Translation[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [analyticsRes, historyRes] = await Promise.all([
          translationService.getAnalytics(),
          translationService.getHistory({ limit: 5 }),
        ]);
        setAnalytics(analyticsRes);
        setRecent(historyRes.items);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const stats = [
    {
      label: 'Total Translations',
      value: analytics?.totalTranslations ?? 0,
      icon: Languages,
    },
    { label: 'Favorites', value: analytics?.favoritesCount ?? 0, icon: Star },
    { label: 'Languages Used', value: analytics?.languagesUsedCount ?? 0, icon: Globe2 },
    { label: 'This Week', value: analytics?.weeklyCount ?? 0, icon: TrendingUp },
  ];

  const chartData = (analytics?.dailyActivity ?? []).map((d) => ({
    date: new Date(d.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    count: d.count,
  }));

  const pieData = (analytics?.topLanguages ?? []).map((l) => ({
    name: langName(l.language),
    value: l.count,
  }));

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />

      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold">
              Welcome back 👋
            </h1>
            <p className="mt-1 text-slate-500">Here's what's happening with your translations.</p>
          </div>
          <Link to="/translate">
            <Button>Start translating</Button>
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map(({ label, value, icon: Icon }) => (
            <Card key={label} className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">{label}</p>
                <Icon className="h-4 w-4 text-brand-500" />
              </div>
              <p className="mt-2 text-3xl font-bold">{isLoading ? '—' : value}</p>
            </Card>
          ))}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <Card className="p-6 lg:col-span-2">
            <h2 className="font-semibold">Weekly Activity</h2>
            <p className="text-sm text-slate-500">Translations over the last 30 days</p>
            <div className="mt-4 h-64">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#7c3aed" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-slate-400">
                  No activity yet
                </div>
              )}
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="font-semibold">Top Languages</h2>
            <p className="text-sm text-slate-500">Your most translated-to languages</p>
            <div className="mt-4 h-64">
              {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={45}
                      outerRadius={75}
                      paddingAngle={4}
                    >
                      {pieData.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-slate-400">
                  No data yet
                </div>
              )}
            </div>
          </Card>
        </div>

        <Card className="mt-6 p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Recent Translations</h2>
            <Link to="/history" className="text-sm font-medium text-brand-600 hover:underline">
              View all
            </Link>
          </div>

          {recent.length === 0 ? (
            <p className="mt-6 text-center text-sm text-slate-400">
              No translations yet. Head to the Translator to get started.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
              {recent.map((t) => (
                <div key={t._id} className="py-3">
                  <p className="text-xs uppercase text-slate-400">
                    {langName(t.detectedLang ?? t.sourceLang)} → {langName(t.targetLang)}
                  </p>
                  <p className="mt-1 text-sm">{t.translatedText}</p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
