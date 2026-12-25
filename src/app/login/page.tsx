import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { LibraryLogo } from "@/components/LibraryLogo";
import { LoginForm } from "@/components/LoginForm";

export const metadata: Metadata = {
  title: "Log in — Online Library",
  description:
    "Sign in to Online Library with your username and password.",
};

interface LoginPageProps {
  searchParams: Promise<{ notice?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const showExplorePrompt = params.notice === "explore";

  return (
    <main className="min-h-dvh w-full bg-[#f6f6f3] text-[#181c24] lg:grid lg:grid-cols-[1.08fr_1fr]">
      {/* Desktop Left Showcase Panel */}
      <section className="relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
        <Image
          src="/images/library-hero.jpg"
          alt="Classic library interior with bookshelves and arched window"
          fill
          priority
          sizes="(min-width: 1024px) 52vw, 100vw"
          className="object-cover object-center"
        />

        <div
          className="absolute inset-0 bg-gradient-to-b from-[#141923]/75 via-[#141923]/35 to-[#141923]/85"
          aria-hidden="true"
        />

        <div className="relative z-10">
          <Link href="/" className="inline-block">
            <LibraryLogo inverted />
          </Link>
        </div>

        <div className="relative z-10 max-w-md space-y-3">
          <h1 className="text-4xl font-bold tracking-tight text-white leading-tight">
            Online Library
          </h1>
          <p className="text-sm leading-relaxed text-white/85">
            Browse books by section and mood, save your reading progress, and
            pick up right where you left off.
          </p>
        </div>
      </section>

      {/* Right / Mobile Login Panel */}
      <section className="flex min-h-dvh flex-col justify-center bg-[#f6f6f3] px-5 py-10 sm:px-8 lg:px-12 xl:px-16">
        <div className="mx-auto w-full max-w-[400px]">
          <div className="mb-8 lg:hidden">
            <Link href="/" className="inline-block">
              <LibraryLogo />
            </Link>
          </div>

          <div className="rounded-2xl border border-[#e2e5eb] bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6">
              <h2 className="text-2xl font-bold tracking-tight text-[#181c24]">
                Log in
              </h2>
              <p className="mt-1.5 text-sm text-[#5f6775]">
                Enter your username and password to open the library.
              </p>
            </div>

            {showExplorePrompt && (
              <div
                role="status"
                className="mb-4 rounded-lg border border-[#d6e2fc] bg-[#ebf1ff] px-3.5 py-2.5 text-sm text-[#243b73]"
              >
                Please log in first to explore the books in our library.
              </div>
            )}

            <LoginForm />
          </div>
        </div>
      </section>
    </main>
  );
}
