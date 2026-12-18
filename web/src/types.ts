export type Category =
  | 'Outfits'
  | 'Street Style'
  | 'Photography'
  | 'Poses'
  | 'Accessories'
  | 'Vintage'
  | 'Beauty'
  | 'Seasonal'
  | 'Indian Ethnic'
  | 'Saree Styling'
  | 'Lehenga Inspiration'
  | 'Indo-Western'
  | 'Kurti Styling'
  | 'Indian Wedding Guest Looks'
  | 'Fusion Fashion'
  | 'Modern Indian Street Style'
  | 'Old Money'
  | 'Minimal'
  | 'Coquette'
  | 'Streetwear'
  | 'Casual Chic'
  | 'Soft Girl'
  | 'Korean Fashion'
  | 'Summer Outfits'
  | 'Winter Styling'
  | 'Baddie'
  | 'Cute Coquette'
  | 'Dreamy Pink'
  | 'Fashion Week'
  | 'Y2K';

export interface Inspiration {
  id: string;
  title: string;
  category: Category;
  aesthetic: string;
  tags: string[];
  image: string;
  alt: string;
  source: 'Pexels' | 'Pixabay' | 'Openverse';
  sourceUrl: string;
  creator: string;
  width: number;
  height: number;
  license?: string | null;
}

export interface NewsItem {
  title: string;
  source: string;
  url: string;
  category: string;
  collectedAt?: string | null;
}

export interface Aesthetic {
  id: string;
  name: string;
  description: string;
  image: string;
  creator: string;
}

export interface Collection {
  id: string;
  name: string;
  description: string;
  images: { url: string; alt: string; creator: string }[];
}

export interface Moodboard {
  id: string;
  name: string;
  createdAt: number;
  items: MoodboardItem[];
}

export interface MoodboardItem {
  inspiration: Inspiration;
  addedAt: number;
}
