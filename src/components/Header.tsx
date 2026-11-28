interface HeaderProps {
  onScanClick: () => void;
  historyCount: number;
}

export function Header({ onScanClick, historyCount }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E2E6E1] bg-[#F6F7F5]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          className="font-display text-lg font-bold tracking-tight text-[#141A16] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0E6B47]"
        >
          basuraSort
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#525E56]"
        >
          <a
            href="#classifier"
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#141A16] hover:underline underline-offset-4 decoration-[#0E6B47]/60 transition-colors"
          >
            Classifier
          </a>
          <a
            href="#ra9003-guide"
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#141A16] hover:underline underline-offset-4 decoration-[#0E6B47]/60 transition-colors"
          >
            RA 9003 Guide
          </a>
          <a
            href="#campus-rules"
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#141A16] hover:underline underline-offset-4 decoration-[#0E6B47]/60 transition-colors"
          >
            Campus Rules
          </a>
          <a
            href="#history"
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#141A16] hover:underline underline-offset-4 decoration-[#0E6B47]/60 transition-colors tabular-nums"
          >
            History ({historyCount})
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onScanClick}
            className="min-h-[40px] px-4 py-2 rounded-lg bg-[#0E6B47] text-white text-sm font-medium hover:bg-[#0B5538] active:scale-[0.99] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E6B47]"
          >
            Scan Item
          </button>
        </div>
      </div>
    </header>
  );
}
