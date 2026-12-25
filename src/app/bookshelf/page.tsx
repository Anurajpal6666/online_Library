import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { LibraryShell } from "@/components/LibraryShell";
import {
  BookshelfClient,
  type ShelfBook,
} from "@/components/BookshelfClient";

export const metadata: Metadata = {
  title: "My Bookshelf — Online Library",
};

interface BookshelfPageProps {
  searchParams: Promise<{ tab?: string }>;
}

export default async function BookshelfPage({
  searchParams,
}: BookshelfPageProps) {
  const [params, profile] = await Promise.all([searchParams, requireUser()]);
  const supabase = await createClient();

  const { data } = await supabase
    .from("reading_progress")
    .select(
      "book_id, status, progress_percent, current_page, last_read_at, books ( title, author, cover_url, page_count )"
    )
    .eq("user_id", profile.id)
    .order("last_read_at", { ascending: false });

  const items: ShelfBook[] = [];
  for (const row of data ?? []) {
    const rawBook = (
      row as {
        books?:
          | {
              title: string;
              author: string;
              cover_url: string | null;
              page_count: number | null;
            }
          | {
              title: string;
              author: string;
              cover_url: string | null;
              page_count: number | null;
            }[]
          | null;
      }
    ).books;
    const book = Array.isArray(rawBook) ? rawBook[0] : rawBook;
    if (!book) continue;

    items.push({
      book_id: row.book_id,
      title: book.title,
      author: book.author,
      cover_url: book.cover_url,
      page_count: book.page_count,
      status: (row.status as "reading" | "saved" | "completed") ?? "reading",
      progress_percent: row.progress_percent ?? 0,
      current_page: row.current_page ?? 0,
    });
  }

  const initialTab =
    params.tab === "saved"
      ? "saved"
      : params.tab === "completed"
        ? "completed"
        : "reading";

  return (
    <LibraryShell profile={profile} pageTitle="My Bookshelf">
      <BookshelfClient initialItems={items} initialTab={initialTab} />
    </LibraryShell>
  );
}
