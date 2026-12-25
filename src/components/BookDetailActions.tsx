"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

interface BookDetailActionsProps {
  bookId: string;
  bookTitle: string;
  bookContent: string | null;
  pdfUrl: string | null;
  pageCount: number | null;
  initialStatus: "reading" | "saved" | "completed" | null;
  initialProgress: number;
  initialPage: number;
}

export function BookDetailActions({
  bookId,
  bookTitle,
  bookContent,
  pdfUrl,
  pageCount,
  initialStatus,
  initialProgress,
  initialPage,
}: BookDetailActionsProps) {
  const router = useRouter();
  const [readerOpen, setReaderOpen] = useState(false);
  const [status, setStatus] = useState<"reading" | "saved" | "completed" | null>(
    initialStatus
  );
  const [progress, setProgress] = useState(initialProgress);
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  async function saveState(
    nextStatus: "reading" | "saved" | "completed",
    nextPercent: number,
    nextPage: number,
    message: string
  ) {
    setIsSaving(true);
    setNotice(null);
    try {
      const response = await fetch("/api/reading-progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookId,
          status: nextStatus,
          progressPercent: nextPercent,
          currentPage: nextPage,
        }),
      });
      if (response.ok) {
        setStatus(nextStatus);
        setProgress(nextPercent);
        setCurrentPage(nextPage);
        setNotice(message);
        router.refresh();
      }
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => {
            setReaderOpen((prev) => !prev);
            if (!status || status === "saved") {
              void saveState(
                "reading",
                Math.max(5, progress),
                Math.max(1, currentPage),
                "Added to Currently Reading."
              );
            }
          }}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#1a62f5] px-6 py-3 text-sm font-semibold text-white shadow-sm shadow-[#1a62f5]/30 transition hover:bg-[#1554d6]"
        >
          <span>{readerOpen ? "Close Reader" : "Read full book"}</span>
        </button>

        <button
          type="button"
          disabled={isSaving}
          onClick={() =>
            saveState("saved", progress, currentPage, "Saved to My Bookshelf.")
          }
          className="cursor-pointer rounded-xl border border-[#dce2ec] bg-white px-4 py-3 text-sm font-semibold text-[#111827] transition hover:border-[#1a62f5] hover:text-[#1a62f5] disabled:opacity-60"
        >
          {status === "saved" ? "Saved in Bookshelf" : "Save for later"}
        </button>

        <button
          type="button"
          disabled={isSaving}
          onClick={() =>
            saveState(
              "completed",
              100,
              pageCount ?? currentPage,
              "Marked as finished!"
            )
          }
          className="cursor-pointer rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-60"
        >
          {status === "completed" ? "Finished ✓" : "Mark Finished"}
        </button>
      </div>

      {notice && (
        <p
          role="status"
          className="rounded-xl border border-[#d6e4ff] bg-[#edf3ff] px-4 py-2.5 text-xs font-medium text-[#1e40af]"
        >
          {notice}
        </p>
      )}

      {/* Built-in Reader & Progress Tracker */}
      {readerOpen && (
        <div className="space-y-4 rounded-2xl border border-[#dce2ec] bg-[#fafbfe] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e8edf5] pb-3">
            <h2 className="text-base font-bold text-[#111827]">
              Reading: {bookTitle}
            </h2>
            <span className="rounded-full bg-[#edf3ff] px-2.5 py-0.5 text-xs font-semibold text-[#1a62f5]">
              {progress}% complete
            </span>
          </div>

          {pdfUrl ? (
            <div className="space-y-3">
              <div className="flex items-center justify-end">
                <a
                  href={pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-[#1a62f5] hover:underline"
                >
                  Open PDF in new tab ↗
                </a>
              </div>
              <iframe
                src={pdfUrl}
                title={`${bookTitle} PDF`}
                className="h-[680px] w-full rounded-xl border border-[#dce2ec] bg-white"
              />
            </div>
          ) : bookContent ? (
            <div className="max-h-[420px] overflow-y-auto whitespace-pre-wrap rounded-xl border border-[#e8edf5] bg-white p-5 text-sm leading-7 text-[#1f2937]">
              {bookContent}
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-[#d8e0ee] bg-white p-4 text-sm text-[#6b7280]">
              No PDF or text has been uploaded for &ldquo;{bookTitle}&rdquo;
              yet. You can still track your page and reading progress below.
            </p>
          )}

          {/* Update Progress Controls */}
          <div className="grid gap-3 sm:grid-cols-[1fr_120px_auto] sm:items-end">
            <div>
              <label
                htmlFor="reader-progress"
                className="mb-1 block text-xs font-semibold text-[#374151]"
              >
                Progress ({progress}%)
              </label>
              <input
                id="reader-progress"
                type="range"
                min={0}
                max={100}
                value={progress}
                onChange={(e) => {
                  const pct = Number(e.target.value);
                  setProgress(pct);
                  if (pageCount) {
                    setCurrentPage(Math.round((pct / 100) * pageCount));
                  }
                }}
                className="w-full accent-[#1a62f5]"
              />
            </div>

            <div>
              <label
                htmlFor="reader-page"
                className="mb-1 block text-xs font-semibold text-[#374151]"
              >
                Page {pageCount ? `/ ${pageCount}` : ""}
              </label>
              <input
                id="reader-page"
                type="number"
                min={0}
                max={pageCount ?? undefined}
                value={currentPage}
                onChange={(e) => setCurrentPage(Math.max(0, Number(e.target.value)))}
                className="w-full rounded-lg border border-[#dce2ec] bg-white px-3 py-1.5 text-sm text-[#111827]"
              />
            </div>

            <button
              type="button"
              disabled={isSaving}
              onClick={() =>
                saveState(
                  progress >= 100 ? "completed" : "reading",
                  progress,
                  currentPage,
                  "Reading progress saved."
                )
              }
              className="cursor-pointer rounded-lg bg-[#1a62f5] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1554d6] disabled:opacity-60"
            >
              {isSaving ? "Saving..." : "Save Progress"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
