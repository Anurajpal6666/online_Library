"use client";

import Link from "next/link";
import { useState } from "react";
import { LibraryLogo } from "@/components/LibraryLogo";
import type { HeroShowcaseBook } from "@/data/heroBooks";

interface HeroPageClientProps {
  books: HeroShowcaseBook[];
  videoUrl?: string | null;
}

function HeroBookCard({
  book,
  sizeClass,
  zClass,
  overlapClass,
  hideOnMobile = false,
}: {
  book: HeroShowcaseBook;
  sizeClass: string;
  zClass: string;
  overlapClass: string;
  hideOnMobile?: boolean;
}) {
  return (
    <Link
      href="/login?notice=explore"
      aria-label={`${book.title} by ${book.author}`}
      className={`${
        hideOnMobile ? "hidden md:flex" : "flex"
      } ${sizeClass} ${zClass} ${overlapClass} group relative shrink-0 cursor-pointer flex-col justify-between overflow-hidden rounded-xl border border-black/10 shadow-xl shadow-[#182233]/15 transition-all duration-300 ease-out hover:-translate-y-3 hover:shadow-2xl hover:shadow-[#182233]/25 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c9a77c]`}
      style={{
        backgroundColor: book.bgColor,
        color: book.textColor,
      }}
    >
      {book.coverUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={book.coverUrl}
          alt={`${book.title} by ${book.author}`}
          className="h-full w-full object-cover"
        />
      ) : (
        <>
          {/* Subtle book spine crease on the left edge */}
          <div
            className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/25 via-white/10 to-transparent"
            aria-hidden="true"
          />

          {/* Top accent rule and category */}
          <div className="relative z-10 p-3.5 sm:p-4 lg:p-5">
            <div
              className="h-0.5 w-7 rounded-full"
              style={{ backgroundColor: book.accentColor }}
            />
            <p
              className="mt-2.5 text-[9px] font-semibold uppercase tracking-[0.18em] sm:text-[10px]"
              style={{ color: book.accentColor }}
            >
              {book.tag}
            </p>
          </div>

          {/* Made-up placeholder title & author */}
          <div className="relative z-10 mt-auto p-3.5 sm:p-4 lg:p-5">
            <h3 className="font-serif text-sm font-bold leading-snug sm:text-base lg:text-lg">
              {book.title}
            </h3>
            <p className="mt-1.5 text-[11px] opacity-80 sm:text-xs">
              {book.author}
            </p>
          </div>
        </>
      )}
    </Link>
  );
}

