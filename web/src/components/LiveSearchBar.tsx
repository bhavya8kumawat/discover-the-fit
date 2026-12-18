import { LoaderCircle, Radio, Search, Sparkles } from 'lucide-react';

interface LiveSearchBarProps {
  query: string;
  onQueryChange: (query: string) => void;
  onSearch: () => void;
  loading: boolean;
  active: boolean;
}

export default function LiveSearchBar({
  query,
  onQueryChange,
  onSearch,
  loading,
  active,
}: LiveSearchBarProps) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (query.trim() && !loading) onSearch();
      }}
      className="mb-8 rounded-2xl border border-cocoa/10 bg-white/70 p-3 shadow-sm backdrop-blur sm:flex sm:items-center sm:gap-3 sm:rounded-full sm:pl-5"
    >
      <div className="flex flex-1 items-center gap-2">
        <Search size={16} className="shrink-0 text-cocoa/45" aria-hidden />
        <input
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Try “pink baddie”, “cute bows”, or “fashion week”"
          aria-label="Search live fashion inspiration"
          className="min-w-0 flex-1 bg-transparent py-2 text-sm text-cocoa outline-none placeholder:text-cocoa/40"
        />
      </div>
      <button
        type="submit"
        disabled={!query.trim() || loading}
        className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-cocoa px-5 py-2.5 text-xs font-medium text-ivory transition-colors hover:bg-cocoa-deep disabled:cursor-not-allowed disabled:opacity-45 sm:mt-0 sm:w-auto"
      >
        {loading ? <LoaderCircle size={14} className="animate-spin" aria-hidden /> : <Radio size={14} aria-hidden />}
        {loading ? 'Finding looks…' : 'Search live'}
      </button>
      <div className="mt-2 flex items-center gap-1.5 px-1 text-[10px] uppercase tracking-widest2 text-cocoa/45 sm:mt-0 sm:pr-3">
        {active ? <Sparkles size={11} className="text-rose-deep" aria-hidden /> : <span className="h-1.5 w-1.5 rounded-full bg-champagne" />}
        {active ? 'Live Pexels results' : 'Curated demo mode'}
      </div>
    </form>
  );
}
