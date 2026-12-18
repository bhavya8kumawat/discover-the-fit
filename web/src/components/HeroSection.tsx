import { lazy, Suspense, useEffect, useState } from 'react';
import { ArrowRight, LoaderCircle, Search, Sparkles } from 'lucide-react';
import {
  CATEGORIES,
  INSPIRATIONS,
  NEWS,
  PIPELINE_INSPIRATIONS,
} from '@/data/content';
import BaddieStories from './BaddieStories';
import type { BaddieStory } from '@/data/content';
import type { Inspiration } from '@/types';

const ThreeDHero = lazy(() => import('./ThreeDHero'));

// Words that rotate in the headline: "Your style. Your ___."
const ROTATING_WORDS = ['discovery.', 'streetwear.', 'moodboard.', 'vintage.', 'aesthetic.', 'Y2K.'];

// Quick searches under the search bar. Clicking one filters the feed.
const QUICK_SEARCHES = ['Streetwear', 'Old Money', 'Y2K', 'Minimal', 'Coquette', 'Vintage', 'Saree'];

// Western outfit pins for the floating Pinterest-style collage (hand-picked Pexels photos).
const PIN_IDS = [
  'pink-baddie-1', 'i1', 'i8', 'i33', 'i22', 'i30',
  'cute-coquette-1', 'i9', 'i35', 'i21', 'i12', 'i39',
];
const PINS = PIN_IDS.map((id) => INSPIRATIONS.find((item) => item.id === id)).filter(
  (item): item is Inspiration => Boolean(item),
);

// Position, size, tilt and parallax depth of each pin. The first six sit on the
// right and are fully interactive; the rest float softly behind the text.
const PIN_LAYOUT = [
  { pos: 'left-[50%] top-[15%] h-[30%] w-[14.5%]', rotate: -5, depth: 26 },
  { pos: 'left-[65.5%] top-[11%] h-[32%] w-[15%]', rotate: 3, depth: 40 },
  { pos: 'left-[82%] top-[16%] h-[30%] w-[15%]', rotate: -3, depth: 22 },
  { pos: 'left-[52%] top-[49%] h-[33%] w-[14%]', rotate: 4, depth: 34 },
  { pos: 'left-[67%] top-[47%] h-[36%] w-[15.5%]', rotate: -2, depth: 46 },
  { pos: 'left-[84%] top-[50%] h-[31%] w-[14%]', rotate: 5, depth: 28 },
  { pos: 'left-[-3%] top-[10%] h-[34%] w-[16%]', rotate: -6, depth: 12 },
  { pos: 'left-[16%] top-[-6%] h-[30%] w-[15%]', rotate: 4, depth: 10 },
  { pos: 'left-[33%] top-[2%] h-[28%] w-[14%]', rotate: -3, depth: 14 },
  { pos: 'left-[-4%] bottom-[4%] h-[36%] w-[16%]', rotate: 5, depth: 10 },
  { pos: 'left-[17%] bottom-[-8%] h-[34%] w-[15%]', rotate: -4, depth: 16 },
  { pos: 'left-[35%] bottom-[2%] h-[30%] w-[13%]', rotate: 6, depth: 12 },
];

const STATS = [
  { value: INSPIRATIONS.length + PIPELINE_INSPIRATIONS.length, label: 'looks to explore' },
  { value: CATEGORIES.length, label: 'styles & categories' },
  { value: NEWS.length, label: 'fashion headlines' },
];

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(media.matches);
    const onChange = () => setReduced(media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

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
    <div className="pointer-events-none absolute inset-0 opacity-25" aria-hidden>
      <Suspense fallback={null}>
        <ThreeDHero />
      </Suspense>
    </div>
  );
}

function RotatingWord({ paused }: { paused: boolean }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % ROTATING_WORDS.length), 2400);
    return () => clearInterval(timer);
  }, [paused]);

  return (
    <span className="relative inline-block" aria-live="polite">
      <em key={ROTATING_WORDS[index]} className="inline-block animate-wordIn font-normal italic text-rose-deep">
        {ROTATING_WORDS[index]}
      </em>
    </span>
  );
}

