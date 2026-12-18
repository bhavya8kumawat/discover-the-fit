import { useMemo, useState } from 'react';
import { SlidersHorizontal, SearchX, ImageOff, X } from 'lucide-react';
import type { Inspiration, Category } from '@/types';
import InspirationCard from './InspirationCard';
import LiveSearchBar from './LiveSearchBar';
import { CATEGORIES, AESTHETIC_NAMES, SEASONS, OCCASIONS } from '@/data/content';

interface InspirationGalleryProps {
  items: Inspiration[];
  query: string;
  onQueryChange: (q: string) => void;
  activeAesthetic: string | null;
  onAestheticChange: (a: string | null) => void;
  activeCategory: Category | null;
  onCategoryChange: (category: Category | null) => void;
  savedIds: Set<string>;
  onToggleSave: (item: Inspiration) => void;
  liveItems: Inspiration[];
  liveActive: boolean;
  liveLoading: boolean;
  liveError: string | null;
  onLiveSearch: () => void;
}

const SEASON_TAGS: Record<string, string[]> = {
  Spring: ['spring', 'florals'],
  Summer: ['summer', 'golden hour', 'vacation'],
  Autumn: ['autumn', 'fall'],
  Winter: ['winter', 'layers'],
};

const OCCASION_TAGS: Record<string, string[]> = {
  Everyday: ['everyday', 'city', 'denim'],
  Work: ['tailoring', 'workwear', 'classic'],
  Weekend: ['weekend', 'coffee', 'relaxed'],
  Evening: ['party', 'metallic', 'editorial'],
  Vacation: ['vacation', 'summer', 'wanderlust'],
  Photoshoot: ['studio', 'posing idea', 'editorial', 'location idea'],
};

function matchesCategory(item: Inspiration, category: Category): boolean {
  if (item.category === category) return true;
  if (item.aesthetic.toLowerCase() === category.toLowerCase()) return true;
  if (category === 'Coquette' && item.aesthetic === 'Cute Coquette') return true;
  if (category === 'Summer Outfits') return item.tags.some((tag) => ['summer', 'vacation'].includes(tag));
  if (category === 'Winter Styling') return item.tags.some((tag) => ['winter', 'layers'].includes(tag));
  return false;
}

