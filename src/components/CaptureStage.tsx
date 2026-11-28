import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  RefreshCw,
  RotateCcw,
  ScanSearch,
  Upload,
  X,
} from 'lucide-react';
import { SAMPLE_WASTE_ITEMS } from '../constants/ra9003';
import {
  captureVideoFrame,
  prepareImageBlob,
  type PreparedImage,
} from '../utils/imageUtils';

interface CaptureStageProps {
  selectedImage: PreparedImage | null;
  userNote: string;
  isLoading: boolean;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onUserNoteChange: (note: string) => void;
  onImageReady: (image: PreparedImage) => void;
  onClearImage: () => void;
  onClassify: (options?: { image?: PreparedImage | null; note?: string }) => void;
}

export function CaptureStage({
  selectedImage,
  userNote,
  isLoading,
  fileInputRef,
  onUserNoteChange,
  onImageReady,
  onClearImage,
  onClassify,
}: CaptureStageProps) {
  const [cameraOpen, setCameraOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [localError, setLocalError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  const startCamera = useCallback(
    async (preferredFacing: 'environment' | 'user') => {
      setCameraError(null);
      setLocalError(null);
      stopCamera();

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError(
          'Camera access is unavailable in this browser. Upload a picture instead.'
        );
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: preferredFacing },
            width: { ideal: 1280 },
            height: { ideal: 960 },
          },
          audio: false,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setCameraActive(true);
      } catch {
        setCameraError(
          'Could not open camera. Check permissions or upload a picture.'
        );
      }
    },
    [stopCamera]
  );

  useEffect(() => {
    if (cameraOpen && !selectedImage) {
      void startCamera(facingMode);
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [cameraOpen, selectedImage, facingMode, startCamera, stopCamera]);

  const handleFileBlob = useCallback(
    async (file: File | Blob) => {
      setLocalError(null);
      if (!file.type.startsWith('image/')) {
        setLocalError('Please choose an image file (JPEG, PNG, or WebP).');
        return;
      }
      try {
        const prepared = await prepareImageBlob(file);
        setCameraOpen(false);
        onImageReady(prepared);
      } catch (err) {
        setLocalError(err instanceof Error ? err.message : 'Unable to process image.');
      }
    },
    [onImageReady]
  );

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/')) {
          const blob = item.getAsFile();
          if (blob) {
            void handleFileBlob(blob);
            break;
          }
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [handleFileBlob]);

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void handleFileBlob(file);
    }
  };

  const handleCaptureFrame = () => {
    if (!videoRef.current) return;
    setLocalError(null);
    try {
      const prepared = captureVideoFrame(videoRef.current);
      stopCamera();
      setCameraOpen(false);
      onImageReady(prepared);
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Could not capture frame.');
    }
  };

  const canSubmit = (userNote.trim().length > 0 || Boolean(selectedImage)) && !isLoading;

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={`space-y-3 rounded-xl transition-colors ${
        isDragging ? 'bg-[#F2FAF5] p-2 -m-2' : ''
      }`}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
        className="sr-only"
        aria-label="Choose waste item image"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            void handleFileBlob(file);
          }
          e.target.value = '';
        }}
      />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (canSubmit) {
            onClassify();
          }
        }}
        className="flex flex-col gap-2 sm:flex-row sm:items-center"
      >
        <label htmlFor="waste-note" className="sr-only">
          Describe waste item
        </label>
        <input
          id="waste-note"
          type="text"
          maxLength={240}
          value={userNote}
          onChange={(e) => onUserNoteChange(e.target.value)}
          placeholder="Type a waste item (e.g., plastic bottle, banana peel, AA battery)..."
          className="min-h-[44px] flex-1 rounded-lg border border-[#C8D0C9] bg-[#F9FAF8] px-3.5 py-2.5 text-sm text-[#141A16] placeholder:text-[#7D8981] focus:border-[#0E6B47] focus:bg-white focus:outline-none"
        />

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="submit"
            disabled={!canSubmit}
            className="min-h-[44px] flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0E6B47] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B5538] disabled:bg-[#9FB7AC] disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {isLoading ? (
              <>
                <RotateCcw className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                <span>Sorting...</span>
              </>
            ) : (
              <>
                <ScanSearch className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Classify</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading}
            className="min-h-[44px] flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#C8D0C9] bg-white px-3.5 py-2 text-xs font-medium text-[#141A16] hover:border-[#0E6B47] hover:bg-[#F6F7F5] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Upload className="h-4 w-4 text-[#0E6B47]" aria-hidden="true" />
            <span>Upload Picture</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (selectedImage) {
                onClearImage();
              }
              setCameraOpen((prev) => !prev);
            }}
            disabled={isLoading}
            aria-pressed={cameraOpen}
            title="Use camera"
            className={`min-h-[44px] inline-flex items-center justify-center rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              cameraOpen
                ? 'border-[#0E6B47] bg-[#F2FAF5] text-[#0E6B47]'
                : 'border-[#C8D0C9] bg-white text-[#525E56] hover:text-[#141A16] hover:bg-[#F6F7F5]'
            }`}
          >
            <Camera className="h-4 w-4" aria-hidden="true" />
            <span className="sr-only">Toggle camera</span>
          </button>
        </div>
      </form>

      {selectedImage && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-[#E2E6E1] bg-[#F9FAF8] p-2.5">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={selectedImage.previewDataUrl}
              alt="Attached waste item"
              referrerPolicy="no-referrer"
              className="h-12 w-16 shrink-0 rounded-md border border-[#DCE1DC] object-cover bg-[#EEF1ED]"
            />
            <span className="truncate text-xs text-[#525E56]">
              Photo attached — drag or paste anytime to replace
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              onClearImage();
              setLocalError(null);
            }}
            disabled={isLoading}
            className="min-h-[36px] inline-flex items-center gap-1 rounded-md border border-[#DCE1DC] bg-white px-2.5 py-1 text-xs font-medium text-[#141A16] hover:bg-[#F6F7F5] disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Remove</span>
          </button>
        </div>
      )}

      {!selectedImage && cameraOpen && (
        <div className="overflow-hidden rounded-xl border border-[#DCE1DC] bg-[#141A16]">
          <div className="relative aspect-[16/9] max-h-64 w-full flex items-center justify-center">
            <video
              ref={videoRef}
              playsInline
              muted
              className={`h-full w-full object-cover ${cameraActive ? 'block' : 'hidden'}`}
            />
            {!cameraActive && (
              <p className="px-4 text-center text-xs font-medium text-white/85">
                {cameraError ?? 'Starting camera...'}
              </p>
            )}
          </div>
          <div className="flex items-center justify-between gap-2 bg-white px-3 py-2.5 border-t border-[#DCE1DC]">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'))
                }
                disabled={!cameraActive}
                className="min-h-[36px] inline-flex items-center gap-1 rounded-md border border-[#DCE1DC] px-2.5 py-1 text-xs font-medium text-[#141A16] hover:bg-[#F6F7F5] disabled:opacity-40 cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Flip</span>
              </button>
              <button
                type="button"
                onClick={() => setCameraOpen(false)}
                className="min-h-[36px] rounded-md border border-[#DCE1DC] px-2.5 py-1 text-xs font-medium text-[#525E56] hover:bg-[#F6F7F5] cursor-pointer"
              >
                Close
              </button>
            </div>
            <button
              type="button"
              onClick={handleCaptureFrame}
              disabled={!cameraActive}
              className="min-h-[36px] inline-flex items-center gap-1.5 rounded-md bg-[#0E6B47] px-3 py-1 text-xs font-medium text-white hover:bg-[#0B5538] disabled:opacity-40 cursor-pointer"
            >
              <Camera className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Capture</span>
            </button>
          </div>
        </div>
      )}

      {localError && (
        <p role="alert" className="text-xs font-medium text-[#B91C1C]">
          {localError}
        </p>
      )}

      <p className="pt-1 text-xs font-light text-[#849088]">
        Samples: {SAMPLE_WASTE_ITEMS.map((sample) => sample.label).join(' · ')}
      </p>
    </div>
  );
}
