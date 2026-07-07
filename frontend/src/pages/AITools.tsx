import { useState } from 'react';
import {
  SpellCheck,
  Wand2,
  MessageSquareQuote,
  FileText,
  BookOpenText,
  Repeat,
  Mail,
  Lightbulb,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { Navbar } from '@/components/layout/Navbar';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Textarea';
import { Input } from '@/components/ui/Input';
import { aiService, ToneStyle } from '@/services/aiService';
import { getErrorMessage } from '@/lib/utils';
import { cn } from '@/lib/utils';

type ToolId =
  | 'grammar'
  | 'improve'
  | 'tone'
  | 'summarize'
  | 'explain'
  | 'paraphrase'
  | 'vocabulary'
  | 'email';

interface ToolDef {
  id: ToolId;
  label: string;
  icon: typeof SpellCheck;
  description: string;
  inputMode: 'text' | 'word';
  needsTone?: boolean;
}

const TOOLS: ToolDef[] = [
  { id: 'grammar', label: 'Grammar Correction', icon: SpellCheck, description: 'Fix grammar, spelling, and punctuation.', inputMode: 'text' },
  { id: 'improve', label: 'Sentence Improvement', icon: Wand2, description: 'Make your writing clearer and more natural.', inputMode: 'text' },
  { id: 'tone', label: 'Tone Converter', icon: MessageSquareQuote, description: 'Rewrite in a formal, casual, or professional tone.', inputMode: 'text', needsTone: true },
  { id: 'summarize', label: 'Summarize', icon: FileText, description: 'Condense text into 1-3 key sentences.', inputMode: 'text' },
  { id: 'explain', label: 'Explain', icon: BookOpenText, description: 'Understand nuance, idioms, and meaning.', inputMode: 'text' },
  { id: 'paraphrase', label: 'Paraphrase', icon: Repeat, description: 'Get 3 alternate phrasings of your text.', inputMode: 'text' },
  { id: 'vocabulary', label: 'Vocabulary Explainer', icon: Lightbulb, description: 'Look up a word or phrase in depth.', inputMode: 'word' },
  { id: 'email', label: 'Email Rewrite', icon: Mail, description: 'Turn notes into a polished, ready-to-send email.', inputMode: 'text', needsTone: true },
];

export default function AITools() {
  const [activeId, setActiveId] = useState<ToolId>('grammar');
  const [text, setText] = useState('');
  const [word, setWord] = useState('');
  const [tone, setTone] = useState<ToneStyle>('formal');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<Record<string, unknown> | null>(null);

  const active = TOOLS.find((t) => t.id === activeId)!;

  const selectTool = (id: ToolId) => {
    setActiveId(id);
    setResult(null);
  };

  const run = async () => {
    setIsLoading(true);
    setResult(null);
    try {
      switch (activeId) {
        case 'grammar':
          setResult(await aiService.grammar(text));
          break;
        case 'improve':
          setResult(await aiService.improve(text));
          break;
        case 'tone':
          setResult(await aiService.tone(text, tone));
          break;
        case 'summarize':
          setResult(await aiService.summarize(text));
          break;
        case 'explain':
          setResult(await aiService.explain(text));
          break;
        case 'paraphrase':
          setResult(await aiService.paraphrase(text));
          break;
        case 'vocabulary':
          setResult(await aiService.vocabulary(word));
          break;
        case 'email':
          setResult(await aiService.emailRewrite(text, tone));
          break;
      }
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'AI request failed'));
    } finally {
      setIsLoading(false);
    }
  };

  const canRun = active.inputMode === 'word' ? word.trim().length > 0 : text.trim().length > 0;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />

      <div className="mx-auto max-w-6xl px-6 py-10">
        <h1 className="text-2xl font-bold">AI Tools</h1>
        <p className="mt-1 text-slate-500">
          Grammar, tone, summarization, and more — powered by Google Gemini.
        </p>

        <div className="mt-8 grid gap-6 lg:grid-cols-[240px_1fr]">
          <div className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
            {TOOLS.map((tool) => (
              <button
                key={tool.id}
                onClick={() => selectTool(tool.id)}
                className={cn(
                  'flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition',
                  activeId === tool.id
                    ? 'bg-brand-gradient text-white shadow-md'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800',
                )}
              >
                <tool.icon className="h-4 w-4 shrink-0" />
                <span className="whitespace-nowrap lg:whitespace-normal">{tool.label}</span>
              </button>
            ))}
          </div>

          <Card className="p-6">
            <h2 className="font-semibold">{active.label}</h2>
            <p className="mt-1 text-sm text-slate-500">{active.description}</p>

            <div className="mt-5 space-y-4">
              {active.inputMode === 'word' ? (
                <Input
                  label="Word or phrase"
                  placeholder="e.g. ubiquitous"
                  value={word}
                  onChange={(e) => setWord(e.target.value)}
                />
              ) : (
                <Textarea
                  rows={6}
                  placeholder="Paste or type your text..."
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  maxLength={3000}
                />
              )}

              {active.needsTone && (
                <div className="flex gap-2">
                  {(['formal', 'casual', 'professional'] as ToneStyle[]).map((t) => (
                    <button
                      key={t}
                      onClick={() => setTone(t)}
                      className={cn(
                        'rounded-lg px-3 py-1.5 text-sm font-medium capitalize transition',
                        tone === t
                          ? 'bg-brand-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300',
                      )}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              )}

              <Button onClick={run} isLoading={isLoading} disabled={!canRun}>
                Run {active.label}
              </Button>
            </div>

            {result && (
              <div className="mt-6 rounded-xl bg-slate-50 dark:bg-slate-800/50 p-5">
                <ResultView toolId={activeId} result={result} />
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

function ResultView({ toolId, result }: { toolId: ToolId; result: Record<string, unknown> }) {
  switch (toolId) {
    case 'grammar':
      return (
        <div>
          <p className="whitespace-pre-wrap text-sm">{String(result.corrected)}</p>
          <p className="mt-3 text-xs text-slate-400">{String(result.changesSummary)}</p>
        </div>
      );
    case 'improve':
      return (
        <div>
          <p className="whitespace-pre-wrap text-sm">{String(result.improved)}</p>
          <p className="mt-3 text-xs text-slate-400">{String(result.notes)}</p>
        </div>
      );
    case 'tone':
      return <p className="whitespace-pre-wrap text-sm">{String(result.rewritten)}</p>;
    case 'summarize':
      return <p className="whitespace-pre-wrap text-sm">{String(result.summary)}</p>;
    case 'explain':
      return (
        <div>
          <p className="whitespace-pre-wrap text-sm">{String(result.explanation)}</p>
          {Array.isArray(result.keyPhrases) && result.keyPhrases.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {(result.keyPhrases as string[]).map((phrase) => (
                <span key={phrase} className="rounded-full bg-brand-100 dark:bg-brand-700/30 px-3 py-1 text-xs text-brand-700 dark:text-brand-300">
                  {phrase}
                </span>
              ))}
            </div>
          )}
        </div>
      );
    case 'paraphrase':
      return (
        <ul className="space-y-3">
          {(result.paraphrases as string[]).map((p, i) => (
            <li key={i} className="rounded-lg bg-white dark:bg-slate-900 p-3 text-sm shadow-sm">
              {p}
            </li>
          ))}
        </ul>
      );
    case 'vocabulary':
      return (
        <div className="space-y-2 text-sm">
          <p>
            <span className="font-semibold">{String(result.word)}</span>{' '}
            <span className="text-slate-400">({String(result.partOfSpeech)})</span>
          </p>
          <p>{String(result.definition)}</p>
          {Array.isArray(result.examples) && result.examples.length > 0 && (
            <div>
              <p className="mt-2 text-xs font-medium uppercase text-slate-400">Examples</p>
              <ul className="list-inside list-disc">
                {(result.examples as string[]).map((ex) => (
                  <li key={ex}>{ex}</li>
                ))}
              </ul>
            </div>
          )}
          {Array.isArray(result.synonyms) && result.synonyms.length > 0 && (
            <p className="text-xs text-slate-400">Synonyms: {(result.synonyms as string[]).join(', ')}</p>
          )}
        </div>
      );
    case 'email':
      return (
        <div className="text-sm">
          <p className="font-semibold">Subject: {String(result.subject)}</p>
          <p className="mt-2 whitespace-pre-wrap">{String(result.body)}</p>
        </div>
      );
    default:
      return null;
  }
}
