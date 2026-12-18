import { ArrowUpRight } from 'lucide-react';
import type { Collection } from '@/types';

export default function FeaturedCollections({
  collections,
  onOpen,
}: {
  collections: Collection[];
  onOpen: (c: Collection) => void;
}) {
  return (
    <section id="trending" className="relative bg-cocoa py-24 text-ivory sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="mb-3 text-[11px] font-medium uppercase tracking-widest2 text-champagne">
              Editorially curated inspiration
            </p>
            <h2 className="font-serif text-4xl font-light sm:text-5xl">
              Featured <em className="italic text-rose">collections</em>
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-ivory/60">
            Hand-assembled stories from the feed — start here if the blank
            masonry feels like too much choice.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          {collections.map((c, idx) => (
            <button
              key={c.id}
              onClick={() => onOpen(c)}
              className={`group grid gap-4 text-left ${idx % 3 === 0 ? 'md:col-span-2' : ''}`}
            >
              <div
                className={`grid gap-3 ${idx % 3 === 0 ? 'grid-cols-3' : 'grid-cols-2'}`}
              >
                {c.images.slice(0, idx % 3 === 0 ? 3 : 2).map((im, i) => (
                  <div
                    key={im.url}
                    className={`overflow-hidden rounded-xl ${
                      idx % 3 === 0 && i === 0 ? 'row-span-2 aspect-[3/4] md:aspect-auto' : 'aspect-[4/5]'
                    }`}
                  >
                    <img
                      src={im.url}
                      alt={im.alt}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                ))}
              </div>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-serif text-2xl font-light leading-tight">{c.name}</h3>
                  <p className="mt-1.5 max-w-md text-sm leading-relaxed text-ivory/60">{c.description}</p>
                </div>
                <span className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-ivory/25 transition-all duration-300 group-hover:bg-rose group-hover:border-rose group-hover:text-cocoa-ink">
                  <ArrowUpRight size={16} aria-hidden />
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