// One floating photo pin. It bobs gently, drifts with the pointer (parallax)
// and on hover straightens, lifts forward and shows its title and aesthetic.
function Pin({
  item,
  layout,
  index,
  pointer,
  interactive,
  reducedMotion,
  onPick,
}: {
  item: Inspiration;
  layout: (typeof PIN_LAYOUT)[number];
  index: number;
  pointer: { x: number; y: number };
  interactive: boolean;
  reducedMotion: boolean;
  onPick: (item: Inspiration) => void;
}) {
  const dx = reducedMotion ? 0 : pointer.x * layout.depth;
  const dy = reducedMotion ? 0 : pointer.y * layout.depth;

  return (
    <div
      className={`absolute ${layout.pos} hidden lg:block ${interactive ? 'z-20 hover:z-[35]' : 'z-0'}`}
      style={{ transform: `translate3d(${dx}px, ${dy}px, 0)`, transition: 'transform 0.6s cubic-bezier(.2,.8,.2,1)' }}
    >
      <div
        className="h-full w-full animate-float"
        style={{ animationDelay: `${-index * 1.3}s`, animationDuration: `${7 + (index % 4)}s` }}
      >
        <button
          type="button"
          tabIndex={interactive ? 0 : -1}
          aria-hidden={!interactive}
          onClick={() => interactive && onPick(item)}
          aria-label={interactive ? `Explore ${item.aesthetic} looks: ${item.title}` : undefined}
          className={`group relative block h-full w-full overflow-hidden rounded-[1.4rem] border-[5px] border-white/85 bg-blush shadow-[0_22px_60px_rgba(73,55,47,0.18)] transition-all duration-500 ease-[cubic-bezier(.2,.8,.2,1)] ${
            interactive
              ? 'cursor-pointer hover:!rotate-0 hover:scale-[1.08] hover:shadow-[0_35px_90px_rgba(73,55,47,0.35)] focus-visible:!rotate-0 focus-visible:scale-[1.08] focus-visible:outline-none'
              : 'pointer-events-none'
          }`}
          style={{ transform: `rotate(${layout.rotate}deg)` }}
        >
          <img
            src={item.image}
            alt={interactive ? item.alt : ''}
            className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-110 ${interactive ? '' : 'opacity-80 saturate-[0.75]'}`}
          />
          {interactive && (
            <>
              <span className="absolute inset-0 bg-gradient-to-t from-cocoa-ink/75 via-cocoa-ink/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100" />
              <span className="absolute right-2.5 top-2.5 translate-y-[-6px] rounded-full bg-rose-deep px-3 py-1.5 text-[11px] font-semibold text-white opacity-0 shadow-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                Explore
              </span>
              <span className="absolute inset-x-3 bottom-3 translate-y-2 text-left text-white opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                <span className="block text-[9px] uppercase tracking-widest2 text-white/75">{item.aesthetic}</span>
                <span className="block font-serif text-[15px] leading-tight">{item.title}</span>
              </span>
            </>
          )}
        </button>
      </div>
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
  const reducedMotion = usePrefersReducedMotion();
  const [spot, setSpot] = useState({ x: 70, y: 40 });
  const [pointer, setPointer] = useState({ x: 0, y: 0 });

  const pickPin = (item: Inspiration) => {
    onQueryChange(item.aesthetic);
    onExplore();
  };

  return (
    <section
      id="top"
      className="relative min-h-screen overflow-hidden bg-[#f6e9ea]"
      onPointerMove={(e) => {
        if (reducedMotion) return;
        const box = e.currentTarget.getBoundingClientRect();
        const x = (e.clientX - box.left) / box.width;
        const y = (e.clientY - box.top) / box.height;
        setSpot({ x: x * 100, y: y * 100 });
        setPointer({ x: x - 0.5, y: y - 0.5 });
      }}
      onPointerLeave={() => setPointer({ x: 0, y: 0 })}
    >
      {/* Soft moving colour blobs + a spotlight that follows the pointer */}
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute -left-32 -top-32 h-[34rem] w-[34rem] animate-blob rounded-full bg-blush-deep/60 blur-3xl" />
        <div className="absolute right-[-10rem] top-[10%] h-[30rem] w-[30rem] animate-blob rounded-full bg-champagne-light/80 blur-3xl [animation-delay:-6s]" />
        <div className="absolute bottom-[-12rem] left-[30%] h-[32rem] w-[32rem] animate-blob rounded-full bg-rose-light/60 blur-3xl [animation-delay:-12s]" />
      </div>
      <HeroScene />

      {/* Floating Pinterest-style collage of Western outfits */}
      {PINS.map((item, i) => (
        <Pin
          key={item.id}
          item={item}
          layout={PIN_LAYOUT[i]}
          index={i}
          pointer={pointer}
          interactive={i < 6}
          reducedMotion={reducedMotion}
          onPick={pickPin}
        />
      ))}

      {/* Wash that keeps the text readable: covers the left on desktop, everything on phones */}
      <div
        className="pointer-events-none absolute inset-0 z-[25] bg-[#fbf3f1]/85 lg:z-[15] lg:bg-transparent lg:bg-[linear-gradient(90deg,rgba(251,243,241,0.97)_0%,rgba(251,243,241,0.9)_34%,rgba(251,243,241,0.35)_47%,rgba(251,243,241,0)_56%)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 z-[26] transition-[background] duration-300"
        style={{ background: `radial-gradient(600px circle at ${spot.x}% ${spot.y}%, rgba(255,255,255,0.35), transparent 60%)` }}
        aria-hidden
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[26] h-28 bg-gradient-to-t from-ivory to-transparent" aria-hidden />

      <div className="pointer-events-none relative z-30 mx-auto flex min-h-screen max-w-7xl items-center px-5 pb-20 pt-28 sm:px-8">
        <div className="pointer-events-auto w-full min-w-0 max-w-2xl animate-fadeUp lg:max-w-[46%]">
          <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-cocoa/15 bg-white/70 px-4 py-1.5 text-[10px] font-medium uppercase tracking-widest2 text-cocoa/70 shadow-sm backdrop-blur-md sm:text-[11px]">
            <Sparkles size={12} className="animate-pulse text-rose-deep" aria-hidden />
            DISCOVER THE FIT · fashion discovery
          </p>
          <h1 className="font-serif text-5xl font-light leading-[0.98] tracking-[-0.02em] text-cocoa-ink sm:text-7xl lg:text-[5.6rem]">
            Your style.
            <br />
            Your <RotatingWord paused={reducedMotion} />
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-cocoa/75 sm:text-lg">
            Explore fashion, discover aesthetics and build moodboards from photos reviewed one by one.
          </p>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (query.trim() && !liveLoading) onSearch();
            }}
            className="group/search mt-8 flex max-w-xl items-center gap-2 rounded-full border border-white/90 bg-white/85 p-2 pl-5 shadow-[0_18px_60px_rgba(73,55,47,0.15)] backdrop-blur-xl transition-shadow focus-within:border-rose-deep focus-within:shadow-[0_18px_60px_rgba(198,143,161,0.35)]"
          >
            <Search size={19} className="shrink-0 text-cocoa/45 transition-colors group-focus-within/search:text-rose-deep" aria-hidden />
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

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-[12px] text-cocoa/55">Try:</span>
            {QUICK_SEARCHES.map((term) => (
              <button
                key={term}
                onClick={() => {
                  onQueryChange(term);
                  onExplore();
                }}
                className="rounded-full border border-cocoa/10 bg-white/60 px-3 py-1 text-[12px] text-cocoa/75 backdrop-blur transition-all hover:-translate-y-0.5 hover:border-rose-deep hover:bg-white hover:text-rose-deep"
              >
                {term}
              </button>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-5">
            <button
              onClick={onExplore}
              className="group inline-flex items-center gap-2 rounded-full bg-rose-deep px-6 py-3 text-sm font-medium text-white shadow-[0_12px_30px_rgba(198,143,161,0.45)] transition-all hover:-translate-y-0.5 hover:bg-cocoa"
            >
              Explore the feed
              <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" aria-hidden />
            </button>
            <button
              onClick={onTrends}
              className="text-sm text-cocoa/70 underline decoration-rose/60 underline-offset-4 transition-colors hover:text-cocoa"
            >
              Browse aesthetics
            </button>
          </div>

          <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-cocoa/10 pt-6">
            {STATS.map((s) => (
              <div key={s.label}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="font-serif text-3xl text-cocoa-ink sm:text-4xl">{s.value}</dd>
                <dd className="text-[11px] uppercase tracking-wider text-cocoa/55">{s.label}</dd>
              </div>
            ))}
          </dl>

          {/* On phones the floating collage becomes a small Pinterest-style grid */}
          <div className="mt-8 columns-3 gap-2 lg:hidden">
            {PINS.slice(0, 6).map((item, i) => (
              <button
                key={item.id}
                type="button"
                onClick={() => pickPin(item)}
                aria-label={`Explore ${item.aesthetic} looks: ${item.title}`}
                className="group relative mb-2 block w-full overflow-hidden rounded-2xl border-[3px] border-white shadow-md"
              >
                <img
                  src={item.image}
                  alt={item.alt}
                  loading="lazy"
                  className={`w-full object-cover transition-transform duration-500 group-active:scale-105 ${i % 3 === 1 ? 'aspect-[3/5]' : 'aspect-[3/4]'}`}
                />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-cocoa-ink/70 to-transparent px-2 pb-1.5 pt-6 text-left text-[9px] uppercase tracking-wider text-white">
                  {item.aesthetic}
                </span>
              </button>
            ))}
          </div>

          <div className="mt-8 max-w-xl rounded-3xl border border-white/70 bg-white/60 p-4 shadow-[0_18px_60px_rgba(73,55,47,0.10)] backdrop-blur-xl">
            <BaddieStories stories={stories} onSelect={onOpenStory} />
          </div>
        </div>

      </div>
    </section>
  );
}
