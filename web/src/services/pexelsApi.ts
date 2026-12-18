import type { Category, Inspiration } from '@/types';

interface PexelsPhoto {
  id: number;
  width: number;
  height: number;
  alt: string | null;
  photographer: string;
  photographer_url: string;
  url: string;
  src: {
    large: string;
    large2x: string;
    medium: string;
    original: string;
  };
}

interface PexelsResponse {
  photos: PexelsPhoto[];
  total_results: number;
  page: number;
  per_page: number;
}

function inferAesthetic(query: string): string {
  const value = query.toLowerCase();
  if (value.includes('baddie') || value.includes('glam') || value.includes('sunglasses')) return 'Baddie';
  if (value.includes('cute') || value.includes('coquette') || value.includes('bow') || value.includes('lace')) return 'Cute Coquette';
  if (value.includes('dream') || value.includes('pink') || value.includes('pastel') || value.includes('flower')) return 'Dreamy Pink';
  if (value.includes('fashion week') || value.includes('runway') || value.includes('editorial')) return 'Fashion Week';
  if (value.includes('y2k') || value.includes('2000')) return 'Y2K';
  return 'Fashion Editorial';
}

function inferCategory(query: string): Category {
  const value = query.toLowerCase();
  if (value.includes('lehenga')) return 'Lehenga Inspiration';
  if (value.includes('kurti') || value.includes('salwar')) return 'Kurti Styling';
  if (value.includes('saree') || value.includes('sari')) return 'Saree Styling';
  if (value.includes('indo-western') || value.includes('fusion')) return 'Indo-Western';
  if (value.includes('wedding') || value.includes('bridal')) return 'Indian Wedding Guest Looks';
  if (value.includes('indian') || value.includes('ethnic')) return 'Indian Ethnic';
  if (value.includes('pose') || value.includes('photography')) return 'Photography';
  if (value.includes('accessor') || value.includes('bag') || value.includes('jewelry')) return 'Accessories';
  if (value.includes('beauty') || value.includes('makeup') || value.includes('hair')) return 'Beauty';
  return 'Outfits';
}

function toInspiration(photo: PexelsPhoto, query: string, index: number): Inspiration {
  const aesthetic = inferAesthetic(query);
  const category = inferCategory(query);
  return {
    id: `live-${photo.id}-${index}`,
    title: photo.alt?.trim() || `${aesthetic} fashion inspiration`,
    category,
    aesthetic,
    tags: [aesthetic.toLowerCase(), 'live search', 'Pexels'],
    image: photo.src.large2x || photo.src.large || photo.src.medium,
    alt: photo.alt?.trim() || `${aesthetic} fashion inspiration photo`,
    source: 'Pexels',
    sourceUrl: photo.url,
    creator: photo.photographer,
    width: photo.width,
    height: photo.height,
  };
}

export async function searchPexels(query: string): Promise<Inspiration[]> {
  const baseUrl = import.meta.env.VITE_SUPABASE_URL;
  if (!baseUrl) {
    throw new Error('Live search is not connected yet.');
  }

  const response = await fetch(`${baseUrl}/functions/v1/pexels-search`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(import.meta.env.VITE_SUPABASE_ANON_KEY
        ? {
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
            apikey: import.meta.env.VITE_SUPABASE_ANON_KEY,
          }
        : {}),
    },
    body: JSON.stringify({ query, page: 1, perPage: 18 }),
  });

  const data = (await response.json()) as Partial<PexelsResponse> & { error?: string };
  if (!response.ok || !Array.isArray(data.photos)) {
    throw new Error(data.error || 'Live search could not be completed.');
  }

  return data.photos.map((photo, index) => toInspiration(photo, query, index));
}
