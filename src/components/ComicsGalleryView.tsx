"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { UserProfile } from "@/lib/auth/session";

export interface ComicAlbum {
  id: string;
  title: string;
  author: string;
  cover_url: string | null;
  published_year: number | null;
}

interface ComicsGalleryViewProps {
  profile: UserProfile;
  albums: ComicAlbum[];
}

// Classic bande-dessinee spine stripe colours used only when a real comic has no cover_url yet
const SPINE_COLOURS = [
  "#d92b2b",
  "#187dac",
  "#e09f24",
  "#2f855a",
  "#6b46c1",
  "#c05621",
];

type ComicsTab = "albums" | "chronological" | "a_to_z";

export function ComicsGalleryView({
  profile,
  albums,
}: ComicsGalleryViewProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<ComicsTab>("albums");
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const displayedAlbums = [...albums].sort((a, b) => {
    if (activeTab === "chronological") {
      return (a.published_year ?? 9999) - (b.published_year ?? 9999);
    }
    if (activeTab === "a_to_z") {
      return a.title.localeCompare(b.title);
    }
    return 0;
  });

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <div className="min-h-dvh bg-white text-[#1a1a1a]">
      {/* 1. Slim Black Top Bar (matching Tintin network strip) */}
      <div className="bg-black text-white">
        <div className="mx-auto flex max-w-[1065px] items-center justify-between px-4 py-2 text-[11px] font-medium uppercase tracking-[0.12em]">
          <div className="flex items-center gap-5">
            <Link
              href="/dashboard"
              className="text-white/75 transition hover:text-white"
            >
              Online Library
            </Link>
            <Link
              href="/sections/comics"
              className="text-white/75 transition hover:text-white"
            >
              Comics
            </Link>
            <span className="relative text-white">
              Tintin
              <span
                className="absolute -bottom-2 left-1/2 h-0 w-0 -translate-x-1/2 border-x-[5px] border-b-[5px] border-x-transparent border-b-[#f7f6f2]"
                aria-hidden="true"
              />
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/profile"
              className="text-white/75 transition hover:text-white"
            >
              {profile.username}
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="cursor-pointer uppercase text-white/75 transition hover:text-white disabled:opacity-50"
            >
              {isLoggingOut ? "..." : "Logout"}
            </button>
          </div>
        </div>
      </div>

      {/* 2. Warm Off-White Brand Bar + Sticky 5-Tab Nav Strip */}
      <header className="sticky top-0 z-30 border-b border-[#e5e5e5] bg-[#f7f6f2]">
        <div className="mx-auto max-w-[1065px] px-4">
          {/* Brand Row */}
          <div className="flex items-center justify-between py-3">
            <Link
              href="/sections/comics/tintin"
              className="inline-flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#187dac]"
            >
              <Image
                src="/images/tintin-logo.png"
                alt="Tintin and Snowy logo"
                width={89}
                height={75}
                priority
                className="h-11 w-auto object-contain"
              />
              <span className="text-lg font-bold tracking-[0.06em] uppercase text-[#1a1a1a]">
                TINTIN <span className="font-normal text-[#187dac]">COMICS</span>
              </span>
            </Link>

            <div className="flex items-center gap-3">
              <Link
                href="/sections/comics"
                className="text-xs font-medium text-[#555555] transition hover:text-[#187dac]"
              >
                ← Back to Comics
              </Link>
              {profile.role === "admin" && (
                <Link
                  href="/admin"
                  className="rounded border border-[#187dac] px-2.5 py-1 text-xs font-medium text-[#187dac] transition hover:bg-[#187dac] hover:text-white"
                >
                  Admin
                </Link>
              )}
            </div>
          </div>

          {/* Clean Tab Navigation with Tintin Blue Active Underline */}
          <nav
            aria-label="Comics navigation"
            className="-mb-px flex items-center gap-6 overflow-x-auto sm:gap-10"
          >
            <button
              type="button"
              onClick={() => setActiveTab("albums")}
              className={`shrink-0 cursor-pointer border-b-2 pb-3 pt-1 text-sm transition ${
                activeTab === "albums"
                  ? "border-[#187dac] font-medium text-[#1a1a1a]"
                  : "border-transparent text-[#555555] hover:text-[#1a1a1a]"
              }`}
            >
              Albums
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("chronological")}
              className={`shrink-0 cursor-pointer border-b-2 pb-3 pt-1 text-sm transition ${
                activeTab === "chronological"
                  ? "border-[#187dac] font-medium text-[#1a1a1a]"
                  : "border-transparent text-[#555555] hover:text-[#1a1a1a]"
              }`}
            >
              Chronological
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("a_to_z")}
              className={`shrink-0 cursor-pointer border-b-2 pb-3 pt-1 text-sm transition ${
                activeTab === "a_to_z"
                  ? "border-[#187dac] font-medium text-[#1a1a1a]"
                  : "border-transparent text-[#555555] hover:text-[#1a1a1a]"
              }`}
            >
              A–Z
            </button>
            <Link
              href="/sections/comics/tintin/characters"
              className="shrink-0 border-b-2 border-transparent pb-3 pt-1 text-sm text-[#555555] transition hover:text-[#1a1a1a]"
            >
              Characters
            </Link>
            <Link
              href="/sections/comics"
              className="shrink-0 border-b-2 border-transparent pb-3 pt-1 text-sm text-[#555555] transition hover:text-[#1a1a1a]"
            >
              All Comics
            </Link>
          </nav>
        </div>
      </header>

      {/* 3. Main Pure-White Editorial Content */}
      <main className="mx-auto max-w-[1065px] px-4 py-8 sm:py-10">
        {/* Centered Tintin & Snowy Banner Section */}
        <section className="mb-10 flex flex-col items-center border-b border-[#eeeeee] pb-10 text-center">
          <div className="relative mx-auto w-56 sm:w-64 md:w-72">
            <Image
              src="/images/comics-banner.jpg"
              alt="Tintin and Snowy running"
              width={513}
              height={444}
              priority
              className="h-auto w-full object-contain"
            />
          </div>

          <h1 className="mt-5 text-2xl font-normal tracking-tight text-[#1a1a1a] sm:text-3xl">
            The Adventures of Tintin
          </h1>

          <p className="mx-auto mt-3.5 max-w-2xl text-sm leading-relaxed text-[#707070] sm:text-[15px]">
            The Adventures of Tintin were a veritable initiation into geography
            for entire generations. At a time when television didn&apos;t exist,
            the international expeditions undertaken by the young reporter
            opened young people&apos;s eyes to countries, cultures, landscapes
            and natural phenomena — revealing a world full of wonder, danger and
            excitement.
          </p>
        </section>

        {/* 4. Signature 6-Column Sharp-Cornered 3:4 Album Cover Grid */}
        {displayedAlbums.length === 0 ? (
          <section aria-label="Empty comics gallery" className="space-y-6">
            <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {[0, 1, 2, 3, 4, 5].map((slot) => (
                <div
                  key={slot}
                  className="relative flex aspect-[3/4] flex-col items-center justify-center border border-[#e6e6e6] bg-[#fafaf8] p-3 text-center"
                >
                  <div
                    className="absolute inset-y-0 left-0 w-1.5 bg-[#e0e0dc]"
                    aria-hidden="true"
                  />
                  <span className="text-xs text-[#8a8a8a]">
                    {slot === 0 ? "No albums yet" : ""}
                  </span>
                </div>
              ))}
            </div>
            <p className="text-sm text-[#666666]">
              No comic albums have been added yet. When the admin adds comics to
              the library, their sharp-framed 3:4 covers will appear in this
              gallery.
            </p>
          </section>
        ) : (
          <section aria-label="Comic albums grid">
            <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {displayedAlbums.map((album, index) => {
                const spineColor = SPINE_COLOURS[index % SPINE_COLOURS.length];
                return (
                  <Link
                    key={album.id}
                    href={`/books/${album.id}`}
                    title={`${album.title} — ${album.author}`}
                    className="group relative block aspect-[3/4] w-full overflow-hidden bg-[#f5f5f3] transition-transform duration-200 ease-out hover:z-20 hover:scale-[1.07] hover:shadow-xl hover:shadow-black/15 focus-visible:z-20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#187dac]"
                  >
                    {album.cover_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={album.cover_url}
                        alt={`${album.title} by ${album.author}`}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      /* Crisp European comic-album fallback when no cover_url exists yet */
                      <div className="relative flex h-full w-full flex-col justify-between bg-[#fcfbf7] p-3.5 pl-5 text-[#1a1a1a] border border-[#e5e3dc]">
                        <div
                          className="absolute inset-y-0 left-0 w-2"
                          style={{ backgroundColor: spineColor }}
                          aria-hidden="true"
                        />
                        <div>
                          <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#777777]">
                            Online Comics
                          </p>
                          <p className="mt-1.5 line-clamp-3 text-xs font-bold uppercase leading-snug tracking-tight text-[#1a1a1a]">
                            {album.title}
                          </p>
                        </div>
                        <p className="truncate text-[10px] text-[#666666]">
                          {album.author}
                        </p>
                      </div>
                    )}
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* Bottom Clean Index Rows (matching Tintin's simple + series rows) */}
        <section className="mt-14 border-t border-[#e5e5e5] pt-6">
          <div className="divide-y divide-[#eeeeee]">
            <Link
              href="/sections/detective"
              className="flex items-center justify-between py-3.5 text-sm text-[#333333] transition hover:text-[#187dac]"
            >
              <span>Explore Detective Mysteries</span>
              <span className="text-lg leading-none text-[#187dac]" aria-hidden="true">
                +
              </span>
            </Link>
            <Link
              href="/sections/funny"
              className="flex items-center justify-between py-3.5 text-sm text-[#333333] transition hover:text-[#187dac]"
            >
              <span>Explore Funny Stories</span>
              <span className="text-lg leading-none text-[#187dac]" aria-hidden="true">
                +
              </span>
            </Link>
            <Link
              href="/dashboard"
              className="flex items-center justify-between py-3.5 text-sm text-[#333333] transition hover:text-[#187dac]"
            >
              <span>Return to Main Library Dashboard</span>
              <span className="text-lg leading-none text-[#187dac]" aria-hidden="true">
                +
              </span>
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
