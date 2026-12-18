import { lazy, Suspense, useEffect, useState } from 'react';
import { ArrowRight, LoaderCircle, MoveUpRight, Search, Sparkles } from 'lucide-react';
import { HERO_COLLAGE_IMAGES } from '@/data/content';
import BaddieStories from './BaddieStories';
import type { BaddieStory } from '@/data/content';

const ThreeDHero = lazy(() => import('./ThreeDHero'));

const COLLAGE_LAYOUT = [
  'left-[1%] top-[13%] h-[35%] w-[18%] -rotate-6',
  'left-[16%] top-[5%] h-[31%] w-[17%] rotate-3',
  'left-[33%] top-[2%] h-[32%] w-[16%] -rotate-3',
  'right-[29%] top-[5%] h-[33%] w-[17%] rotate-6',
  'right-[11%] top-[2%] h-[36%] w-[18%] -rotate-6',
  'right-[-1%] top-[17%] h-[36%] w-[17%] rotate-3',
  'left-[-3%] bottom-[5%] h-[38%] w-[18%] rotate-6',
  'left-[14%] bottom-[-2%] h-[38%] w-[17%] -rotate-3',
  'left-[32%] bottom-[4%] h-[37%] w-[17%] rotate-6',
  'right-[29%] bottom-[-1%] h-[40%] w-[18%] -rotate-6',
  'right-[11%] bottom-[4%] h-[36%] w-[18%] rotate-3',
  'right-[-3%] bottom-[10%] h-[37%] w-[17%] -rotate-6',
];

function HeroScene() {
  const [mounted, setMounted] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 250);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const supported = Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
      if (!supported) setFailed(true);
    } catch {
      setFailed(true);
    }
  }, []);

  if (failed || !mounted) return null;

  return (
    <div className="pointer-events-none absolute inset-0 opacity-20" aria-hidden>
      <Suspense fallback={null}>
        <ThreeDHero />
      </Suspense>
    </div>
  );
}

export default function HeroSection({
  query,
  onQueryChange,
  onSearch,
  liveLoading,
  onExplore,
  onTrends,
  stories,
  onOpenStory,
}: {
  query: string;
  onQueryChange: (query: string) => void;
  onSearch: () => void;
  liveLoading: boolean;
  onExplore: () => void;
  onTrends: () => void;
  stories: BaddieStory[];
  onOpenStory: (story: BaddieStory | null) => void;
}) {
  return (
    <section id="top" className="relative min-h-screen overflow-hidden bg-[#f3e3e7]">
      <div className="absolute inset-0 grid grid-cols-3 gap-1 opacity-90 sm:grid-cols-4 lg:grid-cols-6" aria-hidden>
        {HERO_COLLAGE_IMAGES.map((photo, index) => (
          <div
            key={`${photo.url}-${index}`}
            className={`absolute overflow-hidden rounded-[1.25rem] border-[5px] border-white/75 bg-blush shadow-[0_20px_70px_rgba(73,55,47,0.16)] transition-transform duration-700 hover:z-20 hover:scale-[1.04] ${COLLAGE_LAYOUT[index]}`}
          >
            <img
              src={photo.url}
              alt=""
              className="h-full w-full object-cover saturate-[0.88]"
            />
          </div>
        ))}
      </div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(255,250,247,0.15),rgba(255,248,244,0.86)_72%),linear-gradient(90deg,rgba(255,249,246,0.98)_0%,rgba(255,248,244,0.86)_37%,rgba(255,248,244,0.42)_70%,rgba(255,248,244,0.78)_100%)]" />
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-ivory to-transparent" />
      <HeroScene />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl items-center px-5 pb-20 pt-28 sm:px-8">
        <div className="w-full max-w-3xl animate-fadeUp">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-cocoa/15 bg-white/70 px-4 py-1.5 text-[10px] font-medium uppercase tracking-widest2 text-cocoa/70 shadow-sm backdrop-blur-md sm:text-[11px]">
            <Sparkles size={12} aria-hidden />
            DISCOVER THE FIT · fashion discovery
          </p>
          <h1 className="max-w-3xl font-serif text-5xl font-light leading-[0.98] tracking-[-0.02em] text-cocoa-ink sm:text-7xl lg:text-[6.8rem]">
            Your style.
            <br />
            <em className="font-normal italic text-rose-deep">Your discovery.</em>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-cocoa/75 sm:text-lg">
            Explore fashion, discover aesthetics and find inspiration from everywhere.
          </p>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (query.trim() && !liveLoading) onSearch();
            }}
            className="mt-8 flex max-w-2xl items-center gap-2 rounded-full border border-white/90 bg-white/85 p-2 pl-5 shadow-[0_18px_60px_rgba(73,55,47,0.15)] backdrop-blur-xl focus-within:border-rose-deep"
          >
            <Search size={19} className="shrink-0 text-cocoa/45" aria-hidden />
            <input
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder="Search sarees, baddie looks, coquette…"
              aria-label="Search fashion inspiration"
              className="min-w-0 flex-1 bg-transparent py-3 text-sm text-cocoa outline-none placeholder:text-cocoa/45 sm:text-base"
            />
            <button
              type="submit"
              disabled={!query.trim() || liveLoading}
              className="flex shrink-0 items-center gap-2 rounded-full bg-cocoa px-5 py-3 text-sm font-medium text-ivory transition-all hover:bg-cocoa-deep hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-45 sm:px-6"
            >
              {liveLoading ? <LoaderCircle size={15} className="animate-spin" aria-hidden /> : 'Search'}
            </button>
          </form>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              onClick={onExplore}
              className="group inline-flex items-center gap-2 text-sm font-medium text-cocoa transition-colors hover:text-rose-deep"
            >
              Explore the feed
              <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" aria-hidden />
            </button>
            <span className="h-4 w-px bg-cocoa/20" aria-hidden />
            <button
              onClick={onTrends}
              className="inline-flex items-center gap-1.5 text-sm text-cocoa/65 transition-colors hover:text-cocoa"
            >
              Browse aesthetics <MoveUpRight size={14} aria-hidden />
            </button>
          </div>

          <div className="mt-10 max-w-2xl rounded-3xl border border-white/70 bg-white/70 p-5 shadow-[0_18px_60px_rgba(73,55,47,0.12)] backdrop-blur-xl">
            <BaddieStories stories={stories} onSelect={onOpenStory} />
          </div>
        </div>
      </div>

      <div className="absolute bottom-8 right-8 hidden rounded-full border border-white/80 bg-white/60 px-4 py-2 backdrop-blur-md md:block">
        <p className="font-serif text-sm italic text-cocoa/65">A moodboard for every version of you</p>
      </div>
    </section>
  );
}
