import { useEffect, useState } from 'react';
import { Star, Trash2, Copy, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { Navbar } from '@/components/layout/Navbar';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { translationService } from '@/services/translationService';
import { Translation } from '@/types/translation.types';
import { SUPPORTED_LANGUAGES } from '@/constants/languages';

function langName(code?: string): string {
  return SUPPORTED_LANGUAGES.find((l) => l.code === code)?.name ?? code ?? '—';
}

export default function History() {
  const [items, setItems] = useState<Translation[]>([]);
  const [search, setSearch] = useState('');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const load = async () => {
    setIsLoading(true);
    try {
      const res = await translationService.getHistory({ search, favoritesOnly, limit: 50 });
      setItems(res.items);
    } catch {
      toast.error('Failed to load history');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const timeout = setTimeout(load, 300);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, favoritesOnly]);

  const handleFavorite = async (id: string) => {
    const updated = await translationService.toggleFavorite(id);
    setItems((prev) => prev.map((t) => (t._id === id ? updated : t)));
  };

  const handleDelete = async (id: string) => {
    await translationService.deleteTranslation(id);
    setItems((prev) => prev.filter((t) => t._id !== id));
    toast.success('Translation deleted');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />

      <div className="mx-auto max-w-5xl px-6 py-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold">Translation History</h1>
            <p className="mt-1 text-slate-500">Every translation you've made, searchable and saved.</p>
          </div>
          <Button
            variant={favoritesOnly ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setFavoritesOnly((f) => !f)}
          >
            <Star className={`h-4 w-4 ${favoritesOnly ? 'fill-white' : ''}`} /> Favorites
          </Button>
        </div>

        <div className="relative mt-6">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="Search your translations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        <div className="mt-6 space-y-3">
          {isLoading && <p className="text-center text-sm text-slate-400">Loading...</p>}

          {!isLoading && items.length === 0 && (
            <Card className="p-10 text-center text-sm text-slate-400">
              No translations found. Try translating something first.
            </Card>
          )}

          {items.map((t) => (
            <Card key={t._id} className="p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <p className="text-xs font-medium uppercase text-slate-400">
                    {langName(t.detectedLang ?? t.sourceLang)} → {langName(t.targetLang)}
                  </p>
                  <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">{t.sourceText}</p>
                  <p className="mt-2 text-sm font-medium">{t.translatedText}</p>
                  <p className="mt-2 text-xs text-slate-400">
                    {new Date(t.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(t.translatedText);
                      toast.success('Copied');
                    }}
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleFavorite(t._id)}
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Star className={`h-4 w-4 ${t.isFavorite ? 'fill-yellow-400 text-yellow-400' : ''}`} />
                  </button>
                  <button
                    onClick={() => handleDelete(t._id)}
                    className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
