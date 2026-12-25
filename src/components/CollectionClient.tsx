"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BookCover } from "@/components/BookCover";

export interface CollectionBook {
  id: string;
  title: string;
  author: string;
  cover_url: string | null;
  section_id: string;
  section_name: string;
  published_year: number | null;
  read_count: number;
  rating: number | null;
  created_at: string;
  mood_ids: string[];
}

interface CollectionClientProps {
  books: CollectionBook[];
  sections: { id: string; name: string }[];
  moods: { id: string; name: string }[];
  initialSavedIds: string[];
}

type SortKey = "newest" | "most_read" | "top_rated" | "title_az";

export function CollectionClient({
  books,
  sections,
  moods,
  initialSavedIds,
}: CollectionClientProps) {
  const [search, setSearch] = useState("");
  const [sectionId, setSectionId] = useState("all");
  const [moodId, setMoodId] = useState("all");
  const [sortBy, setSortBy] = useState<SortKey>("newest");
  const [savedIds, setSavedIds] = useState<Set<string>>(
    () => new Set(initialSavedIds)
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = books.filter((b) => {
      if (sectionId !== "all" && b.section_id !== sectionId) return false;
      if (moodId !== "all" && !b.mood_ids.includes(moodId)) return false;
      if (q) {
        if (
          !b.title.toLowerCase().includes(q) &&
          !b.author.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case "most_read":
          return b.read_count - a.read_count;
        case "top_rated":
          return (b.rating ?? -1) - (a.rating ?? -1);
        case "title_az":
          return a.title.localeCompare(b.title);
        default:
          return b.created_at.localeCompare(a.created_at);
      }
    });
  }, [books, search, sectionId, moodId, sortBy]);

  async function toggleSave(event: React.MouseEvent, bookId: string) {
    event.preventDefault();
    event.stopPropagation();

    const isSaved = savedIds.has(bookId);
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (isSaved) next.delete(bookId);
      else next.add(bookId);
      return next;
    });

    if (isSaved) {
      await fetch(`/api/reading-progress?bookId=${encodeURIComponent(bookId)}`, {
        method: "DELETE",
      });
    } else {
      await fetch("/api/reading-progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookId,
          status: "saved",
          progressPercent: 0,
          currentPage: 0,
        }),
      });
    }
  }

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <section className="rounded-2xl bg-white p-4 shadow-sm shadow-[#111e3a]/[0.04] sm:p-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title or author..."
            className="w-full rounded-xl border border-[#dce2ec] bg-[#f8fafd] px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#1a62f5] focus:bg-white focus:outline-none"
          />

          <select
            aria-label="Filter by category"
            value={sectionId}
            onChange={(e) => setSectionId(e.target.value)}
            className="w-full cursor-pointer rounded-xl border border-[#dce2ec] bg-[#f8fafd] px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#1a62f5] focus:bg-white focus:outline-none"
          >
            <option value="all">All Categories</option>
            {sections.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by mood"
            value={moodId}
            onChange={(e) => setMoodId(e.target.value)}
            className="w-full cursor-pointer rounded-xl border border-[#dce2ec] bg-[#f8fafd] px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#1a62f5] focus:bg-white focus:outline-none"
          >
            <option value="all">All Moods</option>
            {moods.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort books"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            className="w-full cursor-pointer rounded-xl border border-[#dce2ec] bg-[#f8fafd] px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#1a62f5] focus:bg-white focus:outline-none"
          >
            <option value="newest">Sort: Newest</option>
            <option value="most_read">Sort: Most Read</option>
            <option value="top_rated">Sort: Top Rated</option>
            <option value="title_az">Sort: A–Z</option>
          </select>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-[#6b7280]">
          <span>
            Showing <strong className="text-[#111827]">{filtered.length}</strong>{" "}
            {filtered.length === 1 ? "book" : "books"}
          </span>
          {(search || sectionId !== "all" || moodId !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setSectionId("all");
                setMoodId("all");
              }}
              className="cursor-pointer font-semibold text-[#1a62f5] hover:underline"
            >
              Reset filters
            </button>
          )}
        </div>
      </section>

      {/* Books Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white p-10 text-center shadow-sm shadow-[#111e3a]/[0.04]">
          <p className="text-base font-bold text-[#111827]">
            {books.length === 0
              ? "No books in the collection yet"
              : "No books match your filters"}
          </p>
          <p className="mt-1.5 text-sm text-[#6b7280]">
            {books.length === 0
              ? "Books added by the admin will appear here."
              : "Try another category, mood, or search term."}
          </p>
          <Link
            href="/request-book"
            className="mt-5 inline-flex items-center justify-center rounded-xl bg-[#1a62f5] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1554d6]"
          >
            Request a Book
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {filtered.map((book) => {
            const isSaved = savedIds.has(book.id);
            return (
              <Link
                key={book.id}
                href={`/books/${book.id}`}
                className="group relative flex flex-col rounded-2xl bg-white p-2 shadow-sm shadow-[#111e3a]/[0.04] transition-all duration-200 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-[#111e3a]/12"
              >
                <div className="relative overflow-hidden rounded-xl">
                  <BookCover
                    title={book.title}
                    author={book.author}
                    coverUrl={book.cover_url}
                    className="aspect-[2/3] w-full"
                  />
                  <div className="absolute inset-x-2 top-2 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={(e) => toggleSave(e, book.id)}
                      aria-label={isSaved ? "Remove from saved" : "Save book"}
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-[#111827]/70 text-white transition hover:scale-110"
                    >
                      <svg
                        className={`h-3.5 w-3.5 ${
                          isSaved ? "fill-red-500 text-red-500" : "fill-none"
                        }`}
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                      </svg>
                    </button>
                    {book.rating !== null && (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-[#111827]/70 px-2 py-0.5 text-[11px] font-semibold text-white">
                        <span className="text-amber-400">★</span>
                        {book.rating.toFixed(1)}
                      </span>
                    )}
                  </div>
                </div>
                <div className="mt-2.5 px-1 pb-1">
                  <p className="truncate text-sm font-bold text-[#111827] group-hover:text-[#1a62f5]">
                    {book.title}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-[#6b7280]">
                    {book.author}
                  </p>
                  <span className="mt-1.5 inline-block rounded-full bg-[#edf3ff] px-2 py-0.5 text-[10px] font-semibold text-[#1a62f5]">
                    {book.section_name}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
