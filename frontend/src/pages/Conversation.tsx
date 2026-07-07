import { useState } from 'react';
import { Mic, Square, Volume2, ArrowLeftRight, MessagesSquare } from 'lucide-react';
import toast from 'react-hot-toast';
import { Navbar } from '@/components/layout/Navbar';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { LanguageSelector } from '@/components/translator/LanguageSelector';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { useSpeechSynthesis } from '@/hooks/useSpeechSynthesis';
import { translationService } from '@/services/translationService';
import { SUPPORTED_LANGUAGES } from '@/constants/languages';
import { getErrorMessage } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface ConversationEntry {
  id: string;
  speaker: 'A' | 'B';
  originalText: string;
  translatedText: string;
}

function speechLangTag(code: string): string {
  // Web Speech API wants BCP-47 tags (e.g. 'es-ES'); our codes are mostly ISO-639-1.
  const map: Record<string, string> = {
    en: 'en-US',
    es: 'es-ES',
    fr: 'fr-FR',
    de: 'de-DE',
    it: 'it-IT',
    pt: 'pt-PT',
    ru: 'ru-RU',
    zh: 'zh-CN',
    ja: 'ja-JP',
    ko: 'ko-KR',
    ar: 'ar-SA',
    hi: 'hi-IN',
  };
  return map[code] ?? `${code}-${code.toUpperCase()}`;
}

function langName(code: string): string {
  return SUPPORTED_LANGUAGES.find((l) => l.code === code)?.name ?? code;
}

export default function Conversation() {
  const [langA, setLangA] = useState('en');
  const [langB, setLangB] = useState('es');
  const [entries, setEntries] = useState<ConversationEntry[]>([]);
  const [isProcessing, setIsProcessing] = useState<'A' | 'B' | null>(null);

  const tts = useSpeechSynthesis();

  const handleSpeech = async (speaker: 'A' | 'B', transcript: string) => {
    const fromLang = speaker === 'A' ? langA : langB;
    const toLang = speaker === 'A' ? langB : langA;

    setIsProcessing(speaker);
    try {
      const result = await translationService.translate({
        text: transcript,
        sourceLang: fromLang,
        targetLang: toLang,
      });
      setEntries((prev) => [
        ...prev,
        {
          id: `${Date.now()}`,
          speaker,
          originalText: transcript,
          translatedText: result.translatedText,
        },
      ]);
      tts.speak(result.translatedText, speechLangTag(toLang));
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Translation failed'));
    } finally {
      setIsProcessing(null);
    }
  };

  const sttA = useSpeechRecognition({
    lang: speechLangTag(langA),
    onResult: (t) => handleSpeech('A', t),
  });
  const sttB = useSpeechRecognition({
    lang: speechLangTag(langB),
    onResult: (t) => handleSpeech('B', t),
  });

  const swapLanguages = () => {
    setLangA(langB);
    setLangB(langA);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />

      <div className="mx-auto max-w-4xl px-6 py-10">
        <h1 className="flex items-center gap-2 text-2xl font-bold">
          <MessagesSquare className="h-6 w-6 text-brand-600" /> Live Conversation
        </h1>
        <p className="mt-1 text-slate-500">
          Two people, two languages, one conversation. Tap a mic to speak — it's translated and spoken
          aloud to the other side.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <SpeakerCard
            label="Person A"
            lang={langA}
            onLangChange={setLangA}
            isListening={sttA.isListening}
            isSupported={sttA.isSupported}
            isBusy={isProcessing === 'A'}
            onToggle={() => (sttA.isListening ? sttA.stop() : sttA.start())}
          />
          <SpeakerCard
            label="Person B"
            lang={langB}
            onLangChange={setLangB}
            isListening={sttB.isListening}
            isSupported={sttB.isSupported}
            isBusy={isProcessing === 'B'}
            onToggle={() => (sttB.isListening ? sttB.stop() : sttB.start())}
          />
        </div>

        <div className="mt-4 flex justify-center">
          <Button variant="ghost" size="sm" onClick={swapLanguages}>
            <ArrowLeftRight className="h-4 w-4" /> Swap languages
          </Button>
        </div>

        <Card className="mt-6 p-6">
          <h2 className="font-semibold">Transcript</h2>
          {entries.length === 0 ? (
            <p className="mt-6 text-center text-sm text-slate-400">
              Nothing said yet. Tap a mic above to start the conversation.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {entries.map((entry) => (
                <div
                  key={entry.id}
                  className={cn(
                    'max-w-[85%] rounded-2xl p-4',
                    entry.speaker === 'A'
                      ? 'mr-auto bg-brand-50 dark:bg-brand-900/20'
                      : 'ml-auto bg-slate-100 dark:bg-slate-800',
                  )}
                >
                  <p className="text-xs font-medium text-slate-400">
                    {entry.speaker === 'A' ? 'Person A' : 'Person B'} · {langName(
                      entry.speaker === 'A' ? langA : langB,
                    )}
                  </p>
                  <p className="mt-1 text-sm">{entry.originalText}</p>
                  <p className="mt-2 flex items-center gap-1 text-sm font-medium text-brand-700 dark:text-brand-400">
                    <Volume2 className="h-3.5 w-3.5" /> {entry.translatedText}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

interface SpeakerCardProps {
  label: string;
  lang: string;
  onLangChange: (code: string) => void;
  isListening: boolean;
  isSupported: boolean;
  isBusy: boolean;
  onToggle: () => void;
}

function SpeakerCard({ label, lang, onLangChange, isListening, isSupported, isBusy, onToggle }: SpeakerCardProps) {
  return (
    <Card className="p-6 text-center">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <div className="mt-3 flex justify-center">
        <LanguageSelector value={lang} onChange={onLangChange} />
      </div>

      <button
        onClick={onToggle}
        disabled={!isSupported || isBusy}
        className={cn(
          'mx-auto mt-5 flex h-16 w-16 items-center justify-center rounded-full transition disabled:opacity-40',
          isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-brand-gradient text-white',
        )}
      >
        {isListening ? <Square className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
      </button>

      <p className="mt-3 text-xs text-slate-400">
        {!isSupported
          ? 'Speech recognition not supported in this browser'
          : isBusy
            ? 'Translating...'
            : isListening
              ? 'Listening... tap to stop'
              : 'Tap to speak'}
      </p>
    </Card>
  );
}
