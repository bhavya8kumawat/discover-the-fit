import { useCallback, useState } from 'react';
import Navbar from '@/components/Navbar';
import HeroSection from '@/components/HeroSection';
import TrendingAesthetics from '@/components/TrendingAesthetics';
import InspirationGallery from '@/components/InspirationGallery';
import FeaturedCollections from '@/components/FeaturedCollections';
import SavedDrawer from '@/components/SavedDrawer';
import CollectionModal from '@/components/CollectionModal';
import Footer from '@/components/Footer';
import NewsSection from '@/components/NewsSection';
import {
  AESTHETICS,
  INSPIRATIONS,
  COLLECTIONS,
  INDIAN_CATEGORIES,
  GLOBAL_CATEGORIES,
  BADDIE_STORIES,
  PIPELINE_INSPIRATIONS,
  NEWS,
  NEWS_UPDATED_AT,
} from '@/data/content';
import type { BaddieStory } from '@/data/content';
import { searchPexels } from '@/services/pexelsApi';
import { useSaved } from '@/hooks/useSaved';
import type { Category, Collection, Inspiration } from '@/types';

// Western looks first, then Indian and fusion looks, then the images reviewed in the Python pipeline.
const INDIAN_CATEGORY_SET = new Set<string>(INDIAN_CATEGORIES);
const ALL_INSPIRATIONS = [
  ...INSPIRATIONS.filter((item) => !INDIAN_CATEGORY_SET.has(item.category)),
  ...PIPELINE_INSPIRATIONS,
  ...INSPIRATIONS.filter((item) => INDIAN_CATEGORY_SET.has(item.category)),
];

export default function App() {
  const savedApi = useSaved();
  const [query, setQuery] = useState('');
  const [activeAesthetic, setActiveAesthetic] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<Category | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [openCollection, setOpenCollection] = useState<Collection | null>(null);
  const [liveItems, setLiveItems] = useState<Inspiration[]>([]);
  const [liveActive, setLiveActive] = useState(false);
  const [liveLoading, setLiveLoading] = useState(false);
  const [liveError, setLiveError] = useState<string | null>(null);

  const scrollTo = useCallback((id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const handleAestheticSelect = useCallback((name: string | null) => {
    setActiveAesthetic(name);
    scrollTo('discover');
  }, [scrollTo]);

  const handleOpenStory = useCallback((story: BaddieStory | null) => {
    if (!story) {
      setActiveAesthetic(null);
      setActiveCategory(null);
    } else if (story.filter === 'category') {
      setActiveCategory(story.value as Category);
      setActiveAesthetic(null);
    } else {
      setActiveAesthetic(story.value);
      setActiveCategory(null);
    }
    scrollTo('discover');
  }, [scrollTo]);

  const handleLiveSearch = useCallback(async () => {
    const trimmedQuery = query.trim();
    if (trimmedQuery.length < 2) return;

    setLiveLoading(true);
    setLiveError(null);
    try {
      const results = await searchPexels(trimmedQuery);
      setLiveItems(results);
      setLiveActive(true);
      setActiveAesthetic(null);
    } catch (error) {
      setLiveError(error instanceof Error ? error.message : 'Live search could not be completed.');
      setLiveActive(false);
      setLiveItems([]);
    } finally {
      setLiveLoading(false);
    }
  }, [query]);

  return (
    <div className="min-h-screen bg-ivory">
      <Navbar
        query={query}
        onQueryChange={setQuery}
        savedCount={savedApi.saved.length}
        onOpenSaved={() => setDrawerOpen(true)}
      />

      <main>
        <HeroSection
          query={query}
          onQueryChange={setQuery}
          onSearch={handleLiveSearch}
          liveLoading={liveLoading}
          onExplore={() => scrollTo('discover')}
          onTrends={() => scrollTo('aesthetics')}
          stories={BADDIE_STORIES}
          onOpenStory={handleOpenStory}
        />

        <TrendingAesthetics
          aesthetics={AESTHETICS}
          indianCategories={INDIAN_CATEGORIES}
          globalCategories={GLOBAL_CATEGORIES}
          active={activeAesthetic}
          activeCategory={activeCategory}
          onSelect={handleAestheticSelect}
          onCategorySelect={(category) => {
            setActiveCategory(category);
            setActiveAesthetic(null);
            scrollTo('discover');
          }}
        />

        <InspirationGallery
          items={ALL_INSPIRATIONS}
          query={query}
          onQueryChange={setQuery}
          activeAesthetic={activeAesthetic}
          onAestheticChange={setActiveAesthetic}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          savedIds={savedApi.savedIds}
          onToggleSave={savedApi.toggleSave}
          liveItems={liveItems}
          liveActive={liveActive}
          liveLoading={liveLoading}
          liveError={liveError}
          onLiveSearch={handleLiveSearch}
        />

        <FeaturedCollections
          collections={COLLECTIONS}
          onOpen={setOpenCollection}
        />

        <NewsSection news={NEWS} updatedAt={NEWS_UPDATED_AT} />
      </main>

      <Footer />

      <SavedDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        savedApi={savedApi}
        onSelectItem={(item) => {
          setDrawerOpen(false);
          setQuery(item.title);
          scrollTo('discover');
        }}
      />

      <CollectionModal
        collection={openCollection}
        onClose={() => setOpenCollection(null)}
      />
    </div>
  );
}
