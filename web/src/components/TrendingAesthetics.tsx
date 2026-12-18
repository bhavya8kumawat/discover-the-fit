import type { Category } from '@/types';

interface TrendingAestheticsProps {
  aesthetics: {
    id: string;
    name: string;
    description: string;
    image: string;
    creator: string;
  }[];
  indianCategories: Category[];
  globalCategories: Category[];
  active: string | null;
  activeCategory: Category | null;
  onSelect: (name: string | null) => void;
  onCategorySelect: (category: Category | null) => void;
}

export default function TrendingAesthetics({
  aesthetics,
  indianCategories,
  globalCategories,
  active,
  activeCategory,
  onSelect,
  onCategorySelect,
}: TrendingAestheticsProps) {
  const categoryButton = (category: Category) => (
    <button
      key={category}
      onClick={() => onCategorySelect(activeCategory === category ? null : category)}
      aria-pressed={activeCategory === category}
      className={`whitespace-nowrap rounded-full border px-4 py-2 text-[12px] transition-all ${
        activeCategory === category
          ? 'border-cocoa bg-cocoa text-ivory shadow-md'
          : 'border-cocoa/15 bg-white/75 text-cocoa/70 hover:border-rose-deep hover:text-cocoa'
      }`}
    >
      {category}
    </button>
  );

  return (
    <section id="aesthetics" className="relative overflow-hidden bg-ivory py-20 sm:py-28">
      <div className="absolute right-[-12%] top-[-10%] h-72 w-72 rounded-full bg-blush-soft blur-3xl" aria-hidden />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div id="categories" className="mb-16 grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
          <div>
            <p className="mb-3 text-[11px] font-medium uppercase tracking-widest2 text-rose-deep">
              Explore by point of view
            </p>
            <h2 className="font-serif text-4xl font-light text-cocoa-ink sm:text-5xl">
              Every style has a <em className="italic text-rose-deep">story</em>
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-cocoa/60">
              From heirloom drapes and wedding color to clean lines and city
              energy, find the category that feels like your next chapter.
            </p>
          </div>

          <div className="space-y-5 rounded-[1.75rem] border border-cocoa/10 bg-white/60 p-5 shadow-[0_18px_50px_rgba(73,55,47,0.06)] backdrop-blur sm:p-6">
            <div>
              <div className="mb-3 flex items-center gap-3">
                <span className="h-px w-6 bg-rose-deep" />
                <p className="text-[11px] font-medium uppercase tracking-widest2 text-cocoa/60">Indian fashion</p>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                {indianCategories.map(categoryButton)}
              </div>
            </div>
            <div>
              <div className="mb-3 flex items-center gap-3">
                <span className="h-px w-6 bg-champagne-deep" />
                <p className="text-[11px] font-medium uppercase tracking-widest2 text-cocoa/60">Global moods</p>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                {globalCategories.map(categoryButton)}
              </div>
            </div>
          </div>
        </div>

        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-3 text-[11px] font-medium uppercase tracking-widest2 text-rose-deep">
              Editorially curated
            </p>
            <h2 className="font-serif text-4xl font-light text-cocoa-ink sm:text-5xl">
              Style it like a <em className="italic text-rose-deep">post</em>
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-cocoa/60">
            Pick a mood to shape your feed — every aesthetic re-filters the
            inspiration below.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
          {aesthetics.map((a) => {
            const isActive = active === a.name;
            return (
              <button
                key={a.id}
                onClick={() => onSelect(isActive ? null : a.name)}
                aria-pressed={isActive}
                className={`group relative overflow-hidden rounded-2xl text-left shadow-sm transition-all duration-300 ${
                  isActive
                    ? 'ring-2 ring-rose-deep ring-offset-2 ring-offset-ivory'
                    : 'hover:shadow-xl'
                }`}
              >
                <div className="aspect-[3/4] w-full overflow-hidden">
                  <img
                    src={a.image}
                    alt={`${a.name} aesthetic — photo by ${a.creator} on Pexels`}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-cocoa-ink/80 via-cocoa-ink/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <h3 className="font-serif text-lg leading-tight text-white">{a.name}</h3>
                  <p className="mt-1 hidden text-[11px] leading-snug text-white/70 sm:block">
                    {a.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
