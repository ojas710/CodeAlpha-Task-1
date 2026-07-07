import { SUPPORTED_LANGUAGES } from '@/constants/languages';
import { cn } from '@/lib/utils';

interface LanguageSelectorProps {
  value: string;
  onChange: (code: string) => void;
  includeAuto?: boolean;
  className?: string;
}

export function LanguageSelector({ value, onChange, includeAuto, className }: LanguageSelectorProps) {
  const options = includeAuto
    ? SUPPORTED_LANGUAGES
    : SUPPORTED_LANGUAGES.filter((l) => l.code !== 'auto');

  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={cn(
        'rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-medium outline-none focus:ring-2 focus:ring-brand-500/30',
        className,
      )}
    >
      {options.map((lang) => (
        <option key={lang.code} value={lang.code}>
          {lang.name}
        </option>
      ))}
    </select>
  );
}
