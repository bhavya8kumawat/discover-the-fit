import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, LoaderCircle, Search, Sparkles } from 'lucide-react';
import {
  CATEGORIES,
  HERO_COLLAGE_IMAGES,
  INSPIRATIONS,
  NEWS,
  PIPELINE_INSPIRATIONS,
} from '@/data/content';
import BaddieStories from './BaddieStories';
import type { BaddieStory } from '@/data/content';

const ThreeDHero = lazy(() => import('./ThreeDHero'));

// Words that rotate in the headline: "Your style. Your ___."
const ROTATING_WORDS = ['discovery.', 'saree.', 'streetwear.', 'moodboard.', 'vintage.', 'Y2K.'];

// Quick searches under the search bar. Clicking one filters the feed.
const QUICK_SEARCHES = ['Saree', 'Streetwear', 'Minimal', 'Vintage', 'Y2K', 'Summer'];

// The style deck uses the hand-picked Pexels photos; each card gets a short label.
const DECK_LABELS = [
  'Heritage glow',
  'Bridal lehenga',
  'City-light saree',
  'Street saree',
  'Easy kurti',
  'Wedding pink',
  'Indo-western',
  'Noir drape',
];
const DECK = HERO_COLLAGE_IMAGES.slice(0, DECK_LABELS.length).map((photo, i) => ({
  ...photo,
  label: DECK_LABELS[i],
}));

// A strip of images from the Python review pipeline scrolls along the bottom.
const STRIP = PIPELINE_INSPIRATIONS.slice(0, 16);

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

