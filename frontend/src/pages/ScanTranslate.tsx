import { useEffect, useRef, useState } from 'react';
import { Camera, UploadCloud, ScanText, Video, VideoOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { Navbar } from '@/components/layout/Navbar';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { LanguageSelector } from '@/components/translator/LanguageSelector';
import { ocrService, OcrTranslationResult } from '@/services/ocrService';
import { getErrorMessage } from '@/lib/utils';
import { cn } from '@/lib/utils';

type Mode = 'upload' | 'camera';

export default function ScanTranslate() {
  const [mode, setMode] = useState<Mode>('upload');
  const [targetLang, setTargetLang] = useState('es');
  const [sourceLang, setSourceLang] = useState('auto');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageBlob, setImageBlob] = useState<Blob | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<OcrTranslationResult | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    return () => stopCamera();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFile = (selected: File | null) => {
    if (!selected) return;
    if (selected.size > 8 * 1024 * 1024) {
      toast.error('Image must be under 8MB');
      return;
    }
    setImageBlob(selected);
    setPreviewUrl(URL.createObjectURL(selected));
    setResult(null);
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setIsCameraActive(true);
    } catch {
      toast.error('Could not access camera. Check browser permissions.');
    }
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob((blob) => {
      if (!blob) return;
      setImageBlob(blob);
      setPreviewUrl(URL.createObjectURL(blob));
      setResult(null);
      stopCamera();
    }, 'image/png');
  };

  const handleScan = async () => {
    if (!imageBlob) return;
    setIsProcessing(true);
    try {
      const res = await ocrService.translateImage(imageBlob, targetLang, sourceLang);
      setResult(res);
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Scan translation failed'));
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />

      <div className="mx-auto max-w-4xl px-6 py-10">
        <h1 className="text-2xl font-bold">Scan &amp; Translate</h1>
        <p className="mt-1 text-slate-500">
          Extract and translate text from a photo, screenshot, or your camera.
        </p>

        <div className="mt-6 flex gap-2">
          {(['upload', 'camera'] as Mode[]).map((m) => (
            <button
              key={m}
              onClick={() => {
                setMode(m);
                setResult(null);
                if (m === 'upload') stopCamera();
              }}
              className={cn(
                'flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition',
                mode === m
                  ? 'bg-brand-gradient text-white shadow-md'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300',
              )}
            >
              {m === 'upload' ? <UploadCloud className="h-4 w-4" /> : <Camera className="h-4 w-4" />}
              {m === 'upload' ? 'Upload Image' : 'Use Camera'}
            </button>
          ))}
        </div>

        <Card className="mt-4 p-6">
          {mode === 'upload' && (
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFile(e.dataTransfer.files[0] ?? null);
              }}
              className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 px-6 py-10 text-center hover:border-brand-500"
            >
              {previewUrl ? (
                <img src={previewUrl} alt="Selected" className="max-h-64 rounded-lg" />
              ) : (
                <>
                  <UploadCloud className="h-8 w-8 text-brand-500" />
                  <p className="mt-3 text-sm font-medium">Click or drag an image here</p>
                  <p className="mt-1 text-xs text-slate-400">PNG, JPEG, or WEBP — up to 8MB</p>
                </>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
              />
            </div>
          )}

          {mode === 'camera' && (
            <div className="flex flex-col items-center">
              {previewUrl && !isCameraActive ? (
                <img src={previewUrl} alt="Captured" className="max-h-72 rounded-lg" />
              ) : (
                <video
                  ref={videoRef}
                  className={cn('max-h-72 w-full rounded-lg bg-slate-900', !isCameraActive && 'hidden')}
                  muted
                  playsInline
                />
              )}
              {!isCameraActive && !previewUrl && (
                <div className="flex h-64 w-full items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-sm text-slate-400">
                  Camera preview will appear here
                </div>
              )}
              <canvas ref={canvasRef} className="hidden" />

              <div className="mt-4 flex gap-2">
                {!isCameraActive ? (
                  <Button variant="outline" onClick={startCamera}>
                    <Video className="h-4 w-4" /> Start Camera
                  </Button>
                ) : (
                  <>
                    <Button onClick={capturePhoto}>Capture</Button>
                    <Button variant="ghost" onClick={stopCamera}>
                      <VideoOff className="h-4 w-4" /> Stop
                    </Button>
                  </>
                )}
              </div>
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <LanguageSelector value={sourceLang} onChange={setSourceLang} includeAuto />
            <span className="text-slate-400">→</span>
            <LanguageSelector value={targetLang} onChange={setTargetLang} />
            <Button onClick={handleScan} disabled={!imageBlob} isLoading={isProcessing} className="ml-auto">
              <ScanText className="h-4 w-4" /> Scan &amp; Translate
            </Button>
          </div>
        </Card>

        {result && (
          <Card className="mt-6 p-6">
            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <p className="text-xs font-medium uppercase text-slate-400">
                  Detected Text {result.detectedLang ? `(${result.detectedLang})` : ''}
                </p>
                <div className="mt-2 rounded-lg bg-slate-50 dark:bg-slate-800/50 p-4 text-sm whitespace-pre-wrap">
                  {result.extractedText}
                </div>
              </div>
              <div>
                <p className="text-xs font-medium uppercase text-slate-400">
                  Translation ({result.targetLang})
                </p>
                <div className="mt-2 rounded-lg bg-slate-50 dark:bg-slate-800/50 p-4 text-sm whitespace-pre-wrap">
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
