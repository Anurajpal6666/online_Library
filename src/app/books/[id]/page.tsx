import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { LibraryShell } from "@/components/LibraryShell";
import { BookCover } from "@/components/BookCover";
import { BookDetailActions } from "@/components/BookDetailActions";

export const metadata: Metadata = {
  title: "Book Details — Online Library",
};

interface BookPageProps {
  params: Promise<{ id: string }>;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function BookDetailPage({ params }: BookPageProps) {
  const [{ id }, profile] = await Promise.all([params, requireUser()]);

  if (!UUID_REGEX.test(id)) {
    notFound();
  }

  const supabase = await createClient();

  const [bookResult, moodsResult, progressResult] = await Promise.all([
    supabase
      .from("books")
      .select(
        "id, title, author, description, content, cover_url, pdf_url, published_year, page_count, rating, sections ( name, slug )"
      )
      .eq("id", id)
      .single(),
    supabase
      .from("book_moods")
      .select("moods ( id, name )")
      .eq("book_id", id),
    supabase
      .from("reading_progress")
      .select("status, progress_percent, current_page")
      .eq("user_id", profile.id)
      .eq("book_id", id)
      .maybeSingle(),
  ]);

  if (!bookResult.data) {
    notFound();
  }

  const book = bookResult.data;
  const rawSection = (
    book as {
      sections?:
        | { name: string; slug: string }
        | { name: string; slug: string }[]
        | null;
    }
  ).sections;
  const section = Array.isArray(rawSection) ? rawSection[0] : rawSection;

  const moodNames: string[] = [];
  for (const row of moodsResult.data ?? []) {
    const m = (
      row as {
        moods?:
          | { id: string; name: string }
          | { id: string; name: string }[]
          | null;
      }
    ).moods;
    if (Array.isArray(m)) {
      for (const item of m) if (item?.name) moodNames.push(item.name);
    } else if (m?.name) {
      moodNames.push(m.name);
    }
  }

  const progressPercent = progressResult.data?.progress_percent ?? 0;
  const currentPage = progressResult.data?.current_page ?? 0;
  const initialStatus =
    (progressResult.data?.status as "reading" | "saved" | "completed" | null) ??
    null;

  return (
    <LibraryShell profile={profile} pageTitle={book.title}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-3 text-sm font-semibold">
          <Link
            href={section ? `/sections/${section.slug}` : "/collection"}
            className="inline-flex items-center gap-1.5 text-[#1a62f5] hover:underline"
          >
            <span aria-hidden="true">←</span>
            <span>
              {section ? `Back to ${section.name}` : "Back to Collection"}
            </span>
          </Link>
        </div>

        <article className="grid gap-8 rounded-2xl bg-white p-6 shadow-sm shadow-[#111e3a]/[0.04] sm:grid-cols-[210px_1fr] sm:p-8">
          <BookCover
            title={book.title}
            author={book.author}
            coverUrl={book.cover_url}
            className="mx-auto aspect-[2/3] w-44 rounded-xl shadow-md sm:mx-0 sm:w-full"
          />

          <div className="flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                {section && (
                  <Link
                    href={`/sections/${section.slug}`}
                    className="rounded-full bg-[#edf3ff] px-3 py-1 text-xs font-semibold text-[#1a62f5] hover:bg-[#dce8ff]"
                  >
                    {section.name}
                  </Link>
                )}
                {moodNames.map((mood) => (
                  <span
                    key={mood}
                    className="rounded-full border border-[#e4e9f2] bg-[#f8fafd] px-3 py-1 text-xs font-medium text-[#4b5565]"
                  >
                    {mood}
                  </span>
                ))}
              </div>

              <div>
                <h1 className="text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">
                  {book.title}
                </h1>
                <p className="mt-1 text-base text-[#5f6775]">
                  by {book.author}
                </p>
              </div>

              <div className="flex flex-wrap gap-4 text-xs text-[#6b7280]">
                {book.published_year && (
                  <span>Published {book.published_year}</span>
                )}
                {book.page_count && <span>{book.page_count} pages</span>}
                {book.rating !== null && book.rating !== undefined && (
                  <span className="font-semibold text-amber-600">
                    ★ {Number(book.rating).toFixed(1)}
                  </span>
                )}
              </div>

              <p className="text-sm leading-relaxed text-[#374151]">
                {book.description ||
                  "No summary has been added for this book yet."}
              </p>
            </div>

            <BookDetailActions
              bookId={book.id}
              bookTitle={book.title}
              bookContent={book.content ?? null}
              pdfUrl={book.pdf_url ?? null}
              pageCount={book.page_count}
              initialStatus={initialStatus}
              initialProgress={progressPercent}
              initialPage={currentPage}
            />
          </div>
        </article>
      </div>
    </LibraryShell>
  );
}
