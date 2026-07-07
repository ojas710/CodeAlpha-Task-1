import { X, Keyboard } from 'lucide-react';
import { Card } from '@/components/ui/Card';

interface ShortcutsHelpModalProps {
  shortcuts: Array<{ keys: string; description: string }>;
  onClose: () => void;
}

function formatKeys(keys: string): string {
  return keys
    .split('+')
    .map((k) => (k === 'ctrl' ? 'Ctrl' : k === 'shift' ? 'Shift' : k === 'alt' ? 'Alt' : k.toUpperCase()))
    .join(' + ');
}

export function ShortcutsHelpModal({ shortcuts, onClose }: ShortcutsHelpModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-6">
      <Card className="w-full max-w-md p-6">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-2 font-semibold">
            <Keyboard className="h-4 w-4 text-brand-600" /> Keyboard Shortcuts
          </h3>
          <button onClick={onClose} className="rounded-lg p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
          {shortcuts.map((s) => (
            <div key={s.keys} className="flex items-center justify-between py-2.5 text-sm">
              <span className="text-slate-600 dark:text-slate-300">{s.description}</span>
              <kbd className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-1 font-mono text-xs">
                {formatKeys(s.keys)}
              </kbd>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
