import { useEffect, useState } from 'react';
import { Trash2, Download, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { adminService, downloadBlob } from '@/services/adminService';
import { AdminTranslation } from '@/types/admin.types';
import { SUPPORTED_LANGUAGES } from '@/constants/languages';
import { getErrorMessage } from '@/lib/utils';

function langName(code: string): string {
  return SUPPORTED_LANGUAGES.find((l) => l.code === code)?.name ?? code;
}

export default function AdminTranslations() {
  const [items, setItems] = useState<AdminTranslation[]>([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const load = async () => {
    setIsLoading(true);
    try {
      const res = await adminService.listTranslations({ search: search || undefined, limit: 50 });
      setItems(res.items);
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Failed to load translations'));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const timeout = setTimeout(load, 300);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const handleDelete = async (id: string) => {
    try {
      await adminService.deleteTranslation(id);
      setItems((prev) => prev.filter((t) => t._id !== id));
      toast.success('Translation deleted');
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Delete failed'));
    }
  };

  const handleExport = async () => {
    try {
      const blob = await adminService.exportTranslationsCsv();
      downloadBlob(blob, 'translations-report.csv');
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Export failed'));
    }
  };

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Translations</h1>
          <p className="mt-1 text-slate-500">All translation activity across the platform.</p>
        </div>
        <Button variant="outline" size="sm" onClick={handleExport}>
          <Download className="h-4 w-4" /> Export CSV
        </Button>
      </div>

      <div className="relative mt-6">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input
          placeholder="Search translation text..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      <div className="mt-6 space-y-3">
        {isLoading && <p className="text-center text-sm text-slate-400">Loading...</p>}
        {!isLoading && items.length === 0 && (
          <Card className="p-10 text-center text-sm text-slate-400">No translations found.</Card>
        )}

        {items.map((t) => {
          const user = typeof t.user === 'string' ? { name: 'Unknown', email: t.user } : t.user;
          return (
            <Card key={t._id} className="p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <p className="text-xs font-medium uppercase text-slate-400">
                    {langName(t.sourceLang)} → {langName(t.targetLang)} · {t.provider}
                  </p>
                  <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">{t.sourceText}</p>
                  <p className="mt-2 text-sm font-medium">{t.translatedText}</p>
                  <p className="mt-2 text-xs text-slate-400">
                    {user.name} ({user.email}) · {new Date(t.createdAt).toLocaleString()}
                  </p>
                </div>
                <button
                  onClick={() => handleDelete(t._id)}
                  className="shrink-0 rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
