export interface HeroShowcaseBook {
  id: string;
  title: string;
  author: string;
  tag: string;
  bgColor: string;
  accentColor: string;
  textColor: string;
  /** Replace with a real Supabase cover_url later to show actual book artwork */
  coverUrl?: string | null;
}

/**
 * Placeholder books for the front-page showcase.
 * To connect real database covers later, pass rows from public.books
 * with `coverUrl: book.cover_url` into HeroPageClient.
 */
export const HERO_PLACEHOLDER_BOOKS: HeroShowcaseBook[] = [
  {
    id: "placeholder-1",
    title: "Lanterns of Kyoto",
    author: "Hana Sato",
    tag: "Travel",
    bgColor: "#2d4c54",
    accentColor: "#d9b78c",
    textColor: "#f7f5f0",
    coverUrl: null,
  },
  {
    id: "placeholder-2",
    title: "The Clockmaker's Clue",
    author: "Arthur Vale",
    tag: "Detective",
    bgColor: "#7c4738",
    accentColor: "#f2d3a8",
    textColor: "#fcf8f2",
    coverUrl: null,
  },
  {
    id: "placeholder-3",
    title: "Pages Under Starlight",
    author: "Clara Bennett",
    tag: "Featured",
    bgColor: "#1f2e46",
    accentColor: "#d6b282",
    textColor: "#ffffff",
    coverUrl: null,
  },
  {
    id: "placeholder-4",
    title: "Quiet Mornings",
    author: "Rohan Mehta",
    tag: "Spiritual",
    bgColor: "#465947",
    accentColor: "#e6cfa8",
    textColor: "#f8f7f2",
    coverUrl: null,
  },
  {
    id: "placeholder-5",
    title: "Midnight Sketches",
    author: "Elena Cruz",
    tag: "Comics",
    bgColor: "#543c52",
    accentColor: "#e6c3a5",
    textColor: "#faf6f9",
    coverUrl: null,
  },
];
