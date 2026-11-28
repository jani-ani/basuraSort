import { useCallback, useEffect, useRef, useState } from 'react';
import { CaptureStage } from './components/CaptureStage';
import { GuideAndHistory } from './components/GuideAndHistory';
import { Header } from './components/Header';
import { ResultPanel } from './components/ResultPanel';
import type {
  ClassificationHistoryEntry,
  WasteClassificationResult,
} from './types/waste';
import type { PreparedImage } from './utils/imageUtils';

const HISTORY_STORAGE_KEY = 'basurasort_history_v1';
const MAX_HISTORY_ENTRIES = 12;

export default function App() {
  const [selectedImage, setSelectedImage] = useState<PreparedImage | null>(null);
  const [userNote, setUserNote] = useState('');
  const [result, setResult] = useState<WasteClassificationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<ClassificationHistoryEntry[]>(() => {
    try {
      const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as ClassificationHistoryEntry[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const classifierRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors
    }
  }, [history]);

  const handleClassify = useCallback(
    async (options?: { image?: PreparedImage | null; note?: string }) => {
      const targetImage =
        options && 'image' in options ? options.image : selectedImage;
      const trimmedNote = (options?.note ?? userNote).trim();
      if (!targetImage && !trimmedNote) return;

      setIsLoading(true);
      setError(null);

      try {
        const apiBase = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
        const response = await fetch(`${apiBase}/api/classify`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            imageBase64: targetImage?.base64 ?? '',
            mimeType: targetImage?.mimeType ?? 'image/jpeg',
            userNote: trimmedNote,
          }),
        });

        const contentType = response.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
          throw new Error(
            'Classification backend (/api/classify) is unavailable on static hosting. Deploy server.ts on a Node host or set VITE_API_BASE_URL.'
          );
        }

        const payload = (await response.json()) as WasteClassificationResult & {
          error?: string;
        };

        if (!response.ok) {
          throw new Error(
            payload.error || 'Unable to classify this item right now.'
          );
        }

        setResult(payload);

        const newEntry: ClassificationHistoryEntry = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          timestamp: new Date().toISOString(),
          thumbnailDataUrl: targetImage?.thumbnailDataUrl ?? '',
          result: payload,
        };

        setHistory((prev) => [newEntry, ...prev].slice(0, MAX_HISTORY_ENTRIES));
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Network error while reaching the classifier.'
        );
      } finally {
        setIsLoading(false);
      }
    },
    [selectedImage, userNote]
  );

  const handleHeaderScanClick = () => {
    classifierRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => {
      fileInputRef.current?.click();
    }, 150);
  };

  const handleReset = () => {
    setSelectedImage(null);
    setResult(null);
    setError(null);
    setUserNote('');
  };

  const handleSelectHistory = (entry: ClassificationHistoryEntry) => {
    setResult(entry.result);
    setError(null);
    if (entry.thumbnailDataUrl) {
      setSelectedImage({
        base64: '',
        mimeType: 'image/jpeg',
        previewDataUrl: entry.thumbnailDataUrl,
        thumbnailDataUrl: entry.thumbnailDataUrl,
      });
    } else {
      setSelectedImage(null);
      if (entry.result.item_name) {
        setUserNote(entry.result.item_name);
      }
    }
    classifierRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F6F7F5] text-[#141A16]">
      <Header
        onScanClick={handleHeaderScanClick}
        historyCount={history.length}
      />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="mb-5 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#141A16] sm:text-3xl text-balance">
            Sort your Trash Properly!
          </h1>
          <p className="text-xs text-[#525E56]">
            Cebu, Philippines · Republic Act 9003
          </p>
        </div>

        <section
          id="classifier"
          ref={classifierRef}
          aria-label="Waste classifier workspace"
          className="scroll-mt-20 rounded-2xl border border-[#DCE1DC] bg-white p-4 sm:p-6 space-y-4"
        >
          <ResultPanel
            result={result}
            isLoading={isLoading}
            error={error}
            canRetry={Boolean(selectedImage?.base64) || Boolean(userNote.trim())}
            onRetry={() => void handleClassify()}
            onReset={handleReset}
          />

          <div className="border-t border-[#EDF0EC] pt-4">
            <CaptureStage
              selectedImage={selectedImage}
              userNote={userNote}
              isLoading={isLoading}
              fileInputRef={fileInputRef}
              onUserNoteChange={setUserNote}
              onImageReady={(img) => {
                setSelectedImage(img);
                setResult(null);
                setError(null);
              }}
              onClearImage={() => {
                setSelectedImage(null);
                setResult(null);
                setError(null);
              }}
              onClassify={(options) => void handleClassify(options)}
            />
          </div>
        </section>

        <div className="mt-12">
          <GuideAndHistory
            history={history}
            onSelectHistory={handleSelectHistory}
            onClearHistory={() => setHistory([])}
          />
        </div>
      </main>

      <footer className="border-t border-[#E2E6E1] bg-white">
        <div className="mx-auto flex max-w-5xl flex-col gap-1 px-4 py-5 text-xs text-[#525E56] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>basuraSort · RA 9003 campus assistant for Cebu, Philippines</p>
          <p>Check campus signage for bin colors</p>
        </div>
      </footer>
    </div>
  );
}
