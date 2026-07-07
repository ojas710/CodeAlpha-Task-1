import { useRef, useState } from 'react';
import { UploadCloud, FileText, Download, File as FileIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import { Navbar } from '@/components/layout/Navbar';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { LanguageSelector } from '@/components/translator/LanguageSelector';
import { documentService, DocumentTranslationResult } from '@/services/documentService';
import { exportToPdf, exportToWord } from '@/lib/exportUtils';
import { getErrorMessage } from '@/lib/utils';

const ACCEPTED_TYPES = '.pdf,.docx,.txt';

export default function DocumentTranslate() {
  const [file, setFile] = useState<File | null>(null);
  const [sourceLang, setSourceLang] = useState('auto');
  const [targetLang, setTargetLang] = useState('es');
  const [isTranslating, setIsTranslating] = useState(false);
  const [result, setResult] = useState<DocumentTranslationResult | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (selected: File | null) => {
    if (!selected) return;
    if (selected.size > 10 * 1024 * 1024) {
      toast.error('File must be under 10MB');
      return;
    }
    setFile(selected);
    setResult(null);
  };

  const handleTranslate = async () => {
    if (!file) return;
    setIsTranslating(true);
    try {
      const res = await documentService.translateDocument(file, targetLang, sourceLang);
      setResult(res);
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Document translation failed'));
    } finally {
      setIsTranslating(false);
    }
  };

  const exportContent = () =>
    result
      ? {
          title: `LinguaAI Pro — ${result.filename}`,
          sourceLabel: `Original (${result.detectedLang ?? sourceLang})`,
          sourceText: result.originalText,
          targetLabel: `Translation (${result.targetLang})`,
          translatedText: result.translatedText,
        }
      : null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />

      <div className="mx-auto max-w-5xl px-6 py-10">
        <h1 className="text-2xl font-bold">Document Translation</h1>
        <p className="mt-1 text-slate-500">
          Translate entire PDF, Word, or plain text documents while keeping the original readable.
        </p>

        <Card className="mt-6 p-6">
          <div
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFileSelect(e.dataTransfer.files[0] ?? null);
            }}
            className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 px-6 py-12 text-center hover:border-brand-500"
          >
            <UploadCloud className="h-8 w-8 text-brand-500" />
            <p className="mt-3 text-sm font-medium">
              {file ? file.name : 'Click or drag a file here to upload'}
            </p>
            <p className="mt-1 text-xs text-slate-400">PDF, DOCX, or TXT — up to 10MB</p>
            <input
              ref={inputRef}
              type="file"
              accept={ACCEPTED_TYPES}
              className="hidden"
              onChange={(e) => handleFileSelect(e.target.files?.[0] ?? null)}
            />
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <LanguageSelector value={sourceLang} onChange={setSourceLang} includeAuto />
            <span className="text-slate-400">→</span>
            <LanguageSelector value={targetLang} onChange={setTargetLang} />
            <Button onClick={handleTranslate} disabled={!file} isLoading={isTranslating} className="ml-auto">
              <FileText className="h-4 w-4" /> Translate Document
            </Button>
          </div>
        </Card>

        {result && (
          <Card className="mt-6 p-6">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-semibold">
                <FileIcon className="h-4 w-4" /> {result.filename}
              </h2>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => exportContent() && exportToPdf(exportContent()!)}>
                  <Download className="h-4 w-4" /> PDF
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => exportContent() && exportToWord(exportContent()!)}
                >
                  <Download className="h-4 w-4" /> Word
                </Button>
              </div>
            </div>

            <div className="mt-5 grid gap-6 md:grid-cols-2">
              <div>
                <p className="text-xs font-medium uppercase text-slate-400">
                  Original {result.detectedLang ? `(${result.detectedLang})` : ''}
                </p>
                <div className="mt-2 max-h-96 overflow-y-auto rounded-lg bg-slate-50 dark:bg-slate-800/50 p-4 text-sm whitespace-pre-wrap">
                  {result.originalText}
                </div>
              </div>
              <div>
                <p className="text-xs font-medium uppercase text-slate-400">
                  Translation ({result.targetLang})
                </p>
                <div className="mt-2 max-h-96 overflow-y-auto rounded-lg bg-slate-50 dark:bg-slate-800/50 p-4 text-sm whitespace-pre-wrap">
                  {result.translatedText}
                </div>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
