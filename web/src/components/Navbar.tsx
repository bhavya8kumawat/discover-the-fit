import { useEffect, useRef, useState } from 'react';
import { Search, Bookmark, Menu, X } from 'lucide-react';

interface NavbarProps {
  query: string;
  onQueryChange: (q: string) => void;
  savedCount: number;
  onOpenSaved: () => void;
}

const LINKS = [
  { label: 'Discover', href: '#discover' },
  { label: 'Outfits', href: '#discover' },
  { label: 'Poses', href: '#discover' },
  { label: 'Aesthetics', href: '#aesthetics' },
  { label: 'Trends', href: '#trending' },
  { label: 'News', href: '#news' },
];

export default function Navbar({ query, onQueryChange, savedCount, onOpenSaved }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT') {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        scrolled || mobileOpen
          ? 'bg-ivory/90 backdrop-blur-md border-b border-cocoa/10 shadow-[0_1px_24px_rgba(73,55,47,0.06)]'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-5 sm:px-8">
        <a href="#top" className="whitespace-nowrap font-serif text-lg font-medium tracking-[0.18em] text-cocoa sm:text-xl">
          DISCOVER THE FIT
        </a>

        <ul className="ml-6 hidden items-center gap-6 lg:flex">
          {LINKS.map((l) => (
            <li key={l.label}>
              <a
                href={l.href}
                className="text-[13px] font-medium uppercase tracking-widest2 text-cocoa/70 transition-colors hover:text-cocoa"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <label className="group hidden items-center gap-2 rounded-full border border-cocoa/15 bg-white/70 px-4 py-2 transition-colors focus-within:border-rose-deep md:flex">
            <Search size={15} className="shrink-0 text-cocoa/50" aria-hidden />
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Search inspiration…  (press /)"
              aria-label="Search inspiration"
              className="w-36 bg-transparent text-sm text-cocoa placeholder:text-cocoa/40 focus:outline-none lg:w-48"
            />
          </label>

          <button
            onClick={onOpenSaved}
            aria-label={`Open saved inspiration (${savedCount} saved)`}
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-cocoa/15 bg-white/70 text-cocoa transition-colors hover:border-rose-deep hover:text-rose-deep"
          >
            <Bookmark size={16} />
            {savedCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-deep px-1 text-[10px] font-semibold text-white">
                {savedCount}
              </span>
            )}
          </button>

          <button
            className="flex h-10 w-10 items-center justify-center rounded-full border border-cocoa/15 bg-white/70 text-cocoa lg:hidden"
            onClick={() => setMobileOpen((o) => !o)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div className="border-t border-cocoa/10 bg-ivory/95 px-5 pb-6 pt-2 backdrop-blur-md lg:hidden">
          <label className="mb-4 flex items-center gap-2 rounded-full border border-cocoa/15 bg-white px-4 py-2.5 md:hidden">
            <Search size={15} className="text-cocoa/50" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Search inspiration…"
              aria-label="Search inspiration"
              className="w-full bg-transparent text-sm text-cocoa placeholder:text-cocoa/40 focus:outline-none"
            />
          </label>
          <ul className="space-y-1">
            {LINKS.map((l) => (
              <li key={l.label}>
                <a
                  href={l.href}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-lg px-3 py-2.5 font-serif text-xl text-cocoa transition-colors hover:bg-blush-soft"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
