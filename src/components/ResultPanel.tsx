import { useState } from 'react';
import {
  AlertTriangle,
  Camera,
  Check,
  Code2,
  Copy,
  Leaf,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import { CATEGORY_META } from '../constants/ra9003';
import type { WasteClassificationResult } from '../types/waste';
import { CategoryIcon } from './CategoryIcon';

interface ResultPanelProps {
  result: WasteClassificationResult | null;
  isLoading: boolean;
  error: string | null;
  canRetry: boolean;
  onRetry: () => void;
  onReset: () => void;
}

export function ResultPanel({
  result,
  isLoading,
  error,
  canRetry,
  onRetry,
  onReset,
}: ResultPanelProps) {
  const [showRawJson, setShowRawJson] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopyJson = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(result, null, 2));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard write unavailable in restricted context
    }
  };

  if (isLoading) {
    return (
      <div
        aria-live="polite"
        className="flex items-center gap-3 py-3 text-sm text-[#525E56]"
      >
        <RotateCcw
          className="h-4 w-4 shrink-0 animate-spin text-[#0E6B47]"
          aria-hidden="true"
        />
        <span>Checking visible materials and RA 9003 segregation rules...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-[#F3C5C5] bg-[#FEF4F4] p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0 text-[#B91C1C]"
              aria-hidden="true"
            />
            <p className="text-sm text-[#7F1D1D]">{error}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {canRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="min-h-[36px] rounded-lg bg-[#B91C1C] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#991B1B] cursor-pointer whitespace-nowrap"
              >
                Retry
              </button>
            )}
            <button
              type="button"
              onClick={onReset}
              className="min-h-[36px] rounded-lg border border-[#E5B4B4] bg-white px-3 py-1.5 text-xs font-medium text-[#7F1D1D] hover:bg-[#FEF8F8] cursor-pointer whitespace-nowrap"
            >
              Reset
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 text-xs text-[#525E56]">
        <span>
          Type an item or upload a picture below to sort under Philippine RA 9003.
        </span>
        <span className="text-[#6E7B73]">
          Recyclable · Compostable · Non-Recyclable · Hazardous
        </span>
      </div>
    );
  }

  const meta = CATEGORY_META[result.category] ?? CATEGORY_META.none;

  return (
    <div aria-live="polite" className="space-y-3">
      {result.status !== 'classified' ? (
        <div className="rounded-xl border border-[#D5DBD7] bg-[#F6F7F5] p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E5EAE7] text-[#334139]">
                <Camera className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-medium text-[#525E56]">
                  {result.status === 'not_waste'
                    ? 'No waste item detected'
                    : 'Clarification or clearer photo needed'}
                </p>
                <p className="mt-0.5 text-sm font-medium text-[#141A16]">
                  {result.clarification_needed ||
                    'Please describe one specific waste item or upload a clearer photo.'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowRawJson((prev) => !prev)}
              className="min-h-[32px] inline-flex items-center gap-1 rounded-md border border-[#DCE1DC] bg-white px-2.5 py-1 text-[11px] font-medium text-[#525E56] hover:text-[#141A16] cursor-pointer whitespace-nowrap shrink-0"
            >
              <Code2 className="h-3 w-3" aria-hidden="true" />
              <span>{showRawJson ? 'Hide JSON' : 'JSON'}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className={`rounded-xl border p-4 ${meta.surfaceClass} ${meta.borderClass}`}>
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${meta.iconBgClass}`}
              >
                <CategoryIcon category={result.category} className="h-4.5 w-4.5" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                  <span className={`font-semibold ${meta.textClass}`}>
                    {meta.label}
                  </span>
                  <span className="text-[#7D8981]" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[#525E56]">{result.ra9003_classification}</span>
                </div>
                <h2 className="mt-0.5 font-display text-lg font-bold text-[#141A16]">
                  {result.item_name || 'Identified Waste Item'}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setShowRawJson((prev) => !prev)}
                className="min-h-[32px] inline-flex items-center gap-1 rounded-md border border-[#DCE1DC] bg-white px-2.5 py-1 text-[11px] font-medium text-[#525E56] hover:text-[#141A16] cursor-pointer whitespace-nowrap shrink-0"
              >
                <Code2 className="h-3 w-3" aria-hidden="true" />
                <span>{showRawJson ? 'Hide JSON' : 'JSON'}</span>
              </button>
              <button
                type="button"
                onClick={onReset}
                className="min-h-[32px] rounded-md border border-[#DCE1DC] bg-white px-2.5 py-1 text-[11px] font-medium text-[#525E56] hover:text-[#141A16] cursor-pointer whitespace-nowrap shrink-0"
              >
                Clear
              </button>
            </div>
          </div>

          <div className="mt-3 space-y-2 border-t border-black/5 pt-3 text-sm text-[#141A16]">
            <p className="leading-relaxed">{result.bin_guidance}</p>

            {result.visible_materials.length > 0 && (
              <p className="text-xs text-[#525E56]">
                Materials: {result.visible_materials.join(' · ')}
                {result.observation_note ? ` — ${result.observation_note}` : ''}
              </p>
            )}
          </div>

          {result.category === 'hazardous_special' && (
            <div
              role="alert"
              className="mt-3 flex items-start gap-2.5 rounded-lg border border-[#F3C5C5] bg-white/90 p-3 text-xs text-[#7F1D1D]"
            >
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#B91C1C]" aria-hidden="true" />
              <p className="leading-relaxed">
                {result.hazardous_warning ||
                  'Hand this item directly to campus staff. Do not place in regular bins or attempt to disassemble.'}
              </p>
            </div>
          )}

          {result.is_single_use_plastic &&
            result.category === 'non_recyclable' &&
            result.alternative_material && (
              <div className="mt-3 flex items-start gap-2.5 rounded-lg border border-[#BCE3CB] bg-white/90 p-3 text-xs text-[#14532D]">
                <Leaf className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" aria-hidden="true" />
                <p className="leading-relaxed">
                  <span className="font-semibold">Alternative: </span>
                  {result.alternative_material}
                </p>
              </div>
            )}
        </div>
      )}

      {showRawJson && (
        <div className="overflow-hidden rounded-xl border border-[#DCE1DC] bg-[#141A16] text-[#E6ECE7]">
          <div className="flex items-center justify-between border-b border-white/10 px-3.5 py-2">
            <span className="font-mono text-[11px] text-white/70">JSON Output</span>
            <button
              type="button"
              onClick={() => void handleCopyJson()}
              className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium text-white/80 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" aria-hidden="true" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
          <pre className="max-h-52 overflow-auto p-3.5 font-mono text-[11px] leading-relaxed">
            {JSON.stringify(result, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
