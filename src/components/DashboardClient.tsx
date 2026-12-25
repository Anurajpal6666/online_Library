"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { BookCover } from "@/components/BookCover";
import { createClient } from "@/lib/supabase/client";
import type { UserProfile } from "@/lib/auth/session";

export interface MoodItem {
  id: string;
  name: string;
  slug: string;
}

export interface DashboardBook {
  id: string;
  title: string;
  author: string;
  description: string;
  cover_url: string | null;
  section_id: string;
  section_name: string;
  section_slug: string;
  published_year: number | null;
  page_count: number | null;
  read_count: number;
  rating: number | null;
  mood_ids: string[];
  mood_names: string[];
}

interface DashboardClientProps {
  profile: UserProfile;
  moods: MoodItem[];
  books: DashboardBook[];
  recommendedPool: DashboardBook[];
  initialFavouriteIds: string[];
}

type SidebarItemKey =
  | "discover"
  | "category"
  | "my_library"
  | "videos"
  | "request_book"
  | "favourite"
  | "profile"
  | "support";

function getInitials(fullName: string, username: string): string {
  const source = (fullName || username || "R").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function DashboardClient({
  profile,
  moods,
  books,
  recommendedPool,
  initialFavouriteIds,
}: DashboardClientProps) {
  const router = useRouter();
  const [bookOrder, setBookOrder] = useState<DashboardBook[]>(books);
  const [recommendedOrder, setRecommendedOrder] =
    useState<DashboardBook[]>(recommendedPool);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMoodId, setSelectedMoodId] = useState<string | null>(null);
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);
  const [showMobileSheet, setShowMobileSheet] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [showAllRecommended, setShowAllRecommended] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [favouriteIds, setFavouriteIds] = useState<Set<string>>(
    () => new Set(initialFavouriteIds)
  );
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const notificationRef = useRef<HTMLDivElement>(null);
  const profileDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      const target = event.target as Node;
      if (
        notificationRef.current &&
        !notificationRef.current.contains(target)
      ) {
        setShowNotifications(false);
      }
      if (
        profileDropdownRef.current &&
        !profileDropdownRef.current.contains(target)
      ) {
        setShowProfileDropdown(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setShowNotifications(false);
        setShowProfileDropdown(false);
        setMobileMenuOpen(false);
        setShowMobileSheet(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const recommendedBooks = useMemo(() => {
    return showAllRecommended
      ? recommendedOrder
      : recommendedOrder.slice(0, 4);
  }, [recommendedOrder, showAllRecommended]);

  const filteredBooks = useMemo(() => {
    return bookOrder.filter((book) => {
      if (selectedMoodId && !book.mood_ids.includes(selectedMoodId)) {
        return false;
      }
      if (normalizedQuery) {
        const matchesTitle = book.title.toLowerCase().includes(normalizedQuery);
        const matchesAuthor = book.author
          .toLowerCase()
          .includes(normalizedQuery);
        if (!matchesTitle && !matchesAuthor) return false;
      }
      return true;
    });
  }, [bookOrder, selectedMoodId, normalizedQuery]);

  function handleShuffleDashboard() {
    const shuffle = (list: DashboardBook[]) => {
      const next = [...list];
      for (let i = next.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [next[i], next[j]] = [next[j], next[i]];
      }
      return next;
    };
    setBookOrder((prev) => shuffle(prev));
    setRecommendedOrder((prev) => shuffle(prev));
  }

  const selectedBook = useMemo(() => {
    if (!selectedBookId) return null;
    return books.find((b) => b.id === selectedBookId) ?? null;
  }, [books, selectedBookId]);

  const initials = getInitials(profile.full_name, profile.username);

  function showNotice(message: string) {
    setStatusNotice(message);
  }

  function handleSelectBook(book: DashboardBook) {
    setSelectedBookId(book.id);
    setShowMobileSheet(true);
  }

  async function handleToggleFavourite(
    event: React.MouseEvent,
    bookId: string
  ) {
    event.stopPropagation();
    const isCurrentlyFav = favouriteIds.has(bookId);

    setFavouriteIds((prev) => {
      const next = new Set(prev);
      if (isCurrentlyFav) {
        next.delete(bookId);
      } else {
        next.add(bookId);
      }
      return next;
    });

    try {
      const supabase = createClient();
      if (isCurrentlyFav) {
        await supabase
          .from("reading_progress")
          .delete()
          .eq("user_id", profile.id)
          .eq("book_id", bookId)
          .eq("status", "saved");
      } else {
        await supabase.from("reading_progress").upsert(
          {
            user_id: profile.id,
            book_id: bookId,
            status: "saved",
            progress_percent: 0,
            current_page: 0,
          },
          { onConflict: "user_id,book_id" }
        );
      }
    } catch {
      // Keep UI responsive even if offline
    }
  }

  function handleSurpriseMe() {
    if (books.length === 0) {
      showNotice(
        "No books have been added to the library yet. Once the admin adds books, Surprise me will pick one for you."
      );
      return;
    }
    const chosen = books[Math.floor(Math.random() * books.length)];
    setStatusNotice(null);
    handleSelectBook(chosen);
  }

  async function handleLogout() {
    setIsLoggingOut(true);
    setShowProfileDropdown(false);
    setMobileMenuOpen(false);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } finally {
      setIsLoggingOut(false);
    }
  }

  function handleSidebarClick(key: SidebarItemKey) {
    setMobileMenuOpen(false);
    switch (key) {
      case "discover":
        setSelectedMoodId(null);
        setSearchQuery("");
        setStatusNotice(null);
        break;
      case "category":
        router.push("/categories");
        break;
      case "profile":
        router.push("/profile");
        break;
      case "my_library":
        router.push("/bookshelf");
        break;
      case "videos":
        router.push("/videos");
        break;
      case "request_book":
        router.push("/request-book");
        break;
      case "favourite":
        router.push("/bookshelf?tab=saved");
        break;
      case "support":
        showNotice("Need help? Contact the library admin.");
        break;
    }
  }

  const primarySidebarItems: {
    key: SidebarItemKey;
    label: string;
    active?: boolean;
    icon: React.ReactNode;
  }[] = [
    {
      key: "discover",
      label: "Discover",
      active: true,
      icon: (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 3l9 7.5v10a1 1 0 0 1-1 1h-5.5v-6.5h-5V21.5H4a1 1 0 0 1-1-1v-10L12 3z" />
        </svg>
      ),
    },
    {
      key: "category",
      label: "Category",
      icon: (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      ),
    },
    {
      key: "my_library",
      label: "My Library",
      icon: (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
          <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
        </svg>
      ),
    },
    {
      key: "videos",
      label: "Videos",
      icon: (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polygon points="23 7 16 12 23 17 23 7" />
          <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
        </svg>
      ),
    },
    {
      key: "request_book",
      label: "Request a Book",
      icon: (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="12" y1="18" x2="12" y2="12" />
          <line x1="9" y1="15" x2="15" y2="15" />
        </svg>
      ),
    },
    {
      key: "favourite",
      label: "Favourite",
      icon: (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        </svg>
      ),
    },
  ];

  const secondarySidebarItems: {
    key: SidebarItemKey;
    label: string;
    icon: React.ReactNode;
  }[] = [
    {
      key: "profile",
      label: "Profile",
      icon: (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      ),
    },
    {
      key: "support",
      label: "Support",
      icon: (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
      ),
    },
  ];

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white">
      {/* Library Brand */}
      <div className="flex items-center justify-between px-5 py-5">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1a62f5]"
        >
          <span
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1a62f5] text-white shadow-sm shadow-[#1a62f5]/30"
            aria-hidden="true"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 19.5C10.2 18.4 7.8 18 5.2 18.3C4.8 18.35 4.5 18.03 4.5 17.63V6.8C4.5 6.45 4.76 6.16 5.1 6.11C7.8 5.72 10.2 6.25 12 7.6C13.8 6.25 16.2 5.72 18.9 6.11C19.24 6.16 19.5 6.45 19.5 6.8V17.63C19.5 18.03 19.2 18.35 18.8 18.3C16.2 18 13.8 18.4 12 19.5Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M12 7.6V19.5"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className="text-[16px] font-bold tracking-tight text-[#111827]">
            Online Library
          </span>
        </Link>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close navigation"
          className="rounded-lg p-1.5 text-[#6b7280] hover:bg-[#f3f5f9] lg:hidden"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      {/* Primary Navigation */}
      <nav aria-label="Library navigation" className="flex-1 space-y-1 px-3 py-2">
        {primarySidebarItems.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => handleSidebarClick(item.key)}
            aria-current={item.active ? "page" : undefined}
            className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
              item.active
                ? "font-semibold text-[#111827]"
                : "font-medium text-[#7b8499] hover:bg-[#f4f7fc] hover:text-[#111827]"
            }`}
          >
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition ${
                item.active
                  ? "bg-[#1a62f5] text-white shadow-sm shadow-[#1a62f5]/35"
                  : "text-[#8a94a6]"
              }`}
            >
              {item.icon}
            </span>
            <span className="truncate">{item.label}</span>
          </button>
        ))}

        {profile.role === "admin" && (
          <Link
            href="/admin"
            onClick={() => setMobileMenuOpen(false)}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#1a62f5] transition hover:bg-[#edf3ff]"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#edf3ff] text-[#1a62f5]">
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
            </span>
            <span>Admin Panel</span>
          </Link>
        )}

        <div className="my-4 border-t border-[#eef1f6]" />

        {secondarySidebarItems.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => handleSidebarClick(item.key)}
            className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#7b8499] transition hover:bg-[#f4f7fc] hover:text-[#111827]"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#8a94a6]">
              {item.icon}
            </span>
            <span>{item.label}</span>
          </button>
        ))}

        <button
          type="button"
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#7b8499] transition hover:bg-red-50 hover:text-red-600 disabled:opacity-60"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#8a94a6]">
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
          </span>
          <span>{isLoggingOut ? "Logging out..." : "Logout"}</span>
        </button>
      </nav>
    </div>
  );

  const rightPanelContent = (
    <div className="flex h-full flex-col justify-between text-white">
      {selectedBook ? (
        <div className="flex flex-1 flex-col">
          {/* Book Cover */}
          <div className="mx-auto mt-2 w-40 overflow-hidden rounded-xl bg-white/10 shadow-2xl shadow-black/40 sm:w-44">
            <BookCover
              title={selectedBook.title}
              author={selectedBook.author}
              coverUrl={selectedBook.cover_url}
              className="aspect-[2/3] w-full"
            />
          </div>

          {/* Title & Author */}
          <div className="mt-5 text-center">
            <h2 className="text-lg font-bold leading-snug text-white">
              {selectedBook.title}
            </h2>
            <p className="mt-1 text-xs font-medium text-[#9cb0d4]">
              {selectedBook.author}
            </p>
          </div>

          {/* Rating (real only, no fake numbers) */}
          <div className="mt-3 flex items-center justify-center gap-1.5 text-xs">
            <svg
              className={`h-4 w-4 ${
                selectedBook.rating !== null ? "text-amber-400" : "text-white/25"
              }`}
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
            <span className="font-semibold text-white">
              {selectedBook.rating !== null
                ? selectedBook.rating.toFixed(1)
                : "Not rated yet"}
            </span>
          </div>

          {/* Real Metadata Row */}
          <div className="mt-5 grid grid-cols-2 divide-x divide-white/10 rounded-xl bg-white/[0.05] py-3 text-center">
            <div className="px-2">
              <p className="text-sm font-bold text-white">
                {selectedBook.page_count ?? "—"}
              </p>
              <p className="mt-0.5 text-[11px] text-[#8ea4cc]">Pages</p>
            </div>
            <div className="px-2">
              <p className="truncate text-sm font-bold text-white">
                {selectedBook.section_name || "—"}
              </p>
              <p className="mt-0.5 text-[11px] text-[#8ea4cc]">Category</p>
            </div>
          </div>

          {/* Description */}
          <p className="mt-5 line-clamp-5 text-xs leading-relaxed text-[#b5c4e0]">
            {selectedBook.description ||
              "No description has been added for this book yet."}
          </p>

          {/* Read Now CTA */}
          <div className="mt-auto space-y-2.5 pt-6">
            <Link
              href={`/books/${selectedBook.id}`}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1a62f5] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-[#1a62f5]/30 transition hover:bg-[#1554d6]"
            >
              <span>Read Now</span>
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
              </svg>
            </Link>
          </div>
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
          <div
            className="flex h-20 w-16 items-center justify-center rounded-xl border border-dashed border-white/20 bg-white/[0.04] text-[#8ea4cc]"
            aria-hidden="true"
          >
            <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            </svg>
          </div>
          <p className="mt-5 text-sm font-semibold text-white">
            Choose a book to see details
          </p>
          <p className="mt-1.5 max-w-[210px] text-xs leading-relaxed text-[#8ea4cc]">
            Click or tap any book card to inspect its cover, pages, description,
            and start reading.
          </p>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex min-h-dvh w-full bg-[#f4f7fc] text-[#111827]">
      {/* Desktop Left Sidebar */}
      <aside className="hidden w-[224px] shrink-0 border-r border-[#e8edf5] bg-white lg:block">
        <div className="sticky top-0 h-dvh overflow-y-auto">
          {sidebarContent}
        </div>
      </aside>

      {/* Mobile Left Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#0b1b3d]/45 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full w-[260px] max-w-[80vw] shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Centre Column (Top Bar + Content) */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-[#e8edf5] bg-white px-4 py-3.5 sm:px-6">
          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open menu"
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[#f4f7fc] text-[#111827] hover:bg-[#e7eefb] lg:hidden"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="3" y1="7" x2="21" y2="7" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="17" x2="21" y2="17" />
            </svg>
          </button>

          {/* Wide Search Box */}
          <div className="relative flex-1 max-w-xl">
            <label htmlFor="dashboard-search" className="sr-only">
              Search your favourite books
            </label>
            <svg
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a94a6]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              id="dashboard-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search your favourite books"
              className="w-full rounded-xl bg-[#f4f7fc] py-2.5 pl-10 pr-4 text-sm text-[#111827] placeholder-[#8a94a6] transition focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1a62f5]/30"
            />
          </div>

          {/* Right: Notification Bell + User Photo & Username Dropdown */}
          <div className="ml-auto flex items-center gap-2.5 sm:gap-4">
            {/* Notification Bell */}
            <div ref={notificationRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowNotifications((prev) => !prev);
                  setShowProfileDropdown(false);
                }}
                aria-label="Notifications"
                aria-expanded={showNotifications}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#f4f7fc] text-[#4b5565] transition hover:bg-[#e7eefb] hover:text-[#1a62f5]"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
              </button>

              {showNotifications && (
                <div
                  role="region"
                  aria-label="Notifications"
                  className="absolute right-0 top-full z-40 mt-2 w-64 rounded-2xl border border-[#e8edf5] bg-white p-4 shadow-xl shadow-[#111e3a]/10"
                >
                  <p className="text-sm font-bold text-[#111827]">
                    Notifications
                  </p>
                  <p className="mt-1.5 text-xs text-[#6b7280]">
                    No new notifications right now.
                  </p>
                </div>
              )}
            </div>

            {/* User Photo + Username Dropdown */}
            <div ref={profileDropdownRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowProfileDropdown((prev) => !prev);
                  setShowNotifications(false);
                }}
                aria-expanded={showProfileDropdown}
                aria-haspopup="menu"
                className="flex cursor-pointer items-center gap-2.5 rounded-full py-1 pl-1 pr-2 transition hover:bg-[#f4f7fc]"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#1a62f5] text-xs font-bold text-white">
                  {profile.avatar_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={profile.avatar_url}
                      alt={profile.full_name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    initials
                  )}
                </span>
                <span className="hidden max-w-[120px] truncate text-sm font-semibold text-[#111827] sm:inline">
                  {profile.username}
                </span>
                <svg
                  className={`h-4 w-4 text-[#6b7280] transition-transform ${
                    showProfileDropdown ? "rotate-180" : ""
                  }`}
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>

              {showProfileDropdown && (
                <div
                  role="menu"
                  aria-label="User menu"
                  className="absolute right-0 top-full z-40 mt-2 w-56 overflow-hidden rounded-2xl border border-[#e8edf5] bg-white shadow-xl shadow-[#111e3a]/10"
                >
                  <div className="border-b border-[#eef1f6] px-4 py-3">
                    <p className="truncate text-sm font-bold text-[#111827]">
                      {profile.full_name}
                    </p>
                    <p className="truncate text-xs text-[#6b7280]">
                      @{profile.username}
                    </p>
                  </div>
                  <div className="py-1.5">
                    <Link
                      href="/profile"
                      role="menuitem"
                      onClick={() => setShowProfileDropdown(false)}
                      className="block px-4 py-2 text-sm font-medium text-[#111827] hover:bg-[#f4f7fc]"
                    >
                      My Profile
                    </Link>
                    {profile.role === "admin" && (
                      <Link
                        href="/admin"
                        role="menuitem"
                        onClick={() => setShowProfileDropdown(false)}
                        className="block px-4 py-2 text-sm font-medium text-[#1a62f5] hover:bg-[#edf3ff]"
                      >
                        Admin Panel
                      </Link>
                    )}
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="block w-full cursor-pointer px-4 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50"
                    >
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Scrollable Centre Content */}
        <main className="flex-1 space-y-5 p-4 sm:p-6">
          {statusNotice && (
            <div
              role="status"
              className="flex items-center justify-between gap-3 rounded-xl border border-[#d6e4ff] bg-[#edf3ff] px-4 py-3 text-xs font-medium text-[#1e40af] sm:text-sm"
            >
              <span>{statusNotice}</span>
              <button
                type="button"
                onClick={() => setStatusNotice(null)}
                className="shrink-0 cursor-pointer font-semibold text-[#1a62f5] hover:underline"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* 1. Recommended Card */}
          <section
            aria-labelledby="recommended-heading"
            className="rounded-2xl bg-white p-5 shadow-sm shadow-[#111e3a]/[0.04]"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <h1
                id="recommended-heading"
                className="text-base font-bold text-[#111827] sm:text-lg"
              >
                Recommended
              </h1>
              <button
                type="button"
                onClick={() => setShowAllRecommended((prev) => !prev)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#edf3ff] px-3 py-1.5 text-xs font-semibold text-[#1a62f5] transition hover:bg-[#dce8ff]"
              >
                <span>{showAllRecommended ? "Show Less" : "See All"}</span>
                <span aria-hidden="true">›</span>
              </button>
            </div>

            {recommendedBooks.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#d8e0ee] bg-[#f8fafd] px-5 py-8 text-center">
                <p className="text-sm font-semibold text-[#111827]">
                  No recommended books yet
                </p>
                <p className="mt-1 text-xs text-[#6b7280]">
                  Books added by the admin will appear here automatically.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {recommendedBooks.map((book) => {
                  const isFav = favouriteIds.has(book.id);
                  const isSelected = selectedBookId === book.id;
                  return (
                    <div
                      key={book.id}
                      onClick={() => handleSelectBook(book)}
                      className={`group relative cursor-pointer rounded-2xl p-2 transition-all duration-200 hover:-translate-y-2 hover:bg-white hover:shadow-xl hover:shadow-[#111e3a]/12 ${
                        isSelected
                          ? "bg-[#f4f8ff] ring-2 ring-[#1a62f5]/35"
                          : ""
                      }`}
                    >
                      <div className="relative overflow-hidden rounded-xl">
                        <BookCover
                          title={book.title}
                          author={book.author}
                          coverUrl={book.cover_url}
                          className="aspect-[3/4] w-full"
                        />

                        {/* Hover / Tap Heart + Real Rating Overlay */}
                        <div className="pointer-events-none absolute inset-x-2 top-2 flex items-center justify-between opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                          <button
                            type="button"
                            onClick={(e) => handleToggleFavourite(e, book.id)}
                            aria-label={
                              isFav
                                ? "Remove from favourites"
                                : "Add to favourites"
                            }
                            className="pointer-events-auto flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-[#111827]/75 text-white backdrop-blur-xs transition hover:scale-110"
                          >
                            <svg
                              className={`h-3.5 w-3.5 ${
                                isFav ? "fill-red-500 text-red-500" : "fill-none"
                              }`}
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                              strokeWidth="2"
                            >
                              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                            </svg>
                          </button>

                          {book.rating !== null && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#111827]/75 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur-xs">
                              <span className="text-amber-400">★</span>
                              {book.rating.toFixed(1)}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="mt-2.5 px-0.5">
                        <p className="truncate text-sm font-bold text-[#111827]">
                          {book.title}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-[#7b8499]">
                          {book.author}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* 2. Mood Picker + Surprise Me + Library Books (Categories moved to /categories) */}
          <section
            aria-labelledby="discover-mood-heading"
            className="rounded-2xl bg-white p-5 shadow-sm shadow-[#111e3a]/[0.04]"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2
                  id="discover-mood-heading"
                  className="text-base font-bold text-[#111827] sm:text-lg"
                >
                  Discover by Mood
                </h2>
                <p className="mt-0.5 text-xs text-[#6b7280]">
                  Pick a mood or open{" "}
                  <Link
                    href="/categories"
                    className="font-semibold text-[#1a62f5] hover:underline"
                  >
                    Categories
                  </Link>{" "}
                  from the menu to browse by genre.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleShuffleDashboard}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#dce2ec] bg-[#f8fafd] px-3 py-2 text-xs font-semibold text-[#374151] transition hover:border-[#1a62f5] hover:text-[#1a62f5]"
                >
                  <span>Shuffle</span>
                </button>
                <button
                  type="button"
                  onClick={handleSurpriseMe}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#1a62f5] px-3.5 py-2 text-xs font-semibold text-white shadow-sm shadow-[#1a62f5]/25 transition hover:bg-[#1554d6]"
                >
                  <span>Surprise me</span>
                </button>
              </div>
            </div>

            {/* Mood Picker Strip */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#6b7280]">Mood:</span>
              {moods.map((mood) => {
                const isActive = selectedMoodId === mood.id;
                return (
                  <button
                    key={mood.id}
                    type="button"
                    onClick={() =>
                      setSelectedMoodId(isActive ? null : mood.id)
                    }
                    aria-pressed={isActive}
                    className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                      isActive
                        ? "border-[#1a62f5] bg-[#edf3ff] font-semibold text-[#1a62f5]"
                        : "border-[#e4e9f2] bg-white text-[#556075] hover:border-[#1a62f5] hover:text-[#1a62f5]"
                    }`}
                  >
                    {mood.name}
                  </button>
                );
              })}
              {(selectedMoodId !== null || searchQuery.trim().length > 0) && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedMoodId(null);
                    setSearchQuery("");
                  }}
                  className="ml-1 cursor-pointer text-xs font-semibold text-[#1a62f5] hover:underline"
                >
                  Clear filters
                </button>
              )}
            </div>

            {/* Book Cards Below (2 per row on phones, up to 5 on wide desktop) */}
            <div className="mt-5">
              {filteredBooks.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#d8e0ee] bg-[#f8fafd] px-5 py-10 text-center">
                  <p className="text-sm font-semibold text-[#111827]">
                    {books.length === 0
                      ? "No books in the library yet"
                      : "No books match this selection"}
                  </p>
                  <p className="mt-1 text-xs text-[#6b7280]">
                    {books.length === 0
                      ? "Once the admin adds books to Supabase, they will appear right here."
                      : "Try another category, mood, or search term."}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
                  {filteredBooks.map((book) => {
                    const isFav = favouriteIds.has(book.id);
                    const isSelected = selectedBookId === book.id;
                    return (
                      <div
                        key={book.id}
                        onClick={() => handleSelectBook(book)}
                        className={`group relative cursor-pointer rounded-2xl p-2 transition-all duration-200 hover:z-20 hover:-translate-y-2 hover:scale-[1.03] hover:bg-white hover:shadow-xl hover:shadow-[#111e3a]/15 ${
                          isSelected
                            ? "bg-[#f4f8ff] ring-2 ring-[#1a62f5]/40"
                            : ""
                        }`}
                      >
                        <div className="relative overflow-hidden rounded-xl">
                          <BookCover
                            title={book.title}
                            author={book.author}
                            coverUrl={book.cover_url}
                            className="aspect-[2/3] w-full"
                          />

                          {/* Heart & Real Rating shown on hover / active */}
                          <div
                            className={`pointer-events-none absolute inset-x-2 top-2 flex items-center justify-between transition-opacity duration-200 ${
                              isSelected
                                ? "opacity-100"
                                : "opacity-0 group-hover:opacity-100"
                            }`}
                          >
                            <button
                              type="button"
                              onClick={(e) => handleToggleFavourite(e, book.id)}
                              aria-label={
                                isFav
                                  ? "Remove from favourites"
                                  : "Add to favourites"
                              }
                              className="pointer-events-auto flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-[#111827]/75 text-white backdrop-blur-xs transition hover:scale-110"
                            >
                              <svg
                                className={`h-3.5 w-3.5 ${
                                  isFav
                                    ? "fill-red-500 text-red-500"
                                    : "fill-none"
                                }`}
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth="2"
                              >
                                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                              </svg>
                            </button>

                            {book.rating !== null && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#111827]/75 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur-xs">
                                <span className="text-amber-400">★</span>
                                {book.rating.toFixed(1)}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="mt-2.5 px-0.5">
                          <p className="truncate text-xs font-bold text-[#111827] sm:text-sm">
                            {book.title}
                          </p>
                          <p className="mt-0.5 truncate text-[11px] text-[#7b8499] sm:text-xs">
                            {book.author}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        </main>
      </div>

      {/* Desktop Right Dark Blue Panel */}
      <aside
        aria-label="Selected book details"
        className="hidden w-[285px] shrink-0 bg-[#0b1b3d] p-6 lg:block xl:w-[310px]"
      >
        <div className="sticky top-6 flex min-h-[calc(100dvh-3rem)] flex-col">
          {rightPanelContent}
        </div>
      </aside>

      {/* Mobile Bottom Sheet Details Panel (slides up when a book is tapped) */}
      {showMobileSheet && selectedBook && (
        <div className="fixed inset-0 z-50 flex items-end lg:hidden">
          <div
            className="fixed inset-0 bg-[#0b1b3d]/55 backdrop-blur-[1px]"
            onClick={() => setShowMobileSheet(false)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={selectedBook.title}
            className="relative z-10 max-h-[85dvh] w-full overflow-y-auto rounded-t-3xl bg-[#0b1b3d] px-6 pb-8 pt-4 shadow-2xl"
          >
            <div className="mb-3 flex items-center justify-between">
              <div
                className="mx-auto h-1.5 w-12 rounded-full bg-white/20"
                aria-hidden="true"
              />
              <button
                type="button"
                onClick={() => setShowMobileSheet(false)}
                aria-label="Close book details"
                className="absolute right-4 top-3.5 rounded-full p-1.5 text-white/70 hover:bg-white/10 hover:text-white"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
            {rightPanelContent}
          </div>
        </div>
      )}
    </div>
  );
}
