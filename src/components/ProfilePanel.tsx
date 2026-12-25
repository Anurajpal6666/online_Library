import Link from "next/link";
import { BookCover } from "@/components/BookCover";

export interface ContinueReadingBook {
  book_id: string;
  title: string;
  author: string;
  cover_url: string | null;
  current_page: number;
  page_count: number | null;
  progress_percent: number;
}

export interface ReadingStats {
  booksRead: number;
  currentlyReading: number;
  savedForLater: number;
}

interface ProfilePanelProps {
  fullName: string;
  username: string;
  avatarUrl: string | null;
  stats: ReadingStats;
  continueReading: ContinueReadingBook[];
}

// Compute reader level badge from total completed books
function getReaderLevel(booksRead: number): "Newbie" | "Reader" | "Bookworm" {
  if (booksRead >= 20) return "Bookworm";
  if (booksRead >= 5) return "Reader";
  return "Newbie";
}

// Build 1-2 character initials fallback when the user has no profile photo
function getInitials(fullName: string, username: string): string {
  const source = (fullName || username || "R").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function ProfilePanel({
  fullName,
  username,
  avatarUrl,
  stats,
  continueReading,
}: ProfilePanelProps) {
  const level = getReaderLevel(stats.booksRead);
  const initials = getInitials(fullName, username);

  // Half-circle SVG gauge geometry (radius 70 -> semicircle arc length = pi * 70)
  const radius = 70;
  const arcLength = Math.PI * radius;
  const total =
    stats.booksRead + stats.currentlyReading + stats.savedForLater;

  const readLen = total > 0 ? (stats.booksRead / total) * arcLength : 0;
  const readingLen =
    total > 0 ? (stats.currentlyReading / total) * arcLength : 0;
  const savedLen = total > 0 ? (stats.savedForLater / total) * arcLength : 0;

  return (
    <aside
      aria-label="User profile and reading summary"
      className="space-y-5"
    >
      {/* 1. User Photo, Name, Reader Level Badge, and View My Profile Button */}
      <section className="rounded-2xl border border-[#e4e7ec] bg-white p-5">
        <div className="flex flex-col items-center text-center">
          {/* Profile photo with automatic initials fallback */}
          <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border-2 border-[#e4e7ec] bg-[#4b70d0] text-lg font-bold text-white">
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarUrl}
                alt={fullName}
                className="h-full w-full object-cover"
              />
            ) : (
              <span>{initials}</span>
            )}
          </div>

          <h2 className="mt-3 text-base font-bold text-[#181c24]">
            {fullName}
          </h2>
          <p className="text-xs text-[#6b7280]">@{username}</p>

          {/* Green reader level badge: Newbie -> Reader (5+) -> Bookworm (20+) */}
          <span className="mt-2.5 inline-flex items-center rounded-full bg-[#e6f6ee] px-3 py-1 text-xs font-semibold text-[#157a4b]">
            {level}
          </span>

          {/* Direct link to the full profile page */}
          <Link
            href="/profile"
            className="mt-4 block w-full rounded-xl bg-[#4b70d0] px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-[#3c5fb8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4b70d0]"
          >
            View My Profile
          </Link>
        </div>
      </section>

      {/* 2. My Statistics: Half-Circle Chart (starts at 0 for new users) */}
      <section className="rounded-2xl border border-[#e4e7ec] bg-white p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#181c24]">My Statistics</h3>
          <span className="rounded-full bg-[#e6f6ee] px-2.5 py-0.5 text-[11px] font-semibold text-[#157a4b]">
            {total} total
          </span>
        </div>

        {/* SVG semicircle chart */}
        <div className="relative mx-auto mt-3 flex max-w-[200px] flex-col items-center">
          <svg
            viewBox="0 0 180 102"
            className="w-full overflow-visible"
            role="img"
            aria-label={`Books read: ${stats.booksRead}, Currently reading: ${stats.currentlyReading}, Saved for later: ${stats.savedForLater}`}
          >
            {/* Background semicircle track */}
            <path
              d="M 20 90 A 70 70 0 0 1 160 90"
              fill="none"
              stroke="#edf0f5"
              strokeWidth="14"
              strokeLinecap="round"
            />

            {/* Segment 1: Books Read (green) */}
            {readLen > 0 && (
              <path
                d="M 20 90 A 70 70 0 0 1 160 90"
                fill="none"
                stroke="#16a34a"
                strokeWidth="14"
                strokeDasharray={`${readLen} ${arcLength}`}
                strokeDashoffset={0}
              />
            )}

            {/* Segment 2: Currently Reading (blue) */}
            {readingLen > 0 && (
              <path
                d="M 20 90 A 70 70 0 0 1 160 90"
                fill="none"
                stroke="#4b70d0"
                strokeWidth="14"
                strokeDasharray={`${readingLen} ${arcLength}`}
                strokeDashoffset={-readLen}
              />
            )}

            {/* Segment 3: Saved for Later (slate) */}
            {savedLen > 0 && (
              <path
                d="M 20 90 A 70 70 0 0 1 160 90"
                fill="none"
                stroke="#94a3b8"
                strokeWidth="14"
                strokeDasharray={`${savedLen} ${arcLength}`}
                strokeDashoffset={-(readLen + readingLen)}
              />
            )}
          </svg>

          {/* Centered count inside the half-circle */}
          <div className="-mt-10 text-center">
            <p className="text-2xl font-bold leading-none text-[#181c24]">
              {stats.booksRead}
            </p>
            <p className="mt-1 text-[11px] font-medium text-[#6b7280]">
              Books read
            </p>
          </div>
        </div>

        {/* 3-stat legend starting at 0 */}
        <div className="mt-5 grid grid-cols-3 gap-2 border-t border-[#eef0f4] pt-4 text-center">
          <div>
            <div className="flex items-center justify-center gap-1">
              <span
                className="h-2 w-2 rounded-full bg-[#16a34a]"
                aria-hidden="true"
              />
              <span className="text-sm font-bold text-[#181c24]">
                {stats.booksRead}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-[#6b7280]">Read</p>
          </div>

          <div>
            <div className="flex items-center justify-center gap-1">
              <span
                className="h-2 w-2 rounded-full bg-[#4b70d0]"
                aria-hidden="true"
              />
              <span className="text-sm font-bold text-[#181c24]">
                {stats.currentlyReading}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-[#6b7280]">Reading</p>
          </div>

          <div>
            <div className="flex items-center justify-center gap-1">
              <span
                className="h-2 w-2 rounded-full bg-[#94a3b8]"
                aria-hidden="true"
              />
              <span className="text-sm font-bold text-[#181c24]">
                {stats.savedForLater}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-[#6b7280]">Saved</p>
          </div>
        </div>
      </section>

      {/* 3. Continue Reading: Real Unfinished Books or Empty Placeholder */}
      <section className="rounded-2xl border border-[#e4e7ec] bg-white p-5">
        <div className="mb-3.5 flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#181c24]">Continue Reading</h3>
          {continueReading.length > 0 && (
            <span className="rounded-full bg-[#e6f6ee] px-2 py-0.5 text-[11px] font-semibold text-[#157a4b]">
              {continueReading.length}
            </span>
          )}
        </div>

        {continueReading.length === 0 ? (
          <div className="flex items-center gap-3.5 rounded-xl border border-dashed border-[#d5dbe5] bg-[#f8f9fb] p-3.5">
            <div
              className="flex h-16 w-12 shrink-0 items-center justify-center rounded-md border border-[#e4e7ec] bg-white text-[#9aa3b2]"
              aria-hidden="true"
            >
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              </svg>
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#181c24]">
                No books read yet
              </p>
              <p className="mt-0.5 text-xs text-[#6b7280]">
                Open a book to track your page and progress here.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {continueReading.map((item) => (
              <Link
                key={item.book_id}
                href={`/books/${item.book_id}`}
                className="group flex gap-3 rounded-xl border border-[#eef0f4] bg-[#f8f9fb] p-2.5 transition hover:border-[#4b70d0] hover:bg-white"
              >
                <BookCover
                  title={item.title}
                  author={item.author}
                  coverUrl={item.cover_url}
                  className="h-16 w-12 shrink-0 rounded-md"
                />
                <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
                  <div>
                    <p className="truncate text-sm font-semibold text-[#181c24] group-hover:text-[#4b70d0]">
                      {item.title}
                    </p>
                    <p className="text-xs text-[#6b7280]">
                      {item.page_count
                        ? `Page ${item.current_page} of ${item.page_count}`
                        : `Page ${item.current_page}`}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#e4e7ec]">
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
    </aside>
  );
}
