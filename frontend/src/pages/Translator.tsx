import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Copy,
  Download,
  Mic,
  Share2,
  Volume2,
  Loader2,
  Star,
  GraduationCap,
  QrCode,
  FileDown,
  Keyboard,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Textarea } from '@/components/ui/Textarea';
import { LanguageSelector } from '@/components/translator/LanguageSelector';
import { ShareQrModal } from '@/components/ShareQrModal';
import { ShortcutsHelpModal } from '@/components/ShortcutsHelpModal';
import { translationService } from '@/services/translationService';
import { aiService } from '@/services/aiService';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { useSpeechSynthesis } from '@/hooks/useSpeechSynthesis';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { exportToPdf, exportToWord } from '@/lib/exportUtils';
import { Translation } from '@/types/translation.types';
import { getErrorMessage } from '@/lib/utils';

function useTypewriter(fullText: string, speedMs = 12) {
  const [displayed, setDisplayed] = useState('');

  useEffect(() => {
    if (!fullText) {
      setDisplayed('');
      return;
    }

    setDisplayed('');
    let i = 0;
    const interval = setInterval(() => {
      i += 1;
      setDisplayed(fullText.slice(0, i));
      if (i >= fullText.length) clearInterval(interval);
    }, speedMs);

    return () => clearInterval(interval);
  }, [fullText, speedMs]);

  return displayed;
}

