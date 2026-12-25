import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import {
  DashboardClient,
  type DashboardBook,
  type MoodItem,
} from "@/components/DashboardClient";

// Always render fresh so the random book order changes every time the dashboard is opened
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dashboard — Online Library",
  description: "Discover books and explore Online Library.",
};

function shuffleBooks<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default async function DashboardPage() {
  const profile = await requireUser();
  const supabase = await createClient();

  const [moodsResult, booksResult, savedResult] = await Promise.all([
    supabase
      .from("moods")
      .select("id, name, slug")
      .order("sort_order", { ascending: true }),
    supabase
      .from("books")
      .select(
        "id, title, author, description, cover_url, section_id, published_year, page_count, read_count, rating, created_at, sections ( name, slug ), book_moods ( mood_id, moods ( name ) )"
      ),
    supabase
      .from("reading_progress")
      .select("book_id, status")
      .eq("user_id", profile.id)
      .eq("status", "saved"),
  ]);

  const moods: MoodItem[] = (moodsResult.data ?? []).map((m) => ({
    id: m.id,
    name: m.name,
    slug: m.slug,
  }));

  const mappedBooks: DashboardBook[] = (booksResult.data ?? []).map((row) => {
    const rawSection = (
      row as {
        sections?:
          | { name: string; slug: string }
          | { name: string; slug: string }[]
          | null;
      }
    ).sections;
    const sec = Array.isArray(rawSection) ? rawSection[0] : rawSection;

    const rawBookMoods = (
      row as {
        book_moods?: {
          mood_id: string;
          moods?: { name: string } | { name: string }[] | null;
        }[];
      }
    ).book_moods;

    const moodIds: string[] = [];
    const moodNames: string[] = [];
    for (const bm of rawBookMoods ?? []) {
      moodIds.push(bm.mood_id);
      const m = Array.isArray(bm.moods) ? bm.moods[0] : bm.moods;
      if (m?.name) moodNames.push(m.name);
    }

    return {
      id: row.id,
      title: row.title,
      author: row.author,
      description: row.description ?? "",
      cover_url: row.cover_url,
      section_id: row.section_id,
      section_name: sec?.name ?? "",
      section_slug: sec?.slug ?? "",
      published_year: row.published_year,
      page_count: row.page_count,
      read_count: row.read_count ?? 0,
      rating:
        row.rating !== null && row.rating !== undefined
          ? Number(row.rating)
          : null,
      mood_ids: moodIds,
      mood_names: moodNames,
    };
  });

  // Shuffle on every page load so Recommended and Discover books change each time
  const randomizedBooks = shuffleBooks(mappedBooks);
  const randomizedRecommended = shuffleBooks(mappedBooks);

  const savedBookIds = (savedResult.data ?? []).map((r) => r.book_id);

  return (
    <DashboardClient
      profile={profile}
      moods={moods}
      books={randomizedBooks}
      recommendedPool={randomizedRecommended}
      initialFavouriteIds={savedBookIds}
    />
  );
}
