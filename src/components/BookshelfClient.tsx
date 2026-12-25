"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BookCover } from "@/components/BookCover";

export interface ShelfBook {
  book_id: string;
  title: string;
  author: string;
  cover_url: string | null;
  page_count: number | null;
  status: "reading" | "saved" | "completed";
  progress_percent: number;
  current_page: number;
}

interface BookshelfClientProps {
  initialItems: ShelfBook[];
  initialTab?: "reading" | "saved" | "completed";
}

export function BookshelfClient({
  initialItems,
  initialTab = "reading",
}: BookshelfClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"reading" | "saved" | "completed">(
    initialTab
  );
  const [busyId, setBusyId] = useState<string | null>(null);

  const readingItems = initialItems.filter(
    (i) => i.status === "reading" && i.progress_percent < 100
  );
  const savedItems = initialItems.filter((i) => i.status === "saved");
  const finishedItems = initialItems.filter(
    (i) => i.status === "completed" || i.progress_percent === 100
  );

  const visibleItems =
    activeTab === "reading"
      ? readingItems
      : activeTab === "saved"
        ? savedItems
        : finishedItems;

  async function markFinished(item: ShelfBook) {
    setBusyId(item.book_id);
    try {
      await fetch("/api/reading-progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookId: item.book_id,
          status: "completed",
          progressPercent: 100,
          currentPage: item.page_count ?? item.current_page,
        }),
      });
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function startReading(item: ShelfBook) {
    setBusyId(item.book_id);
    try {
      await fetch("/api/reading-progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookId: item.book_id,
          status: "reading",
          progressPercent: Math.max(5, item.progress_percent),
          currentPage: Math.max(1, item.current_page),
        }),
      });
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function removeFromShelf(bookId: string) {
    setBusyId(bookId);
    try {
      await fetch(`/api/reading-progress?bookId=${encodeURIComponent(bookId)}`, {
        method: "DELETE",
      });
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Shelf Tabs */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-white p-3 shadow-sm shadow-[#111e3a]/[0.04]">
        <button
          type="button"
          onClick={() => setActiveTab("reading")}
          className={`cursor-pointer rounded-xl px-4 py-2 text-sm font-semibold transition ${
            activeTab === "reading"
              ? "bg-[#1a62f5] text-white"
              : "text-[#556075] hover:bg-[#f4f7fc]"
          }`}
        >
          Currently Reading ({readingItems.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("saved")}
          className={`cursor-pointer rounded-xl px-4 py-2 text-sm font-semibold transition ${
            activeTab === "saved"
              ? "bg-[#1a62f5] text-white"
              : "text-[#556075] hover:bg-[#f4f7fc]"
          }`}
        >
          Saved &amp; Favourites ({savedItems.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("completed")}
          className={`cursor-pointer rounded-xl px-4 py-2 text-sm font-semibold transition ${
            activeTab === "completed"
              ? "bg-[#1a62f5] text-white"
              : "text-[#556075] hover:bg-[#f4f7fc]"
          }`}
        >
          Finished ({finishedItems.length})
        </button>
      </div>

      {/* Shelf Content */}
      {visibleItems.length === 0 ? (
        <div className="rounded-2xl bg-white p-10 text-center shadow-sm shadow-[#111e3a]/[0.04]">
          <p className="text-base font-bold text-[#111827]">
            {activeTab === "reading"
              ? "No books currently in progress"
              : activeTab === "saved"
                ? "No saved or favourite books yet"
                : "No finished books yet"}
          </p>
          <p className="mt-1.5 text-sm text-[#6b7280]">
            Explore the collection and open any book to start reading or save it
            to your bookshelf.
          </p>
          <Link
            href="/collection"
            className="mt-5 inline-flex items-center justify-center rounded-xl bg-[#1a62f5] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1554d6]"
          >
            Browse Collection
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {visibleItems.map((item) => (
            <div
              key={item.book_id}
              className="flex gap-4 rounded-2xl bg-white p-4 shadow-sm shadow-[#111e3a]/[0.04]"
            >
              <Link href={`/books/${item.book_id}`} className="shrink-0">
                <BookCover
                  title={item.title}
                  author={item.author}
                  coverUrl={item.cover_url}
                  className="h-28 w-20 rounded-xl"
                />
              </Link>

              <div className="flex min-w-0 flex-1 flex-col justify-between">
                <div>
                  <Link
                    href={`/books/${item.book_id}`}
                    className="block truncate text-base font-bold text-[#111827] hover:text-[#1a62f5]"
                  >
                    {item.title}
                  </Link>
                  <p className="truncate text-xs text-[#6b7280]">
                    {item.author}
                  </p>

                  {activeTab === "reading" && (
                    <div className="mt-2.5 space-y-1">
                      <div className="flex items-center justify-between text-xs text-[#6b7280]">
                        <span>
                          {item.page_count
                            ? `Page ${item.current_page} of ${item.page_count}`
                            : `Page ${item.current_page}`}
                        </span>
                        <span className="font-semibold text-[#111827]">
                          {item.progress_percent}%
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-[#e8edf5]">
                        <div
                          className="h-full rounded-full bg-[#1a62f5]"
                          style={{ width: `${item.progress_percent}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  <Link
                    href={`/books/${item.book_id}`}
                    className="rounded-lg bg-[#1a62f5] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1554d6]"
                  >
                    Open Book
                  </Link>
                  {activeTab === "saved" && (
                    <button
                      type="button"
                      onClick={() => startReading(item)}
                      disabled={busyId === item.book_id}
                      className="cursor-pointer rounded-lg border border-[#c7d9ff] bg-[#edf3ff] px-3 py-1.5 text-xs font-semibold text-[#1a62f5] hover:bg-[#dce8ff]"
                    >
                      Start Reading
                    </button>
                  )}
                  {activeTab === "reading" && (
                    <button
                      type="button"
                      onClick={() => markFinished(item)}
                      disabled={busyId === item.book_id}
                      className="cursor-pointer rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                    >
                      Mark Finished
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => removeFromShelf(item.book_id)}
                    disabled={busyId === item.book_id}
                    className="cursor-pointer rounded-lg border border-[#dce2ec] px-3 py-1.5 text-xs font-semibold text-[#556075] hover:bg-red-50 hover:text-red-600"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
