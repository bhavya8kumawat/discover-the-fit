import { Plus, Flame } from 'lucide-react';
import type { BaddieStory } from '@/data/content';

interface BaddieStoriesProps {
  stories: BaddieStory[];
  onSelect: (story: BaddieStory | null) => void;
}

export default function BaddieStories({ stories, onSelect }: BaddieStoriesProps) {
  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-widest2 text-cocoa/70 sm:text-[11px]">
          <Flame size={12} className="text-rose-deep" aria-hidden />
          Style stories
        </p>
        <p className="text-[10px] text-cocoa/45 sm:text-[11px]">Inspiration only · licensed Pexels photos</p>
      </div>
      <div className="scrollbar-none -mx-1 flex gap-4 overflow-x-auto px-1 pb-1">
        {stories.map((story) => (
          <button
            key={story.id}
            onClick={() => onSelect(story)}
            aria-label={`Open the ${story.label} style story`}
            className="group flex w-16 shrink-0 flex-col items-center gap-1.5"
          >
            <span className="rounded-full bg-gradient-to-tr from-rose-deep via-rose to-champagne p-[2.5px] transition-transform duration-200 group-hover:scale-105">
              <span className="block rounded-full border-[2.5px] border-white">
                <img src={story.url} alt="" className="h-12 w-12 rounded-full object-cover" loading="lazy" />
              </span>
            </span>
            <span className="max-w-full truncate text-[10px] text-cocoa/70">{story.label}</span>
          </button>
        ))}
        <button
          onClick={() => onSelect(null)}
          aria-label="Open the full style feed"
          className="group flex w-16 shrink-0 flex-col items-center gap-1.5"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-cocoa/20 bg-white/80 text-cocoa/60 transition-colors group-hover:border-rose-deep group-hover:text-rose-deep">
            <Plus size={20} aria-hidden />
          </span>
          <span className="text-[10px] text-cocoa/70">Your feed</span>
        </button>
      </div>
    </div>
  );
}
