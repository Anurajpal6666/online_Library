import type { Metadata } from "next";
import { HeroPageClient } from "@/components/HeroPageClient";
import { HERO_PLACEHOLDER_BOOKS } from "@/data/heroBooks";

export const metadata: Metadata = {
  title: "Online Library — Discover Your Next Favourite Book",
  description: "Read stories, comics and more in one place.",
};

export default function HomePage() {
  // Placeholder covers can be replaced later with real rows from Supabase `public.books`
  return <HeroPageClient books={HERO_PLACEHOLDER_BOOKS} videoUrl={null} />;
}
