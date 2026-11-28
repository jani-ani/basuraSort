import { Trash2 } from 'lucide-react';
import { CATEGORY_META } from '../constants/ra9003';
import type { ClassificationHistoryEntry } from '../types/waste';
import { CategoryIcon } from './CategoryIcon';

interface GuideAndHistoryProps {
  history: ClassificationHistoryEntry[];
  onSelectHistory: (entry: ClassificationHistoryEntry) => void;
  onClearHistory: () => void;
}

export function GuideAndHistory({
  history,
  onSelectHistory,
  onClearHistory,
}: GuideAndHistoryProps) {
  return (
    <div className="space-y-12">
      <section id="ra9003-guide" className="scroll-mt-24">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-xl font-bold tracking-tight text-[#141A16]">
            RA 9003 Segregation Streams
          </h2>
          <p className="text-xs text-[#525E56]">
            Check campus signage for building-specific bin colors
          </p>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {(
            [
              'recyclable',
              'compostable',
              'non_recyclable',
              'hazardous_special',
            ] as const
          ).map((catKey) => {
            const meta = CATEGORY_META[catKey];
            return (
              <article
                key={catKey}
                className="rounded-xl border border-[#DCE1DC] bg-white p-4"
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${meta.iconBgClass}`}
                  >
                    <CategoryIcon category={catKey} className="h-4 w-4" />
                  </div>
                  <h3 className="font-display text-sm font-bold text-[#141A16]">
                    {meta.label}
                  </h3>
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-[#525E56]">
                  {meta.shortDesc}
                </p>

                <p className="mt-2.5 border-t border-[#EDF0EC] pt-2.5 text-xs text-[#141A16]">
                  {meta.examples.slice(0, 3).join(' · ')}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      <section
        id="campus-rules"
        className="scroll-mt-24 grid grid-cols-1 gap-4 border-y border-[#E2E6E1] py-6 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div>
          <p className="font-mono text-xs text-[#0E6B47] tabular-nums">01</p>
          <p className="mt-1 text-sm font-semibold text-[#141A16]">
            Visible evidence only
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-[#525E56]">
            Never guesses hidden contents or brands.
          </p>
        </div>
        <div>
          <p className="font-mono text-xs text-[#0E6B47] tabular-nums">02</p>
          <p className="mt-1 text-sm font-semibold text-[#141A16]">
            One item at a time
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-[#525E56]">
            Requests a clearer photo if blurry or crowded.
          </p>
        </div>
        <div>
          <p className="font-mono text-xs text-[#0E6B47] tabular-nums">03</p>
          <p className="mt-1 text-sm font-semibold text-[#141A16]">
            Staff handover for hazards
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-[#525E56]">
            Batteries, sharps, and chemicals go to campus staff.
          </p>
        </div>
        <div>
          <p className="font-mono text-xs text-[#0E6B47] tabular-nums">04</p>
          <p className="mt-1 text-sm font-semibold text-[#141A16]">
            Plastic alternatives
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-[#525E56]">
            Suggests reusable swaps for residual plastics.
          </p>
        </div>
      </section>

      <section id="history" className="scroll-mt-24">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold tracking-tight text-[#141A16]">
            Recent Checks
          </h2>
          {history.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="min-h-[36px] inline-flex items-center gap-1.5 rounded-lg border border-[#DCE1DC] bg-white px-3 py-1.5 text-xs font-medium text-[#525E56] hover:text-[#B91C1C] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear</span>
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <p className="mt-3 text-xs text-[#525E56]">
            Your recent classifications in this browser session will appear here.
          </p>
        ) : (
          <div className="mt-3 divide-y divide-[#EDF0EC] overflow-hidden rounded-xl border border-[#DCE1DC] bg-white">
            {history.map((entry) => {
              const meta =
                CATEGORY_META[entry.result.category] ?? CATEGORY_META.none;
              const formattedTime = new Date(entry.timestamp).toLocaleTimeString(
                [],
                {
                  hour: '2-digit',
                  minute: '2-digit',
                }
              );

              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => onSelectHistory(entry)}
                  className="flex w-full items-center gap-3.5 px-4 py-3 text-left hover:bg-[#F9FAF8] transition-colors cursor-pointer"
                >
                  {entry.thumbnailDataUrl ? (
                    <img
                      src={entry.thumbnailDataUrl}
                      alt={entry.result.item_name || 'Checked waste item'}
                      referrerPolicy="no-referrer"
                      className="h-11 w-11 shrink-0 rounded-lg border border-[#E2E6E1] object-cover bg-[#EEF1ED]"
                    />
                  ) : (
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#E2E6E1] ${meta.iconBgClass}`}
                    >
                      <CategoryIcon category={entry.result.category} className="h-4.5 w-4.5" />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-xs text-[#525E56]">
                      <span className={`font-semibold ${meta.textClass}`}>
                        {entry.result.status === 'classified'
                          ? meta.label
                          : 'Retake Needed'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{formattedTime}</span>
                    </div>
                    <p className="truncate text-sm font-semibold text-[#141A16]">
                      {entry.result.item_name ||
                        (entry.result.status === 'not_waste'
                          ? 'No waste item visible'
                          : 'Unclear input')}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
