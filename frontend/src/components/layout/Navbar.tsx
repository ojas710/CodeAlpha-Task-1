import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Languages,
  Moon,
  Sun,
  Menu,
  X,
  ShieldCheck,
  ChevronDown,
  FileText,
  ScanText,
  MessagesSquare,
} from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { Button } from '@/components/ui/Button';

export function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const navigate = useNavigate();

  const moreLinks = [
    { to: '/documents', label: 'Document Translation', icon: FileText },
    { to: '/scan', label: 'Scan & Translate', icon: ScanText },
    { to: '/conversation', label: 'Live Conversation', icon: MessagesSquare },
  ];

  return (
    <header className="sticky top-0 z-50 glass">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-gradient bg-300% animate-gradientShift">
            <Languages className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-bold">LinguaAI Pro</span>
        </Link>

        <div className="flex items-center gap-3">
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="rounded-lg p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          <div className="hidden items-center gap-2 md:flex">
            <Button variant="ghost" size="sm" onClick={() => navigate('/translate')}>
              Translate
            </Button>
            <Button variant="ghost" size="sm" onClick={() => navigate('/ai-tools')}>
              AI Tools
            </Button>
            <Button variant="ghost" size="sm" onClick={() => navigate('/history')}>
              History
            </Button>

            <div className="relative">
              <Button variant="ghost" size="sm" onClick={() => setMoreOpen((o) => !o)}>
                More <ChevronDown className="h-3.5 w-3.5" />
              </Button>
              {moreOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setMoreOpen(false)} />
                  <div className="absolute right-0 z-20 mt-2 w-56 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2 shadow-lg">
                    {moreLinks.map(({ to, label, icon: Icon }) => (
                      <button
                        key={to}
                        onClick={() => {
                          navigate(to);
                          setMoreOpen(false);
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <Icon className="h-4 w-4" /> {label}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            <Button variant="outline" size="sm" onClick={() => navigate('/dashboard')}>
              Dashboard
            </Button>
            <Button variant="ghost" size="sm" onClick={() => navigate('/admin')}>
              <ShieldCheck className="h-4 w-4" /> Admin
            </Button>
          </div>

          <button className="md:hidden" onClick={() => setOpen((o) => !o)} aria-label="Menu">
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </nav>

      {open && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          className="md:hidden border-t border-slate-200 dark:border-slate-800 px-6 py-4 space-y-3"
        >
          <button className="block w-full text-left text-sm font-medium" onClick={() => navigate('/translate')}>Translate</button>
          <button className="block w-full text-left text-sm font-medium" onClick={() => navigate('/ai-tools')}>AI Tools</button>
          <button className="block w-full text-left text-sm font-medium" onClick={() => navigate('/history')}>History</button>
          {moreLinks.map(({ to, label }) => (
            <button key={to} className="block w-full text-left text-sm font-medium" onClick={() => navigate(to)}>
              {label}
            </button>
          ))}
          <button className="block w-full text-left text-sm font-medium" onClick={() => navigate('/dashboard')}>Dashboard</button>
          <button className="block w-full text-left text-sm font-medium" onClick={() => navigate('/admin')}>Admin</button>
        </motion.div>
      )}
    </header>
  );
}
