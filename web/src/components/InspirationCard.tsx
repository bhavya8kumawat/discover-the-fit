import { useState } from 'react';
import { Bookmark, ExternalLink, Camera, Heart } from 'lucide-react';
import type { Inspiration } from '@/types';

interface InspirationCardProps {
  item: Inspiration;
  saved: boolean;
  onToggleSave: (item: Inspiration) => void;
}

const PROFILE_TINTS = ['from-rose-deep via-rose to-champagne', 'from-champagne-deep via-champagne to-rose', 'from-rose via-rose-deep to-blush-deep'];

function tintFor(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) hash = (hash * 31 + seed.charCodeAt(i)) % 997;
  return PROFILE_TINTS[hash % PROFILE_TINTS.length];
}

export default function InspirationCard({ item, saved, onToggleSave }: InspirationCardProps) {
  const [savedFlash, setSavedFlash] = useState(false);

  const handleSave = () => {
    onToggleSave(item);
    if (!saved) {
      setSavedFlash(true);
      setTimeout(() => setSavedFlash(false), 900);
    }
  };

  return (
    <article className="group relative overflow-hidden rounded-2xl border border-cocoa/8 bg-white shadow-sm transition-shadow duration-300 hover:shadow-xl">
      <div className="flex items-center gap-2.5 px-3.5 py-2.5">
        <span
          aria-hidden
          className={`rounded-full bg-gradient-to-tr p-[2px] ${tintFor(item.creator)}`}
        >
          <span className="block rounded-full border-2 border-white bg-blush-soft">
            <img src={item.image} alt="" className="h-8 w-8 rounded-full object-cover" loading="lazy" />
          </span>
        </span>
        <div className="min-w-0">
          <p className="truncate text-[12px] font-semibold text-cocoa">{item.creator}</p>
          <p className="truncate text-[10px] uppercase tracking-widest2 text-cocoa/45">
            {item.category} · {item.aesthetic}
          </p>
        </div>
        <a
          href={item.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`View original on ${item.source} (photo by ${item.creator})`}
          className="ml-auto flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-cocoa/50 transition-colors hover:bg-blush-soft hover:text-rose-deep"
        >
          <ExternalLink size={14} />
        </a>
      </div>

      <div className="relative overflow-hidden">
        <img
          src={item.image}
          alt={item.alt}
          loading="lazy"
          width={item.width}
          height={item.height}
          className="w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 bg-cocoa-ink/0 transition-colors duration-300 group-hover:bg-cocoa-ink/15" />

        <button
          onClick={handleSave}
          aria-pressed={saved}
          aria-label={saved ? `Remove “${item.title}” from saved` : `Save “${item.title}”`}
          className={`absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full backdrop-blur transition-all duration-200 ${
            saved
              ? 'bg-cocoa text-ivory'
              : 'bg-white/85 text-cocoa hover:bg-white hover:scale-105'
          } ${savedFlash ? 'scale-110' : ''}`}
        >
          <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="p-4">
        <div className="mb-2 flex items-center gap-2">
          <Heart
            size={16}
            aria-hidden
            className={saved ? 'fill-rose-deep text-rose-deep' : 'text-cocoa/45'}
          />
          <span className="text-[11px] text-cocoa/55">
            {saved ? 'In your saved looks' : 'Save this look'}
          </span>
        </div>
        <h3 className="font-serif text-[17px] leading-snug text-cocoa">{item.title}</h3>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {item.tags.map((t) => (
            <span
              key={t}
              className="rounded-full bg-blush-soft px-2.5 py-0.5 text-[11px] text-cocoa/70"
            >
              {t}
            </span>
          ))}
        </div>
        <p className="mt-3 flex items-center gap-1.5 text-[11px] text-cocoa/50">
          <Camera size={11} aria-hidden />
          Photo by {item.creator} · {item.source}
        </p>
      </div>
    </article>
  );
}
