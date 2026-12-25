"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { UserProfile } from "@/lib/auth/session";

interface LibraryShellProps {
  profile: UserProfile;
  pageTitle?: string;
  children: React.ReactNode;
}

function getInitials(fullName: string, username: string): string {
  const source = (fullName || username || "R").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function LibraryShell({
  profile,
  pageTitle,
  children,
}: LibraryShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowProfileDropdown(false);
      }
    }
    function handleEsc(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setShowProfileDropdown(false);
        setMobileMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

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

  const initials = getInitials(profile.full_name, profile.username);

  const navItems: { href: string; label: string; match: (p: string) => boolean; icon: React.ReactNode }[] = [
    {
      href: "/dashboard",
      label: "Discover",
      match: (p) => p === "/dashboard",
      icon: (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 3l9 7.5v10a1 1 0 0 1-1 1h-5.5v-6.5h-5V21.5H4a1 1 0 0 1-1-1v-10L12 3z" />
        </svg>
      ),
    },
    {
      href: "/categories",
      label: "Category",
      match: (p) => p === "/categories" || p.startsWith("/sections"),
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
      href: "/collection",
      label: "Collection",
      match: (p) => p === "/collection",
      icon: (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </svg>
      ),
    },
    {
      href: "/bookshelf",
      label: "My Bookshelf",
      match: (p) => p === "/bookshelf",
      icon: (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
          <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
        </svg>
      ),
    },
    {
      href: "/videos",
      label: "Videos",
      match: (p) => p === "/videos",
      icon: (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polygon points="23 7 16 12 23 17 23 7" />
          <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
        </svg>
      ),
    },
    {
      href: "/request-book",
      label: "Request a Book",
      match: (p) => p === "/request-book",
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
      href: "/bookshelf?tab=saved",
      label: "Favourite",
      match: () => false,
      icon: (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        </svg>
      ),
    },
  ];

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white">
      <div className="flex items-center justify-between px-5 py-5">
        <Link href="/dashboard" className="inline-flex items-center gap-2.5">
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

      <nav aria-label="Library navigation" className="flex-1 space-y-1 px-3 py-2">
        {navItems.map((item) => {
          const isActive = item.match(pathname);
          return (
            <Link
              key={item.label}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              onClick={() => setMobileMenuOpen(false)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                isActive
                  ? "font-semibold text-[#111827]"
                  : "font-medium text-[#7b8499] hover:bg-[#f4f7fc] hover:text-[#111827]"
              }`}
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition ${
                  isActive
                    ? "bg-[#1a62f5] text-white shadow-sm shadow-[#1a62f5]/35"
                    : "text-[#8a94a6]"
                }`}
              >
                {item.icon}
              </span>
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}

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

        <Link
          href="/"
          onClick={() => setMobileMenuOpen(false)}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#7b8499] transition hover:bg-[#f4f7fc] hover:text-[#111827]"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#8a94a6]">
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
              <circle cx="12" cy="12" r="10" />
              <line x1="2" y1="12" x2="22" y2="12" />
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
            </svg>
          </span>
          <span>Front Page</span>
        </Link>

        <Link
          href="/profile"
          onClick={() => setMobileMenuOpen(false)}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
            pathname === "/profile"
              ? "font-semibold text-[#111827]"
              : "font-medium text-[#7b8499] hover:bg-[#f4f7fc] hover:text-[#111827]"
          }`}
        >
          <span
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
              pathname === "/profile"
                ? "bg-[#1a62f5] text-white"
                : "text-[#8a94a6]"
            }`}
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </span>
          <span>Profile</span>
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#7b8499] transition hover:bg-red-50 hover:text-red-600 disabled:opacity-60"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#8a94a6]">
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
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

  return (
    <div className="flex min-h-dvh w-full bg-[#f4f7fc] text-[#111827]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-[224px] shrink-0 border-r border-[#e8edf5] bg-white lg:block">
        <div className="sticky top-0 h-dvh overflow-y-auto">
          {sidebarContent}
        </div>
      </aside>

      {/* Mobile Drawer */}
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

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-[#e8edf5] bg-white px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[#f4f7fc] text-[#111827] hover:bg-[#e7eefb] lg:hidden"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="3" y1="7" x2="21" y2="7" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="17" x2="21" y2="17" />
              </svg>
            </button>
            {pageTitle && (
              <h1 className="text-lg font-bold text-[#111827]">{pageTitle}</h1>
            )}
          </div>

          <div ref={dropdownRef} className="relative ml-auto">
            <button
              type="button"
              onClick={() => setShowProfileDropdown((prev) => !prev)}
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
            </button>

            {showProfileDropdown && (
              <div
                role="menu"
                className="absolute right-0 top-full z-40 mt-2 w-52 overflow-hidden rounded-2xl border border-[#e8edf5] bg-white shadow-xl shadow-[#111e3a]/10"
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
                  <Link
                    href="/bookshelf"
                    role="menuitem"
                    onClick={() => setShowProfileDropdown(false)}
                    className="block px-4 py-2 text-sm font-medium text-[#111827] hover:bg-[#f4f7fc]"
                  >
                    My Bookshelf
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
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
