import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { TopBar } from "@/components/TopBar";
import { BookCover } from "@/components/BookCover";

export const metadata: Metadata = {
  title: "Section — Online Library",
};

interface SectionPageProps {
  params: Promise<{ slug: string }>;
}

export default async function SectionPage({ params }: SectionPageProps) {
  const [{ slug }, profile] = await Promise.all([params, requireUser()]);
  const supabase = await createClient();

  const { data: section } = await supabase
    .from("sections")
    .select("id, name, slug, description")
    .eq("slug", slug)
    .single();

  if (!section) {
    notFound();
  }

  const { data: books } = await supabase
    .from("books")
    .select("id, title, author, cover_url, published_year, series")
    .eq("section_id", section.id)
    .order("created_at", { ascending: false });

  const bookList = books ?? [];
  const isComics = section.slug === "comics";

  const tintinCount = isComics
    ? bookList.filter(
        (b) =>
          b.series?.toLowerCase() === "tintin" ||
          b.title.toLowerCase().includes("tintin")
      ).length
    : 0;

  return (
    <div className="min-h-dvh bg-[#f4f7fc] text-[#111827]">
      <TopBar profile={profile} />
      <main className="mx-auto w-full max-w-6xl space-y-8 px-4 py-6 sm:px-6 sm:py-8">
        {/* Back & Section Header */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-4 text-sm font-semibold">
            <Link
              href="/categories"
              className="inline-flex items-center gap-1.5 text-[#1a62f5] transition hover:underline"
            >
              <span aria-hidden="true">←</span>
              <span>Back to Categories</span>
            </Link>
            <span className="text-[#cbd5e1]" aria-hidden="true">
              /
            </span>
            <Link
              href="/dashboard"
              className="text-[#5f6775] transition hover:text-[#111827]"
            >
              Dashboard
            </Link>
          </div>

          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">
                {section.name}
              </h1>
              {section.description && (
                <p className="mt-1 text-sm text-[#5f6775]">
                  {section.description}
                </p>
              )}
            </div>
            <span className="text-xs font-medium text-[#5f6775]">
              {bookList.length} {bookList.length === 1 ? "book" : "books"}
            </span>
          </div>
        </div>

        {/* Featured Comic Series (shown on /sections/comics) */}
        {isComics && (
          <section aria-labelledby="featured-series-heading" className="space-y-3">
            <h2
              id="featured-series-heading"
              className="text-base font-bold text-[#111827]"
            >
              Featured Comic Series
            </h2>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {/* Tintin Series Card -> opens /sections/comics/tintin */}
              <Link
                href="/sections/comics/tintin"
                className="group flex items-center gap-4 rounded-2xl border border-[#e4e7ec] bg-[#f7f6f2] p-4 shadow-sm transition hover:-translate-y-1 hover:border-[#187dac] hover:shadow-md"
              >
                <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-2 shadow-xs">
                  <Image
                    src="/images/tintin-logo.png"
                    alt="The Adventures of Tintin"
                    width={89}
                    height={75}
                    className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="inline-block rounded-full bg-[#e3f1f8] px-2.5 py-0.5 text-[11px] font-semibold text-[#187dac]">
                    Classic Series
                  </span>
                  <h3 className="mt-1.5 text-base font-bold text-[#1a1a1a] group-hover:text-[#187dac]">
                    The Adventures of Tintin
                  </h3>
                  <p className="mt-0.5 text-xs text-[#666666]">
                    {tintinCount} {tintinCount === 1 ? "album" : "albums"} ·
                    Open Tintin gallery →
                  </p>
                </div>
              </Link>
            </div>
          </section>
        )}

        {/* All Books / All Comics Grid */}
        <section aria-labelledby="section-books-heading" className="space-y-3">
          {isComics && (
            <h2
              id="section-books-heading"
              className="text-base font-bold text-[#111827]"
            >
              All Comics
            </h2>
          )}

          {bookList.length === 0 ? (
            <div className="rounded-2xl border border-[#e4e7ec] bg-white p-8 text-center sm:p-10">
              <p className="text-base font-semibold text-[#111827]">
                No books in {section.name} yet
              </p>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-[#5f6775]">
                When the admin adds {isComics ? "comics" : "books"} to this
                section, they will appear right here.
              </p>
              <Link
                href="/dashboard"
                className="mt-5 inline-flex items-center justify-center rounded-xl bg-[#1a62f5] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1554d6]"
              >
                Browse other sections
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {bookList.map((book) => (
                <Link
                  key={book.id}
                  href={`/books/${book.id}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#e4e7ec] bg-white p-2 transition hover:-translate-y-1.5 hover:border-[#1a62f5] hover:shadow-lg"
                >
                  <BookCover
                    title={book.title}
                    author={book.author}
                    coverUrl={book.cover_url}
                    className="aspect-[2/3] w-full rounded-xl"
                  />
                  <div className="mt-2.5 px-1 pb-1">
                    <h3 className="truncate text-sm font-bold text-[#111827] group-hover:text-[#1a62f5]">
                      {book.title}
                    </h3>
                    <p className="mt-0.5 truncate text-xs text-[#6b7280]">
                      {book.author}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
