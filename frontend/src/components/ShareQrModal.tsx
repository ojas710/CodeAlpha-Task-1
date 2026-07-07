import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { X } from 'lucide-react';
import { Card } from '@/components/ui/Card';

interface ShareQrModalProps {
  text: string;
  onClose: () => void;
}

export function ShareQrModal({ text, onClose }: ShareQrModalProps) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    QRCode.toDataURL(text, { width: 320, margin: 2, color: { dark: '#0f172a', light: '#ffffff' } })
      .then(setDataUrl)
      .catch(() => setError('Text is too long to encode as a QR code.'));
  }, [text]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-6">
      <Card className="w-full max-w-sm p-6 text-center">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">Scan to share</h3>
          <button onClick={onClose} className="rounded-lg p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-1 text-sm text-slate-500">
          Scan with another phone's camera to open this translation.
        </p>

        <div className="mt-5 flex justify-center">
          {error && <p className="text-sm text-red-500">{error}</p>}
          {!error && dataUrl && <img src={dataUrl} alt="QR code" className="rounded-xl" />}
          {!error && !dataUrl && (
            <div className="h-[320px] w-[320px] animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
          )}
        </div>
      </Card>
    </div>
  );
}
