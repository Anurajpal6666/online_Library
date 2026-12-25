import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { LibraryShell } from "@/components/LibraryShell";
import {
  CollectionClient,
  type CollectionBook,
} from "@/components/CollectionClient";

export const metadata: Metadata = {
  title: "Collection — Online Library",
};

export default async function CollectionPage() {
  const profile = await requireUser();
  const supabase = await createClient();

  const [sectionsResult, moodsResult, booksResult, savedResult] =
    await Promise.all([
      supabase
        .from("sections")
        .select("id, name")
        .order("sort_order", { ascending: true }),
      supabase
        .from("moods")
        .select("id, name")
        .order("sort_order", { ascending: true }),
      supabase
        .from("books")
        .select(
          "id, title, author, cover_url, section_id, published_year, read_count, rating, created_at, sections ( name ), book_moods ( mood_id )"
        )
        .order("created_at", { ascending: false }),
      supabase
        .from("reading_progress")
        .select("book_id")
        .eq("user_id", profile.id)
        .eq("status", "saved"),
    ]);

  const books: CollectionBook[] = (booksResult.data ?? []).map((row) => {
    const rawSec = (
      row as { sections?: { name: string } | { name: string }[] | null }
    ).sections;
    const sec = Array.isArray(rawSec) ? rawSec[0] : rawSec;
    const rawMoods = (row as { book_moods?: { mood_id: string }[] }).book_moods;

    return {
      id: row.id,
      title: row.title,
      author: row.author,
      cover_url: row.cover_url,
      section_id: row.section_id,
      section_name: sec?.name ?? "",
      published_year: row.published_year,
      read_count: row.read_count ?? 0,
      rating:
        row.rating !== null && row.rating !== undefined
          ? Number(row.rating)
          : null,
      created_at: row.created_at,
      mood_ids: (rawMoods ?? []).map((m) => m.mood_id),
    };
  });

  return (
    <LibraryShell profile={profile} pageTitle="Our Collection">
      <CollectionClient
        books={books}
        sections={sectionsResult.data ?? []}
        moods={moodsResult.data ?? []}
        initialSavedIds={(savedResult.data ?? []).map((r) => r.book_id)}
      />
    </LibraryShell>
  );
}
