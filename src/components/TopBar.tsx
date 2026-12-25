"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { LibraryLogo } from "@/components/LibraryLogo";
import { createClient } from "@/lib/supabase/client";
import type { UserProfile } from "@/lib/auth/session";

interface SearchResult {
  id: string;
  title: string;
  author: string;
  cover_url: string | null;
}

interface TopBarProps {
  profile: UserProfile;
}

function getInitials(fullName: string, username: string): string {
  const source = (fullName || username || "R").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function TopBar({ profile }: TopBarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const notificationRef = useRef<HTMLDivElement>(null);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      const target = event.target as Node;
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(target)
      ) {
        setShowDropdown(false);
      }
      if (
        notificationRef.current &&
        !notificationRef.current.contains(target)
      ) {
        setShowNotifications(false);
      }
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(target)
      ) {
        setShowProfileMenu(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setShowDropdown(false);
        setShowNotifications(false);
        setShowProfileMenu(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      return;
    }

    let cancelled = false;

    const timer = setTimeout(async () => {
      try {
        const supabase = createClient();
        const escaped = trimmed.replace(/[%_,]/g, "");
        const { data } = await supabase
          .from("books")
          .select("id, title, author, cover_url")
          .or(`title.ilike.%${escaped}%,author.ilike.%${escaped}%`)
          .order("title", { ascending: true })
          .limit(6);

        if (!cancelled) {
          setResults((data as SearchResult[]) ?? []);
        }
      } catch {
        if (!cancelled) {
          setResults([]);
        }
      } finally {
        if (!cancelled) {
          setIsSearching(false);
        }
      }
    }, 180);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (query.trim()) {
      setShowDropdown(true);
    }
  }

  async function handleLogout() {
    setIsLoggingOut(true);
    setShowProfileMenu(false);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/");
      router.refresh();
    } finally {
      setIsLoggingOut(false);
    }
  }

  const initials = getInitials(profile.full_name, profile.username);

  return (
    <header className="sticky top-0 z-30 border-b border-[#e4e7ec] bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6 lg:flex-nowrap lg:gap-5">
        {/* Logo */}
        <Link
          href="/dashboard"
          className="shrink-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4b70d0]"
        >
          <LibraryLogo compact />
        </Link>

        {/* Search */}
        <div
          ref={searchContainerRef}
          className="relative order-3 w-full lg:order-2 lg:max-w-sm lg:flex-1"
        >
          <form onSubmit={handleSearchSubmit} className="flex w-full">
            <label htmlFor="library-search" className="sr-only">
              Search books by title or author
            </label>
            <input
              id="library-search"
              type="search"
              value={query}
              onFocus={() => setShowDropdown(true)}
              onChange={(e) => {
                const next = e.target.value;
                setQuery(next);
                setShowDropdown(true);
                if (!next.trim()) {
                  setResults([]);
                  setIsSearching(false);
                } else {
                  setIsSearching(true);
                }
              }}
              placeholder="Search books or authors..."
              className="w-full rounded-l-xl border border-r-0 border-[#d9dee6] bg-[#f7f8fa] px-3.5 py-2 text-sm text-[#181c24] placeholder-[#828a97] transition focus:border-[#4b70d0] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              className="shrink-0 cursor-pointer rounded-r-xl bg-[#4b70d0] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#3c5fb8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4b70d0]"
            >
              Search
            </button>
          </form>

          {showDropdown && query.trim().length > 0 && (
            <div
              role="region"
              aria-label="Search results"
              className="absolute left-0 right-0 top-full z-40 mt-1.5 overflow-hidden rounded-xl border border-[#e4e7ec] bg-white shadow-xl shadow-black/10"
            >
              {isSearching ? (
                <p className="px-4 py-3 text-sm text-[#5f6775]">Searching...</p>
              ) : results.length === 0 ? (
                <p className="px-4 py-3 text-sm text-[#5f6775]">
                  No books found matching &ldquo;{query.trim()}&rdquo;.
                </p>
              ) : (
                <ul className="divide-y divide-[#eef0f4]">
                  {results.map((book) => (
                    <li key={book.id}>
                      <Link
                        href={`/books/${book.id}`}
                        onClick={() => setShowDropdown(false)}
                        className="flex items-center gap-3 px-4 py-2.5 transition hover:bg-[#f6f6f3]"
                      >
                        <div className="h-10 w-7 shrink-0 overflow-hidden rounded bg-[#222834]">
                          {book.cover_url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={book.cover_url}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-[10px] font-bold text-[#b7c6eb]">
                              B
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#181c24]">
                            {book.title}
                          </p>
                          <p className="truncate text-xs text-[#5f6775]">
                            {book.author}
                          </p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Navigation Links */}
        <nav
          aria-label="Main navigation"
          className="order-4 flex w-full items-center gap-1 overflow-x-auto pb-0.5 lg:order-3 lg:w-auto lg:gap-1.5 lg:overflow-visible lg:pb-0"
        >
          <Link
            href="/dashboard"
            className={`shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
              pathname === "/dashboard"
                ? "bg-[#ebf1ff] font-semibold text-[#3c5fb8]"
                : "text-[#4b5565] hover:bg-[#f4f5f7] hover:text-[#181c24]"
            }`}
          >
            Home
          </Link>
          <Link
            href="/collection"
            className={`shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
              pathname === "/collection"
                ? "bg-[#ebf1ff] font-semibold text-[#3c5fb8]"
                : "text-[#4b5565] hover:bg-[#f4f5f7] hover:text-[#181c24]"
            }`}
          >
            Collection
          </Link>
          <Link
            href="/videos"
            className={`shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
              pathname === "/videos"
                ? "bg-[#ebf1ff] font-semibold text-[#3c5fb8]"
                : "text-[#4b5565] hover:bg-[#f4f5f7] hover:text-[#181c24]"
            }`}
          >
            Videos
          </Link>
          <Link
            href="/bookshelf"
            className={`shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
              pathname === "/bookshelf"
                ? "bg-[#ebf1ff] font-semibold text-[#3c5fb8]"
                : "text-[#4b5565] hover:bg-[#f4f5f7] hover:text-[#181c24]"
            }`}
          >
            My Bookshelf
          </Link>
          <Link
            href="/request-book"
            className={`shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
              pathname === "/request-book"
                ? "bg-[#ebf1ff] font-semibold text-[#3c5fb8]"
                : "text-[#4b5565] hover:bg-[#f4f5f7] hover:text-[#181c24]"
            }`}
          >
            Request
          </Link>
          {profile.role === "admin" && (
            <Link
              href="/admin"
              className="shrink-0 rounded-lg bg-[#e6f6ee] px-3 py-1.5 text-xs font-semibold text-[#157a4b] transition hover:bg-[#d5f0e2]"
            >
              Admin
            </Link>
          )}
        </nav>

        {/* Right Controls: Notification Bell + Profile Photo */}
        <div className="order-2 ml-auto flex items-center gap-2.5 lg:order-4 lg:ml-auto">
          {/* Notification Bell */}
          <div ref={notificationRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setShowNotifications((prev) => !prev);
                setShowProfileMenu(false);
              }}
              aria-label="Notifications"
              aria-expanded={showNotifications}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#e4e7ec] bg-[#f7f8fa] text-[#4b5565] transition hover:border-[#4b70d0] hover:bg-white hover:text-[#181c24] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4b70d0]"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
            </button>

            {showNotifications && (
              <div
                role="region"
                aria-label="Notifications"
                className="absolute right-0 top-full z-40 mt-2 w-64 rounded-xl border border-[#e4e7ec] bg-white p-4 shadow-xl shadow-black/10"
              >
                <p className="text-sm font-bold text-[#181c24]">Notifications</p>
                <p className="mt-2 text-xs text-[#6b7280]">
                  No new notifications right now.
                </p>
              </div>
            )}
          </div>

          {/* Profile Photo / Initials Dropdown */}
          <div ref={profileMenuRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setShowProfileMenu((prev) => !prev);
                setShowNotifications(false);
              }}
              aria-expanded={showProfileMenu}
              aria-haspopup="menu"
              aria-label="Open profile menu"
              className="flex h-9 w-9 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-[#e4e7ec] bg-[#4b70d0] text-xs font-bold text-white transition hover:border-[#4b70d0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4b70d0]"
            >
              {profile.avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.avatar_url}
                  alt={profile.full_name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span>{initials}</span>
              )}
            </button>

            {showProfileMenu && (
              <div
                role="menu"
                aria-label="Profile menu"
                className="absolute right-0 top-full z-40 mt-2 w-60 overflow-hidden rounded-xl border border-[#e4e7ec] bg-white shadow-xl shadow-black/10"
              >
                <div className="border-b border-[#eef0f4] px-4 py-3">
                  <p className="truncate text-sm font-bold text-[#181c24]">
                    {profile.full_name}
                  </p>
                  <div className="mt-0.5 flex items-center gap-2">
                    <p className="truncate text-xs text-[#5f6775]">
                      @{profile.username}
                    </p>
                    <span className="rounded-full bg-[#e6f6ee] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#157a4b]">
                      {profile.role}
                    </span>
                  </div>
                </div>

                <div className="py-1.5">
                  <Link
                    href="/profile"
                    role="menuitem"
                    onClick={() => setShowProfileMenu(false)}
                    className="block px-4 py-2 text-sm font-medium text-[#181c24] transition hover:bg-[#f6f6f3]"
                  >
                    View My Profile
                  </Link>
                  <Link
                    href="/dashboard"
                    role="menuitem"
                    onClick={() => setShowProfileMenu(false)}
                    className="block px-4 py-2 text-sm font-medium text-[#181c24] transition hover:bg-[#f6f6f3]"
                  >
                    Home
                  </Link>
                  {profile.role === "admin" && (
                    <Link
                      href="/admin"
                      role="menuitem"
                      onClick={() => setShowProfileMenu(false)}
                      className="block px-4 py-2 text-sm font-medium text-[#157a4b] transition hover:bg-[#e6f6ee]"
                    >
                      Admin Panel
                    </Link>
                  )}
                </div>

                <div className="border-t border-[#eef0f4] py-1.5">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    className="block w-full cursor-pointer px-4 py-2 text-left text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-60"
                  >
                    {isLoggingOut ? "Logging out..." : "Log out"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