export default function InspirationGallery(props: InspirationGalleryProps) {
  const {
    items, query, onQueryChange, activeAesthetic, onAestheticChange,
    activeCategory, onCategoryChange, savedIds, onToggleSave, liveItems, liveActive, liveLoading, liveError, onLiveSearch,
  } = props;
  const [aesthetic, setAesthetic] = useState<string | null>(activeAesthetic);
  const [season, setSeason] = useState<string | null>(null);
  const [occasion, setOccasion] = useState<string | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);

  // keep local aesthetic filter in sync when a card is clicked elsewhere
  const aestheticFilter = activeAesthetic ?? aesthetic;

  const sourceItems = liveActive ? liveItems : items;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sourceItems.filter((i) => {
      if (activeCategory && !matchesCategory(i, activeCategory)) return false;
      if (aestheticFilter && i.aesthetic !== aestheticFilter && !i.tags.includes(aestheticFilter.toLowerCase())) return false;
      if (season && !SEASON_TAGS[season].some((t) => i.tags.includes(t) || i.title.toLowerCase().includes(t))) return false;
      if (occasion && !OCCASION_TAGS[occasion].some((t) => i.tags.includes(t) || i.title.toLowerCase().includes(t))) return false;
      if (q && !liveActive) {
        const hay = `${i.title} ${i.category} ${i.aesthetic} ${i.tags.join(' ')} ${i.creator}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [sourceItems, query, activeCategory, aestheticFilter, season, occasion, liveActive]);

  const activeFilterCount =
    (activeCategory ? 1 : 0) + (aestheticFilter ? 1 : 0) + (season ? 1 : 0) + (occasion ? 1 : 0);

  const clearAll = () => {
    onCategoryChange(null);
    setAesthetic(null);
    setSeason(null);
    setOccasion(null);
    onAestheticChange(null);
  };

  const selectCls = (value: string | null, current: string | null) =>
    `rounded-full border px-4 py-1.5 text-[13px] transition-colors ${
      current === value
        ? 'border-cocoa bg-cocoa text-ivory'
        : 'border-cocoa/20 bg-white text-cocoa/70 hover:border-cocoa/50'
    }`;

  return (
    <section id="discover" className="relative py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="mb-3 text-[11px] font-medium uppercase tracking-widest2 text-rose-deep">
              {liveActive ? 'Live results · official Pexels API' : 'Curated · Pexels, plus images reviewed in our Python pipeline'}
            </p>
            <h2 className="font-serif text-4xl font-light text-cocoa-ink sm:text-5xl">
              Your inspiration <em className="italic text-rose-deep">feed</em>
            </h2>
          </div>
          <button
            onClick={() => setPanelOpen((o) => !o)}
            aria-expanded={panelOpen}
            className="inline-flex items-center gap-2 rounded-full border border-cocoa/20 bg-white px-5 py-2.5 text-sm text-cocoa transition-colors hover:border-cocoa"
          >
            <SlidersHorizontal size={15} aria-hidden />
            Filters
            {activeFilterCount > 0 && (
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-rose-deep text-[11px] font-semibold text-white">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        <LiveSearchBar
          query={query}
          onQueryChange={onQueryChange}
          onSearch={onLiveSearch}
          loading={liveLoading}
          active={liveActive}
        />

        {liveError && (
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose/30 bg-blush-soft px-4 py-3 text-sm text-cocoa/75">
            <p>{liveError} Showing the curated library instead.</p>
            <button
              onClick={() => onQueryChange('')}
              className="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-cocoa transition-colors hover:bg-blush"
            >
              Clear search
            </button>
          </div>
        )}

        {panelOpen && (
          <div className="mb-10 rounded-2xl border border-cocoa/10 bg-white/70 p-6 backdrop-blur">
            <div className="space-y-4">
              <div>
                <p className="mb-2 text-[11px] font-medium uppercase tracking-widest2 text-cocoa/50">Category</p>
                <div className="flex flex-wrap gap-2">
                  <button className={selectCls(null, activeCategory)} onClick={() => onCategoryChange(null)}>All</button>
                  {CATEGORIES.map((c) => (
                    <button key={c} className={selectCls(c, activeCategory)} onClick={() => onCategoryChange(c)}>{c}</button>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-2 text-[11px] font-medium uppercase tracking-widest2 text-cocoa/50">Aesthetic</p>
                <div className="flex flex-wrap gap-2">
                  <button className={selectCls(null, aestheticFilter)} onClick={() => { setAesthetic(null); onAestheticChange(null); }}>All</button>
                  {AESTHETIC_NAMES.map((a) => (
                    <button key={a} className={selectCls(a, aestheticFilter)} onClick={() => setAesthetic(a)}>{a}</button>
                  ))}
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="mb-2 text-[11px] font-medium uppercase tracking-widest2 text-cocoa/50">Season</p>
                  <div className="flex flex-wrap gap-2">
                    <button className={selectCls(null, season)} onClick={() => setSeason(null)}>All</button>
                    {SEASONS.map((s) => (
                      <button key={s} className={selectCls(s, season)} onClick={() => setSeason(s)}>{s}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="mb-2 text-[11px] font-medium uppercase tracking-widest2 text-cocoa/50">Occasion</p>
                  <div className="flex flex-wrap gap-2">
                    <button className={selectCls(null, occasion)} onClick={() => setOccasion(null)}>All</button>
                    {OCCASIONS.map((o) => (
                      <button key={o} className={selectCls(o, occasion)} onClick={() => setOccasion(o)}>{o}</button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {(activeFilterCount > 0 || query) && (
          <div className="mb-8 flex flex-wrap items-center gap-3">
            <p className="text-sm text-cocoa/60">
              {filtered.length} {filtered.length === 1 ? 'piece' : 'pieces'} of inspiration
            </p>
            {activeFilterCount > 0 && (
              <button
                onClick={clearAll}
                className="inline-flex items-center gap-1.5 rounded-full bg-cocoa/5 px-3 py-1 text-[12px] text-cocoa/70 transition-colors hover:bg-cocoa/10"
              >
                <X size={12} aria-hidden /> Clear filters
              </button>
            )}
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-4 rounded-3xl border border-dashed border-cocoa/20 bg-white/50 py-24 text-center">
            {query ? <SearchX size={36} className="text-cocoa/30" aria-hidden /> : <ImageOff size={36} className="text-cocoa/30" aria-hidden />}
            <div>
              <p className="font-serif text-xl text-cocoa">
                {query ? `Nothing found for “${query}”` : 'No inspiration matches these filters'}
              </p>
              <p className="mt-1 text-sm text-cocoa/60">Try a different word, or clear a filter or two.</p>
            </div>
            <button
              onClick={() => { onQueryChange(''); clearAll(); }}
              className="rounded-full bg-cocoa px-6 py-2.5 text-sm text-ivory transition-colors hover:bg-cocoa-deep"
            >
              Reset search & filters
            </button>
          </div>
        ) : (
          <div className="masonry">
            {filtered.map((item) => (
              <InspirationCard
                key={item.id}
                item={item}
                saved={savedIds.has(item.id)}
                onToggleSave={onToggleSave}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