export function HeroPageClient({
  books,
  videoUrl = null,
}: HeroPageClientProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showVideoNotice, setShowVideoNotice] = useState(false);

  // Expect 5 books ordered left-to-right; middle (index 2) is largest & in front
  const [b0, b1, b2, b3, b4] = books;

  function handleWatchVideo() {
    if (videoUrl) {
      window.open(videoUrl, "_blank", "noopener,noreferrer");
      return;
    }
    setShowVideoNotice((prev) => !prev);
  }

  return (
    <div className="flex min-h-dvh flex-col bg-[#f2f6fc] text-[#181e29]">
      {/* 1. Top Bar */}
      <header className="w-full">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8 lg:py-7">
          {/* Left: Logo */}
          <Link
            href="/"
            className="shrink-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a77c]"
          >
            <LibraryLogo compact />
          </Link>

          {/* Middle: Desktop Navigation */}
          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-8 md:flex"
          >
            <Link
              href="/"
              className="text-sm font-semibold text-[#181e29] transition hover:text-[#9c7849]"
            >
              Home
            </Link>
            <Link
              href="/collection"
              className="text-sm font-medium text-[#4f5a6b] transition hover:text-[#181e29]"
            >
              Collection
            </Link>
            <Link
              href="/videos"
              className="text-sm font-medium text-[#4f5a6b] transition hover:text-[#181e29]"
            >
              Videos
            </Link>
            <Link
              href="/request-book"
              className="text-sm font-medium text-[#4f5a6b] transition hover:text-[#181e29]"
            >
              Request a Book
            </Link>
          </nav>

          {/* Right: Desktop Auth Buttons */}
          <div className="hidden items-center gap-3 md:flex">
            <Link
              href="/login"
              className="rounded-full border border-[#181e29]/25 bg-transparent px-5 py-2 text-sm font-semibold text-[#181e29] transition hover:border-[#181e29]/50 hover:bg-white/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a77c]"
            >
              Log In
            </Link>
            <Link
              href="/register"
              className="rounded-full bg-[#c9a77c] px-5 py-2 text-sm font-semibold text-[#181e29] shadow-sm transition hover:bg-[#b89365] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a77c]"
            >
              Sign Up
            </Link>
          </div>

          {/* Mobile Hamburger Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#181e29]/15 bg-white/80 text-[#181e29] transition hover:bg-white md:hidden"
          >
            {mobileMenuOpen ? (
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            ) : (
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="3" y1="7" x2="21" y2="7" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="17" x2="21" y2="17" />
              </svg>
            )}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-y border-[#dbe4f2] bg-white/95 px-5 py-5 backdrop-blur-sm md:hidden">
            <nav
              aria-label="Mobile navigation"
              className="flex flex-col space-y-3"
            >
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-semibold text-[#181e29]"
              >
                Home
              </Link>
              <Link
                href="/login?notice=explore"
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-medium text-[#4f5a6b]"
              >
                Collection
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleWatchVideo();
                }}
                className="cursor-pointer text-left text-sm font-medium text-[#4f5a6b]"
              >
                Videos
              </button>
              <Link
                href="/login?notice=explore"
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-medium text-[#4f5a6b]"
              >
                Request a Book
              </Link>
            </nav>

            <div className="mt-5 flex items-center gap-3 border-t border-[#e8eef7] pt-4">
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 rounded-full border border-[#181e29]/25 py-2.5 text-center text-sm font-semibold text-[#181e29]"
              >
                Log In
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 rounded-full bg-[#c9a77c] py-2.5 text-center text-sm font-semibold text-[#181e29]"
              >
                Sign Up
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Main Hero Content */}
      <main className="flex flex-1 flex-col items-center justify-center px-5 pb-16 pt-10 text-center sm:px-8 sm:pt-14 lg:pb-24 lg:pt-16">
        {/* 2. Centred Dark Serif Heading */}
        <h1 className="mx-auto max-w-3xl font-serif text-4xl font-bold leading-[1.12] tracking-tight text-[#181e29] sm:text-5xl lg:text-[62px]">
          Discover Your Next Favourite Book
        </h1>

        {/* 3. Short Clean Sans-Serif Line */}
        <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-[#556072] sm:text-lg">
          Read stories, comics and more in one place.
        </p>

        {/* 4. Explore Books + Round Play Button with Watch Video */}
        <div className="mt-9 flex flex-wrap items-center justify-center gap-5 sm:gap-7">
          <Link
            href="/login?notice=explore"
            className="rounded-full bg-[#c9a77c] px-8 py-3.5 text-sm font-semibold text-[#181e29] shadow-md shadow-[#c9a77c]/25 transition hover:bg-[#b89365] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a77c] sm:text-[15px]"
          >
            Explore Books
          </Link>

          <button
            type="button"
            onClick={handleWatchVideo}
            className="group inline-flex cursor-pointer items-center gap-3 rounded-full py-1.5 pr-2 text-sm font-semibold text-[#181e29] transition hover:text-[#8c693d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a77c]"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#d6dfee] bg-white shadow-sm transition group-hover:scale-105 group-hover:border-[#c9a77c]">
              <svg
                className="ml-0.5 h-4 w-4 text-[#181e29]"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
            <span>Watch video</span>
          </button>
        </div>

        {/* Coming Soon message when no video link exists yet */}
        {showVideoNotice && (
          <p
            role="status"
            className="mt-4 rounded-full border border-[#d6dfee] bg-white px-4 py-1.5 text-xs font-semibold text-[#475366] shadow-xs"
          >
            Coming soon — our introduction video will be available shortly.
          </p>
        )}

        {/* 5 & 6. Large Faded Library Name Behind Five Overlapping Book Covers */}
        <section
          aria-label="Featured books showcase"
          className="relative mx-auto mt-12 flex w-full max-w-6xl items-center justify-center overflow-hidden py-8 sm:mt-14 sm:py-12 lg:mt-16"
        >
          {/* Large Faded Library Name Watermark */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex select-none items-center justify-center"
          >
            <span className="whitespace-nowrap font-serif text-[40px] font-bold uppercase tracking-[0.08em] text-[#181e29]/[0.055] sm:text-[72px] md:text-[92px] lg:text-[114px]">
              ONLINE LIBRARY
            </span>
          </div>

          {/* Five Overlapping Books on Desktop; Three Books on Phones */}
          <div className="relative z-10 flex items-end justify-center pt-4">
            {b0 && (
              <HeroBookCard
                book={b0}
                hideOnMobile
                sizeClass="h-[190px] w-[134px] lg:h-[225px] lg:w-[158px]"
                zClass="z-10"
                overlapClass="-mr-4 lg:-mr-5"
              />
            )}
            {b1 && (
              <HeroBookCard
                book={b1}
                sizeClass="h-[196px] w-[126px] sm:h-[235px] sm:w-[156px] lg:h-[275px] lg:w-[184px]"
                zClass="z-20"
                overlapClass="-mr-4 sm:-mr-5 lg:-mr-6"
              />
            )}
            {b2 && (
              <HeroBookCard
                book={b2}
                sizeClass="h-[236px] w-[156px] sm:h-[285px] sm:w-[190px] lg:h-[330px] lg:w-[220px]"
                zClass="z-30"
                overlapClass=""
              />
            )}
            {b3 && (
              <HeroBookCard
                book={b3}
                sizeClass="h-[196px] w-[126px] sm:h-[235px] sm:w-[156px] lg:h-[275px] lg:w-[184px]"
                zClass="z-20"
                overlapClass="-ml-4 sm:-ml-5 lg:-ml-6"
              />
            )}
            {b4 && (
              <HeroBookCard
                book={b4}
                hideOnMobile
                sizeClass="h-[190px] w-[134px] lg:h-[225px] lg:w-[158px]"
                zClass="z-10"
                overlapClass="-ml-4 lg:-ml-5"
              />
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
