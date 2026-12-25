"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { UserProfile } from "@/lib/auth/session";

interface TintinHeaderProps {
  profile: UserProfile;
  activeSection: "albums" | "characters";
}

export function TintinHeader({ profile, activeSection }: TintinHeaderProps) {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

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
    <>
      {/* 1. Slim Black Network Pre-Header */}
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

      {/* 2. Warm Off-White Brand Bar + Sticky Tab Strip */}
      <header className="sticky top-0 z-30 border-b border-[#e5e5e5] bg-[#f7f6f2]">
        <div className="mx-auto max-w-[1065px] px-4">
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

          <nav
            aria-label="Tintin navigation"
            className="-mb-px flex items-center gap-6 overflow-x-auto sm:gap-10"
          >
            <Link
              href="/sections/comics/tintin"
              className={`shrink-0 border-b-2 pb-3 pt-1 text-sm transition ${
                activeSection === "albums"
                  ? "border-[#187dac] font-medium text-[#1a1a1a]"
                  : "border-transparent text-[#555555] hover:text-[#1a1a1a]"
              }`}
            >
              Albums
            </Link>
            <Link
              href="/sections/comics/tintin/characters"
              className={`shrink-0 border-b-2 pb-3 pt-1 text-sm transition ${
                activeSection === "characters"
                  ? "border-[#187dac] font-medium text-[#1a1a1a]"
                  : "border-transparent text-[#555555] hover:text-[#1a1a1a]"
              }`}
            >
              Characters
            </Link>
            <Link
              href="/sections/comics"
              className="shrink-0 border-b-2 border-transparent pb-3 pt-1 text-sm text-[#555555] transition hover:text-[#1a1a1a]"
            >
              All Comics
            </Link>
            <Link
              href="/dashboard"
              className="shrink-0 border-b-2 border-transparent pb-3 pt-1 text-sm text-[#555555] transition hover:text-[#1a1a1a]"
            >
              Dashboard
            </Link>
          </nav>
        </div>
      </header>
    </>
  );
}
