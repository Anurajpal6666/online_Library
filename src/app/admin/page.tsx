import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import {
  AdminClient,
  type AdminBook,
  type AdminBookRequest,
  type AdminMood,
  type AdminSection,
  type AdminVideo,
} from "@/components/AdminClient";

export const metadata: Metadata = {
  title: "Admin Panel — Online Library",
};

export default async function AdminPage() {
  const profile = await requireAdmin();
  const supabase = await createClient();

  const [
    sectionsResult,
    moodsResult,
    booksResult,
    usersResult,
    videosResult,
    requestsResult,
  ] = await Promise.all([
    supabase
      .from("sections")
      .select("id, name, slug")
      .order("sort_order", { ascending: true }),
    supabase
      .from("moods")
      .select("id, name")
      .order("sort_order", { ascending: true }),
    supabase
      .from("books")
      .select(
        "id, title, author, description, content, cover_url, pdf_url, section_id, series, published_year, page_count, rating, sections ( name ), book_moods ( mood_id, moods ( name ) )"
      )
      .order("created_at", { ascending: false }),
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase
      .from("videos")
      .select("id, title, description, video_url, thumbnail_url, category, duration_minutes")
      .order("created_at", { ascending: false }),
    supabase
      .from("book_requests")
      .select("id, title, author, category, notes, status, created_at")
      .order("created_at", { ascending: false }),
  ]);

  const sections: AdminSection[] = (sectionsResult.data ?? []).map((s) => ({
    id: s.id,
    name: s.name,
    slug: s.slug,
  }));

  const moods: AdminMood[] = (moodsResult.data ?? []).map((m) => ({
    id: m.id,
    name: m.name,
  }));

  const books: AdminBook[] = (booksResult.data ?? []).map((row) => {
    const rawSection = (
      row as { sections?: { name: string } | { name: string }[] | null }
    ).sections;
    const sec = Array.isArray(rawSection) ? rawSection[0] : rawSection;

    const rawMoods = (
      row as {
        book_moods?: {
          mood_id: string;
          moods?: { name: string } | { name: string }[] | null;
        }[];
      }
    ).book_moods;

    const moodIds: string[] = [];
    const moodNames: string[] = [];
    for (const bm of rawMoods ?? []) {
      moodIds.push(bm.mood_id);
      const m = Array.isArray(bm.moods) ? bm.moods[0] : bm.moods;
      if (m?.name) moodNames.push(m.name);
    }

    return {
      id: row.id,
      title: row.title,
      author: row.author,
      description: row.description ?? "",
      content: row.content ?? "",
      cover_url: row.cover_url,
      pdf_url: row.pdf_url ?? null,
      section_id: row.section_id,
      section_name: sec?.name ?? "",
      series: row.series ?? null,
      published_year: row.published_year,
      page_count: row.page_count,
      rating:
        row.rating !== null && row.rating !== undefined
          ? Number(row.rating)
          : null,
      mood_ids: moodIds,
      mood_names: moodNames,
    };
  });

  const videos: AdminVideo[] = (videosResult.data ?? []).map((v) => ({
    id: v.id,
    title: v.title,
    description: v.description ?? "",
    video_url: v.video_url,
    thumbnail_url: v.thumbnail_url,
    category: v.category ?? "General",
    duration_minutes: v.duration_minutes,
  }));

  const requests: AdminBookRequest[] = (
    requestsResult.data ?? []
  ) as AdminBookRequest[];

  return (
    <AdminClient
      profile={profile}
      sections={sections}
      moods={moods}
      initialBooks={books}
      initialVideos={videos}
      initialRequests={requests}
      totalUsers={usersResult.count ?? 0}
    />
  );
}
