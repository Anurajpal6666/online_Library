import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import {
  CategoriesClient,
  type CategoryBook,
  type CategoryGroup,
} from "@/components/CategoriesClient";

export const metadata: Metadata = {
  title: "Categories — Online Library",
  description: "Browse library books organized by category.",
};

export default async function CategoriesPage() {
  const profile = await requireUser();
  const supabase = await createClient();

  const [sectionsResult, booksResult] = await Promise.all([
    supabase
      .from("sections")
      .select("id, name, slug, description")
      .order("sort_order", { ascending: true }),
    supabase
      .from("books")
      .select("id, title, author, cover_url, section_id, rating, series")
      .order("created_at", { ascending: false }),
  ]);

  const booksBySection = new Map<string, CategoryBook[]>();
  for (const row of booksResult.data ?? []) {
    const list = booksBySection.get(row.section_id) ?? [];
    list.push({
      id: row.id,
      title: row.title,
      author: row.author,
      cover_url: row.cover_url,
      rating:
        row.rating !== null && row.rating !== undefined
          ? Number(row.rating)
          : null,
      series: row.series ?? null,
    });
    booksBySection.set(row.section_id, list);
  }

  const categories: CategoryGroup[] = (sectionsResult.data ?? []).map((sec) => {
    const list = booksBySection.get(sec.id) ?? [];
    return {
      id: sec.id,
      name: sec.name,
      slug: sec.slug,
      description: sec.description ?? "",
      totalCount: list.length,
      books: list,
    };
  });

  return <CategoriesClient profile={profile} categories={categories} />;
}
