import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { TopBar } from "@/components/TopBar";
import { ProfileForm } from "@/components/ProfileForm";
import { BookCover } from "@/components/BookCover";

export const metadata: Metadata = {
  title: "My Profile — Online Library",
};

export default async function ProfilePage() {
  const profile = await requireUser();
  const supabase = await createClient();

  const { data: progressRows } = await supabase
    .from("reading_progress")
    .select(
      "book_id, progress_percent, last_read_at, books ( title, author, cover_url )"
    )
    .eq("user_id", profile.id)
    .order("last_read_at", { ascending: false });

  const progressList = (progressRows ?? [])
    .map((row) => {
      const bookData = (
        row as {
          book_id: string;
          progress_percent: number;
          books?:
            | { title: string; author: string; cover_url: string | null }
            | { title: string; author: string; cover_url: string | null }[]
            | null;
        }
      ).books;
      const book = Array.isArray(bookData) ? bookData[0] : bookData;
      if (!book) return null;
      return {
        book_id: row.book_id,
        progress_percent: row.progress_percent,
        title: book.title,
        author: book.author,
        cover_url: book.cover_url,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const inProgressCount = progressList.filter(
    (p) => p.progress_percent > 0 && p.progress_percent < 100
  ).length;
  const completedCount = progressList.filter(
    (p) => p.progress_percent === 100
  ).length;

  const initial = (profile.full_name || profile.username || "R")
    .trim()
    .charAt(0)
    .toUpperCase();

  return (
    <div className="min-h-dvh bg-[#f6f6f3] text-[#181c24]">
      <TopBar profile={profile} />
      <main className="mx-auto w-full max-w-4xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        <div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4b70d0] transition hover:underline"
          >
            <span aria-hidden="true">←</span>
            <span>Back to library</span>
          </Link>
        </div>

        {/* Profile Header Card */}
        <section className="flex flex-col gap-4 rounded-2xl border border-[#e2e5eb] bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#181c24] text-xl font-bold text-white">
              {initial}
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-[#181c24] sm:text-2xl">
                {profile.full_name}
              </h1>
              <div className="mt-0.5 flex items-center gap-2">
                <span className="text-sm text-[#5f6775]">
                  @{profile.username}
                </span>
                <span className="rounded bg-[#ebf1ff] px-2 py-0.5 text-xs font-semibold capitalize text-[#3c5fb8]">
                  {profile.role}
                </span>
              </div>
            </div>
          </div>

          <div className="flex gap-6 border-t border-[#eef0f4] pt-4 sm:border-t-0 sm:pt-0">
            <div>
              <p className="text-lg font-bold text-[#181c24]">
                {inProgressCount}
              </p>
              <p className="text-xs text-[#5f6775]">In progress</p>
            </div>
            <div>
              <p className="text-lg font-bold text-[#181c24]">
                {completedCount}
              </p>
              <p className="text-xs text-[#5f6775]">Completed</p>
            </div>
          </div>
        </section>

        {/* Edit Profile Form */}
        <section className="rounded-2xl border border-[#e2e5eb] bg-white p-6">
          <h2 className="mb-4 text-base font-bold text-[#181c24]">
            Account details
          </h2>
          <ProfileForm
            initialFullName={profile.full_name}
            username={profile.username}
            role={profile.role}
          />
        </section>

        {/* Reading History */}
        <section className="rounded-2xl border border-[#e2e5eb] bg-white p-6">
          <h2 className="mb-4 text-base font-bold text-[#181c24]">
            Your reading progress
          </h2>
          {progressList.length === 0 ? (
            <p className="text-sm text-[#5f6775]">
              You haven&apos;t started reading any books yet.
            </p>
          ) : (
            <div className="grid gap-3.5 sm:grid-cols-2">
              {progressList.map((item) => (
                <Link
                  key={item.book_id}
                  href={`/books/${item.book_id}`}
                  className="group flex gap-3.5 rounded-xl border border-[#e2e5eb] bg-[#fafaf8] p-3.5 transition hover:border-[#4b70d0] hover:bg-white"
                >
                  <BookCover
                    title={item.title}
                    author={item.author}
                    coverUrl={item.cover_url}
                    className="h-20 w-14 shrink-0 rounded"
                  />
                  <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
                    <div>
                      <p className="truncate text-sm font-semibold text-[#181c24] group-hover:text-[#4b70d0]">
                        {item.title}
                      </p>
                      <p className="truncate text-xs text-[#5f6775]">
                        {item.author}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs text-[#5f6775]">
                        <span>Progress</span>
                        <span className="font-semibold text-[#181c24]">
                          {item.progress_percent}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#e6eaf0]">
                        <div
                          className="h-full rounded-full bg-[#4b70d0]"
                          style={{ width: `${item.progress_percent}%` }}
                        />
                      </div>
                    </div>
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
