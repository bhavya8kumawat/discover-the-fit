import { useMemo, useState } from 'react';
import { ArrowUpRight, Newspaper } from 'lucide-react';
import type { NewsItem } from '@/types';

// Fashion headlines collected by pipeline/src/daily_discovery.py from publisher RSS feeds.
// Only the headline, publication and link are shown; the article itself stays on the publisher's site.
export default function NewsSection({ news, updatedAt }: { news: NewsItem[]; updatedAt: string }) {
  const [category, setCategory] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    news.forEach((n) => counts.set(n.category, (counts.get(n.category) ?? 0) + 1));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([name]) => name);
  }, [news]);

  const filtered = category ? news.filter((n) => n.category === category) : news;
  const visible = showAll ? filtered : filtered.slice(0, 12);
  const updated = new Date(updatedAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

  if (news.length === 0) return null;

  return (
    <section id="news" className="bg-ivory py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="mb-3 inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-widest2 text-rose-deep">
              <Newspaper size={13} aria-hidden />
              The fashion discovery journal
            </p>
            <h2 className="font-serif text-4xl font-light text-cocoa-ink sm:text-5xl">
              Fashion <em className="italic text-rose-deep">news</em>
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-cocoa/60">
            Headlines collected from publisher RSS feeds and sorted by topic. Updated {updated}.
            Each link opens the full story on the original site.
          </p>
        </div>

        <div className="mb-8 flex flex-wrap gap-2">
          {[null, ...categories].map((c) => (
            <button
              key={c ?? 'all'}
              onClick={() => { setCategory(c); setShowAll(false); }}
              aria-pressed={category === c}
              className={`rounded-full px-4 py-2 text-[13px] transition-colors ${
                category === c
                  ? 'bg-cocoa text-ivory'
                  : 'border border-cocoa/15 bg-white text-cocoa/75 hover:border-cocoa/40'
              }`}
            >
              {c ?? 'All'}
            </button>
          ))}
        </div>

        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((n) => (
            <li key={n.url}>
              <a
                href={n.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full flex-col justify-between gap-6 rounded-2xl border border-cocoa/10 bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-rose/50 hover:shadow-[0_12px_40px_rgba(73,55,47,0.08)]"
              >
                <span className="font-serif text-lg leading-snug text-cocoa-ink">{n.title}</span>
                <span className="flex items-center justify-between gap-3 text-[12px] text-cocoa/55">
                  <span>
                    {n.source} · {n.category}
                  </span>
                  <ArrowUpRight size={15} className="shrink-0 transition-colors group-hover:text-rose-deep" aria-hidden />
                </span>
              </a>
            </li>
          ))}
        </ul>

        {filtered.length > 12 && (
          <div className="mt-10 text-center">
            <button
              onClick={() => setShowAll((v) => !v)}
              className="rounded-full border border-cocoa/20 bg-white px-6 py-3 text-sm text-cocoa transition-colors hover:border-cocoa"
            >
              {showAll ? 'Show fewer' : `Show all ${filtered.length} headlines`}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
