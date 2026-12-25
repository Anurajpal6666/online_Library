"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { TintinHeader } from "@/components/TintinHeader";
import {
  MORE_CHARACTERS_AZ,
  TINTIN_CHARACTERS,
} from "@/data/tintinCharacters";
import type { UserProfile } from "@/lib/auth/session";

interface TintinCharactersClientProps {
  profile: UserProfile;
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter((w) => w !== "&")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

export function TintinCharactersClient({
  profile,
}: TintinCharactersClientProps) {
  const [showAZList, setShowAZList] = useState(false);

  return (
    <div className="min-h-dvh bg-white text-[#1a1a1a]">
      <TintinHeader profile={profile} activeSection="characters" />

      <main className="mx-auto max-w-[1045px] px-4 py-10 sm:py-12">
        {/* Intro Banner (Left circular pale-blue badge + Right heading & description) */}
        <section className="mb-10 flex flex-col items-center gap-6 border-b border-[#eeeeee] pb-10 sm:flex-row sm:items-center sm:gap-10">
          <div className="flex h-36 w-36 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#e5f1fa] p-4 sm:h-40 sm:w-40">
            <Image
              src="/images/comics-banner.jpg"
              alt="Tintin and Snowy"
              width={513}
              height={444}
              priority
              className="h-full w-full object-contain mix-blend-multiply"
            />
          </div>

          <div className="text-center sm:text-left">
            <h1 className="text-3xl font-normal tracking-tight text-[#1a1a1a] sm:text-4xl">
              Characters
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#707070] sm:text-[15px]">
              From fearless reporters and fiery sea captains to absent-minded
              professors and scheming rivals, the Adventures of Tintin are
              filled with unforgettable personalities. Select any character
              below to explore their story, first appearance, and signature
              traits.
            </p>
          </div>
        </section>

        {/* 4-Column × 3-Row Pop-Art Square Color-Block Characters Grid */}
        <section aria-label="Main Tintin characters">
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
            {TINTIN_CHARACTERS.map((character) => (
              <Link
                key={character.slug}
                href={`/sections/comics/tintin/characters/${character.slug}`}
                title={character.name}
                aria-label={character.name}
                className="group relative block aspect-square w-full overflow-hidden transition-all duration-200 ease-out hover:z-20 hover:scale-[1.05] hover:shadow-2xl hover:shadow-black/20 hover:ring-4 hover:ring-white focus-visible:z-20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#187dac]"
                style={{ backgroundColor: character.bgColor }}
              >
                {character.imageUrl ? (
                  <div className="flex h-full w-full flex-col items-center justify-center p-6">
                    <Image
                      src={character.imageUrl}
                      alt={character.name}
                      width={180}
                      height={150}
                      className="h-28 w-auto object-contain drop-shadow-md transition-transform duration-200 group-hover:scale-105 sm:h-32"
                    />
                  </div>
                ) : (
                  /* Crisp ligne-claire color-block portrait emblem */
                  <div className="relative flex h-full w-full flex-col items-center justify-center p-5 text-center">
                    <div
                      className="flex h-24 w-24 items-center justify-center rounded-full border-[3px] border-[#1a1a1a] bg-white/95 shadow-sm transition-transform duration-200 group-hover:scale-105 sm:h-28 sm:w-28"
                      aria-hidden="true"
                    >
                      <span className="font-serif text-2xl font-bold tracking-tight text-[#1a1a1a] sm:text-3xl">
                        {getInitials(character.name)}
                      </span>
                    </div>
                  </div>
                )}

                {/* Subtle bottom bar revealing name cleanly on hover/focus */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 via-black/30 to-transparent px-3.5 pb-3 pt-8 opacity-95 transition-opacity group-hover:opacity-100">
                  <p className="truncate text-sm font-semibold tracking-tight text-white">
                    {character.name}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Below Grid: "From Abdullah to Zorrino +" Expandable Directory */}
        <section className="mt-12 border-t border-[#e5e5e5] pt-4">
          <button
            type="button"
            onClick={() => setShowAZList((prev) => !prev)}
            aria-expanded={showAZList}
            className="flex w-full cursor-pointer items-center justify-between py-3.5 text-left text-base font-normal text-[#1a1a1a] transition hover:text-[#187dac]"
          >
            <span>From Abdullah to Zorrino</span>
            <span
              className="text-xl leading-none text-[#187dac]"
              aria-hidden="true"
            >
              {showAZList ? "−" : "+"}
            </span>
          </button>

          {showAZList && (
            <div className="mt-2 grid gap-3 border-t border-[#f0f0f0] py-5 sm:grid-cols-2">
              {MORE_CHARACTERS_AZ.map((entry) => (
                <div
                  key={entry.name}
                  className="border-b border-[#f3f3f3] pb-2.5"
                >
                  <p className="text-sm font-semibold text-[#1a1a1a]">
                    {entry.name}
                  </p>
                  <p className="mt-0.5 text-xs text-[#666666]">{entry.note}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