// A fanned stack of photo cards. It auto-advances, tilts towards the pointer,
// and can be controlled with the arrows, the dots, a click on the front card or the keyboard.
function StyleDeck({ reducedMotion }: { reducedMotion: boolean }) {
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const ref = useRef<HTMLDivElement>(null);

  const go = useCallback((step: number) => {
    setActive((i) => (i + step + DECK.length) % DECK.length);
  }, []);

  useEffect(() => {
    if (hovered || reducedMotion) return;
    const timer = setInterval(() => go(1), 3200);
    return () => clearInterval(timer);
  }, [hovered, reducedMotion, go]);

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (reducedMotion || !ref.current) return;
    const box = ref.current.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    setTilt({ x: y * -10, y: x * 12 });
  };

  const current = DECK[active];

  return (
    <div
      ref={ref}
      className="relative mx-auto w-full max-w-[420px] select-none"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => {
        setHovered(false);
        setTilt({ x: 0, y: 0 });
      }}
      onPointerMove={onPointerMove}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(1);
        if (e.key === 'ArrowLeft') go(-1);
      }}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label="Style deck"
    >
      <div
        className="relative aspect-[4/5] w-full transition-transform duration-300 ease-out [perspective:1200px]"
        style={{ transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}
      >
        {DECK.map((photo, i) => {
          // Position relative to the active card: 0 = front, 1 = behind it, etc.
          const offset = (i - active + DECK.length) % DECK.length;
          const visible = offset < 4;
          const fanned = hovered && !reducedMotion;
          const rotate = offset === 0 ? 0 : (offset % 2 ? 1 : -1) * (fanned ? 7 + offset * 3 : 3 + offset * 2);
          const shift = fanned ? offset * 34 : offset * 12;
          return (
            <button
              key={photo.url + i}
              type="button"
              tabIndex={offset === 0 ? 0 : -1}
              aria-hidden={offset !== 0}
              onClick={() => go(1)}
              className="absolute inset-0 overflow-hidden rounded-[2rem] border-[6px] border-white bg-blush shadow-[0_30px_80px_rgba(73,55,47,0.22)] transition-all duration-700 ease-[cubic-bezier(.2,.8,.2,1)]"
              style={{
                zIndex: DECK.length - offset,
                opacity: visible ? 1 - offset * 0.12 : 0,
                transform: `translateX(${shift}px) translateY(${offset * 6}px) rotate(${rotate}deg) scale(${1 - offset * 0.05})`,
                pointerEvents: offset === 0 ? 'auto' : 'none',
              }}
            >
              <img src={photo.url} alt={offset === 0 ? photo.alt : ''} className="h-full w-full object-cover" />
              <span className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-cocoa-ink/70 to-transparent" />
            </button>
          );
        })}

        <div className="pointer-events-none absolute inset-x-6 bottom-6 z-[60] flex items-end justify-between gap-3 text-left text-white">
          <div key={current.url} className="animate-fadeUp">
            <p className="text-[10px] uppercase tracking-widest2 text-white/75">Style deck · {active + 1}/{DECK.length}</p>
            <p className="font-serif text-2xl italic">{current.label}</p>
            <p className="text-[11px] text-white/70">Photo by {current.creator} · Pexels</p>
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-center gap-4">
        <button
          onClick={() => go(-1)}
          aria-label="Previous look"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-cocoa/15 bg-white/80 text-cocoa backdrop-blur transition hover:-translate-x-0.5 hover:border-rose-deep hover:text-rose-deep"
        >
          <ChevronLeft size={18} aria-hidden />
        </button>
        <div className="flex items-center gap-1.5">
          {DECK.map((photo, i) => (
            <button
              key={photo.url + 'dot' + i}
              onClick={() => setActive(i)}
              aria-label={`Show look ${i + 1}: ${photo.label}`}
              aria-current={i === active}
              className={`h-1.5 rounded-full transition-all duration-500 ${i === active ? 'w-6 bg-rose-deep' : 'w-1.5 bg-cocoa/20 hover:bg-cocoa/40'}`}
            />
          ))}
        </div>
        <button
          onClick={() => go(1)}
          aria-label="Next look"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-cocoa/15 bg-white/80 text-cocoa backdrop-blur transition hover:translate-x-0.5 hover:border-rose-deep hover:text-rose-deep"
        >
          <ChevronRight size={18} aria-hidden />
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

  return (
    <section
      id="top"
      className="relative min-h-screen overflow-hidden bg-ivory"
      onPointerMove={(e) => {
        if (reducedMotion) return;
        const box = e.currentTarget.getBoundingClientRect();
        setSpot({ x: ((e.clientX - box.left) / box.width) * 100, y: ((e.clientY - box.top) / box.height) * 100 });
      }}
    >
      {/* Soft moving colour blobs + a spotlight that follows the pointer */}
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute -left-32 -top-32 h-[34rem] w-[34rem] animate-blob rounded-full bg-blush-deep/60 blur-3xl" />
        <div className="absolute right-[-10rem] top-[10%] h-[30rem] w-[30rem] animate-blob rounded-full bg-champagne-light/80 blur-3xl [animation-delay:-6s]" />
        <div className="absolute bottom-[-12rem] left-[30%] h-[32rem] w-[32rem] animate-blob rounded-full bg-rose-light/60 blur-3xl [animation-delay:-12s]" />
        <div
          className="absolute inset-0 transition-[background] duration-300"
          style={{ background: `radial-gradient(600px circle at ${spot.x}% ${spot.y}%, rgba(255,255,255,0.55), transparent 60%)` }}
        />
      </div>
      <HeroScene />

      <div className="relative z-10 mx-auto grid min-h-screen max-w-7xl grid-cols-1 items-center gap-12 px-5 pb-40 pt-28 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-8">
        <div className="w-full min-w-0 max-w-2xl animate-fadeUp">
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

          <div className="mt-8 max-w-xl rounded-3xl border border-white/70 bg-white/60 p-4 shadow-[0_18px_60px_rgba(73,55,47,0.10)] backdrop-blur-xl">
            <BaddieStories stories={stories} onSelect={onOpenStory} />
          </div>
        </div>

        <div className="min-w-0 px-4 animate-fadeUp [animation-delay:150ms] sm:px-0">
          <StyleDeck reducedMotion={reducedMotion} />
        </div>
      </div>

      {/* Images from the Python review pipeline scroll past; hover to pause */}
      {STRIP.length > 0 && (
        <div className="group/strip absolute inset-x-0 bottom-0 z-10 overflow-hidden border-t border-white/70 bg-white/40 py-3 backdrop-blur-md" aria-hidden>
          <div className="flex w-max animate-marquee gap-3 group-hover/strip:[animation-play-state:paused]">
            {[...STRIP, ...STRIP].map((item, i) => (
              <img
                key={`${item.id}-${i}`}
                src={item.image}
                alt=""
                loading="lazy"
                className="h-16 w-16 rounded-xl object-cover shadow-sm transition-transform duration-300 hover:scale-110 sm:h-20 sm:w-20"
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