export default function Translator() {
  const [sourceText, setSourceText] = useState('');
  const [sourceLang, setSourceLang] = useState('auto');
  const [targetLang, setTargetLang] = useState('es');
  const [result, setResult] = useState<Translation | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [learning, setLearning] = useState<{
    breakdown: Array<{ phrase: string; meaning: string; note: string }>;
    grammarNotes: string[];
  } | null>(null);
  const [isLearningLoading, setIsLearningLoading] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  const typedOutput = useTypewriter(result?.translatedText ?? '');
  const tts = useSpeechSynthesis();
  const stt = useSpeechRecognition({
    lang: sourceLang === 'auto' ? 'en-US' : sourceLang,
    onResult: (transcript) => setSourceText((prev) => (prev ? `${prev} ${transcript}` : transcript)),
  });

  const runTranslate = async (text: string) => {
    if (!text.trim()) {
      setResult(null);
      return;
    }
    setIsTranslating(true);
    try {
      const translation = await translationService.translate({
        text,
        sourceLang,
        targetLang,
      });
      setResult(translation);
      setLearning(null);
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Translation failed'));
    } finally {
      setIsTranslating(false);
    }
  };

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => runTranslate(sourceText), 600);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sourceText, sourceLang, targetLang]);

  const handleSwap = () => {
    if (sourceLang === 'auto') {
      toast('Pick a specific source language to swap', { icon: '↔️' });
      return;
    }
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    setSourceText(result?.translatedText ?? '');
  };

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(result.translatedText);
    toast.success('Copied to clipboard');
  };

  const handleDownload = () => {
    if (!result) return;
    const blob = new Blob([result.translatedText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'translation.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleShare = async () => {
    if (!result) return;
    if (navigator.share) {
      await navigator.share({ text: result.translatedText, title: 'LinguaAI Pro Translation' });
    } else {
      await navigator.clipboard.writeText(result.translatedText);
      toast.success('Share not supported — copied instead');
    }
  };

  const handleFavorite = async () => {
    if (!result) return;
    const updated = await translationService.toggleFavorite(result._id);
    setResult(updated);
    toast.success(updated.isFavorite ? 'Added to favorites' : 'Removed from favorites');
  };

  const handleLearningMode = async () => {
    if (!result) return;
    setIsLearningLoading(true);
    try {
      const breakdown = await aiService.learningMode(
        result.sourceText,
        result.translatedText,
        result.detectedLang ?? result.sourceLang,
        result.targetLang,
      );
      setLearning(breakdown);
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Learning mode failed'));
    } finally {
      setIsLearningLoading(false);
    }
  };

  const shortcutList = [
    { keys: 'ctrl+shift+x', description: 'Swap languages' },
    { keys: 'ctrl+shift+c', description: 'Copy translation' },
    { keys: 'ctrl+shift+d', description: 'Download translation (.txt)' },
    { keys: '?', description: 'Show this shortcuts help' },
  ];

  useKeyboardShortcuts([
    { keys: 'ctrl+shift+x', description: 'Swap languages', handler: handleSwap },
    { keys: 'ctrl+shift+c', description: 'Copy translation', handler: handleCopy },
    { keys: 'ctrl+shift+d', description: 'Download translation', handler: handleDownload },
    { keys: '?', description: 'Show shortcuts', handler: () => setShowShortcuts(true) },
  ]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />

      <div className="mx-auto max-w-5xl px-6 py-10">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Translator</h1>
            <p className="mt-1 text-slate-500">
              Translate instantly across 100+ languages, powered by AI.
            </p>
          </div>
          <button
            onClick={() => setShowShortcuts(true)}
            className="hidden items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 sm:flex"
          >
            <Keyboard className="h-3.5 w-3.5" /> Shortcuts
          </button>
        </div>

        <Card className="mt-6 overflow-hidden">
          <div className="grid divide-y divide-slate-200 dark:divide-slate-800 md:grid-cols-2 md:divide-x md:divide-y-0">
            {/* Source */}
            <div className="p-5">
              <div className="mb-3 flex items-center justify-between">
                <LanguageSelector value={sourceLang} onChange={setSourceLang} includeAuto />
                {stt.isSupported && (
                  <button
                    onClick={() => (stt.isListening ? stt.stop() : stt.start())}
                    className={`rounded-lg p-2 transition ${
                      stt.isListening
                        ? 'bg-red-500 text-white animate-pulse'
                        : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                    aria-label="Speech to text"
                  >
                    <Mic className="h-4 w-4" />
                  </button>
                )}
              </div>
              <Textarea
                rows={8}
                placeholder="Type or paste text to translate..."
                value={sourceText}
                onChange={(e) => setSourceText(e.target.value)}
                maxLength={5000}
              />
              <p className="mt-2 text-right text-xs text-slate-400">{sourceText.length}/5000</p>
            </div>

            {/* Target */}
            <div className="relative p-5">
              <button
                onClick={handleSwap}
                className="absolute -left-4 top-6 z-10 hidden h-8 w-8 items-center justify-center rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow md:flex"
                aria-label="Swap languages"
              >
                <ArrowLeftRight className="h-4 w-4" />
              </button>

              <div className="mb-3 flex items-center justify-between">
                <LanguageSelector value={targetLang} onChange={setTargetLang} />
                <div className="flex items-center gap-1">
                  {isTranslating && <Loader2 className="h-4 w-4 animate-spin text-slate-400" />}
                  <button
                    onClick={() => tts.speak(result?.translatedText ?? '', targetLang)}
                    disabled={!result}
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
                    aria-label="Listen"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={handleFavorite}
                    disabled={!result}
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
                    aria-label="Favorite"
                  >
                    <Star className={`h-4 w-4 ${result?.isFavorite ? 'fill-yellow-400 text-yellow-400' : ''}`} />
                  </button>
                </div>
              </div>

              <div className="min-h-[160px] rounded-xl bg-slate-50 dark:bg-slate-800/50 px-4 py-3 text-base">
                {typedOutput || <span className="text-slate-400">Translation will appear here</span>}
              </div>

              <div className="mt-3 flex justify-end gap-2">
                <Button variant="ghost" size="sm" onClick={handleCopy} disabled={!result}>
                  <Copy className="h-4 w-4" /> Copy
                </Button>
                <Button variant="ghost" size="sm" onClick={handleDownload} disabled={!result}>
                  <Download className="h-4 w-4" /> Download
                </Button>
                <Button variant="ghost" size="sm" onClick={handleShare} disabled={!result}>
                  <Share2 className="h-4 w-4" /> Share
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLearningMode}
                  disabled={!result}
                  isLoading={isLearningLoading}
                >
                  <GraduationCap className="h-4 w-4" /> Learning Mode
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setShowQr(true)} disabled={!result}>
                  <QrCode className="h-4 w-4" /> QR
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    result &&
                    exportToPdf({
                      title: 'LinguaAI Pro — Translation',
                      sourceLabel: `Source (${result.detectedLang ?? result.sourceLang})`,
                      sourceText: result.sourceText,
                      targetLabel: `Translation (${result.targetLang})`,
                      translatedText: result.translatedText,
                    })
                  }
                  disabled={!result}
                >
                  <FileDown className="h-4 w-4" /> PDF
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    result &&
                    exportToWord({
                      title: 'LinguaAI Pro — Translation',
                      sourceLabel: `Source (${result.detectedLang ?? result.sourceLang})`,
                      sourceText: result.sourceText,
                      targetLabel: `Translation (${result.targetLang})`,
                      translatedText: result.translatedText,
                    })
                  }
                  disabled={!result}
                >
                  <FileDown className="h-4 w-4" /> Word
                </Button>
              </div>
            </div>
          </div>
        </Card>

        {learning && (
          <Card className="mt-6 p-6">
            <h2 className="flex items-center gap-2 font-semibold">
              <GraduationCap className="h-4 w-4 text-brand-600" /> Learning Breakdown
            </h2>
            {learning.breakdown.length > 0 && (
              <div className="mt-4 space-y-3">
                {learning.breakdown.map((item, i) => (
                  <div key={i} className="rounded-lg bg-slate-50 dark:bg-slate-800/50 p-4">
                    <p className="font-medium">{item.phrase}</p>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{item.meaning}</p>
                    <p className="mt-1 text-xs text-slate-400">{item.note}</p>
                  </div>
                ))}
              </div>
            )}
            {learning.grammarNotes.length > 0 && (
              <div className="mt-4">
                <p className="text-xs font-medium uppercase text-slate-400">Grammar Notes</p>
                <ul className="mt-2 list-inside list-disc text-sm text-slate-600 dark:text-slate-300">
                  {learning.grammarNotes.map((note, i) => (
                    <li key={i}>{note}</li>
                  ))}
                </ul>
              </div>
            )}
          </Card>
        )}
      </div>

      {showQr && result && (
        <ShareQrModal text={result.translatedText} onClose={() => setShowQr(false)} />
      )}
      {showShortcuts && (
        <ShortcutsHelpModal shortcuts={shortcutList} onClose={() => setShowShortcuts(false)} />
      )}
    </div>
  );
}
