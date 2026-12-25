"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export interface BookRequestItem {
  id: string;
  title: string;
  author: string;
  category: string;
  notes: string;
  status: "pending" | "approved" | "added" | "declined";
  created_at: string;
}

interface RequestBookClientProps {
  categories: string[];
  initialRequests: BookRequestItem[];
}

const STATUS_STYLES: Record<BookRequestItem["status"], string> = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  approved: "bg-[#edf3ff] text-[#1a62f5] border-[#c7d9ff]",
  added: "bg-emerald-50 text-emerald-700 border-emerald-200",
  declined: "bg-red-50 text-red-700 border-red-200",
};

export function RequestBookClient({
  categories,
  initialRequests,
}: RequestBookClientProps) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [category, setCategory] = useState(categories[0] ?? "General");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (!title.trim()) {
      setError("Please enter the book title.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/book-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          author: author.trim(),
          category,
          notes: notes.trim(),
        }),
      });
      const data = (await response.json()) as { ok?: boolean; error?: string };

      if (!response.ok || !data.ok) {
        setError(data.error ?? "Could not submit your request.");
        return;
      }

      setTitle("");
      setAuthor("");
      setNotes("");
      setSuccess("Your book request has been sent to the admin.");
      router.refresh();
    } catch {
      setError("Unable to reach the server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
      {/* Request Form */}
      <section className="rounded-2xl bg-white p-5 shadow-sm shadow-[#111e3a]/[0.04] sm:p-6">
        <h2 className="text-base font-bold text-[#111827] sm:text-lg">
          Request a New Book
        </h2>
        <p className="mt-1 text-xs text-[#6b7280]">
          Can&apos;t find a book or comic in our library? Ask the admin to add
          it.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
            >
              {error}
            </div>
          )}
          {success && (
            <div
              role="status"
              className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800"
            >
              {success}
            </div>
          )}

          <div>
            <label
              htmlFor="req-title"
              className="mb-1.5 block text-xs font-semibold text-[#374151]"
            >
              Book Title *
            </label>
            <input
              id="req-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. The Secret of the Unicorn"
              className="w-full rounded-xl border border-[#dce2ec] bg-[#f8fafd] px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#1a62f5] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="req-author"
              className="mb-1.5 block text-xs font-semibold text-[#374151]"
            >
              Author (optional)
            </label>
            <input
              id="req-author"
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="e.g. Hergé"
              className="w-full rounded-xl border border-[#dce2ec] bg-[#f8fafd] px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#1a62f5] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="req-category"
              className="mb-1.5 block text-xs font-semibold text-[#374151]"
            >
              Category
            </label>
            <select
              id="req-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full cursor-pointer rounded-xl border border-[#dce2ec] bg-[#f8fafd] px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#1a62f5] focus:bg-white focus:outline-none"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="req-notes"
              className="mb-1.5 block text-xs font-semibold text-[#374151]"
            >
              Notes (optional)
            </label>
            <textarea
              id="req-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Edition, language, or why you'd like to read it..."
              className="w-full rounded-xl border border-[#dce2ec] bg-[#f8fafd] px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#1a62f5] focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full cursor-pointer rounded-xl bg-[#1a62f5] px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#1a62f5]/30 transition hover:bg-[#1554d6] disabled:opacity-60"
          >
            {isSubmitting ? "Submitting..." : "Submit Request"}
          </button>
        </form>
      </section>

      {/* User's Submitted Requests */}
      <section className="rounded-2xl bg-white p-5 shadow-sm shadow-[#111e3a]/[0.04] sm:p-6">
        <h2 className="text-base font-bold text-[#111827] sm:text-lg">
          Your Requests ({initialRequests.length})
        </h2>
        <p className="mt-1 text-xs text-[#6b7280]">
          Track the status of books you have requested.
        </p>

        {initialRequests.length === 0 ? (
          <div className="mt-5 rounded-xl border border-dashed border-[#d8e0ee] bg-[#f8fafd] p-8 text-center">
            <p className="text-sm font-semibold text-[#111827]">
              No requests yet
            </p>
            <p className="mt-1 text-xs text-[#6b7280]">
              Submit a book title on the left and it will appear here.
            </p>
          </div>
        ) : (
          <ul className="mt-5 divide-y divide-[#eef1f6]">
            {initialRequests.map((req) => (
              <li key={req.id} className="py-3.5 first:pt-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[#111827]">
                      {req.title}
                    </p>
                    {req.author && (
                      <p className="text-xs text-[#6b7280]">by {req.author}</p>
                    )}
                    <p className="mt-1 text-[11px] font-medium text-[#7b8499]">
                      {req.category}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${STATUS_STYLES[req.status]}`}
                  >
                    {req.status}
                  </span>
                </div>
                {req.notes && (
                  <p className="mt-1.5 text-xs text-[#556075]">{req.notes}</p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
