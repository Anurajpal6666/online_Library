import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { TintinHeader } from "@/components/TintinHeader";
import { TINTIN_CHARACTERS } from "@/data/tintinCharacters";

export const metadata: Metadata = {
  title: "Character Profile — The Adventures of Tintin",
};

interface CharacterProfilePageProps {
  params: Promise<{ slug: string }>;
}

export default async function TintinCharacterDetailPage({
  params,
}: CharacterProfilePageProps) {
  const [{ slug }, profile] = await Promise.all([params, requireUser()]);
  const character = TINTIN_CHARACTERS.find((c) => c.slug === slug);

  if (!character) {
    notFound();
  }

  const initials = character.name
    .split(/\s+/)
    .filter((w) => w !== "&")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  return (
    <div className="min-h-dvh bg-white text-[#1a1a1a]">
      <TintinHeader profile={profile} activeSection="characters" />

      <main className="mx-auto max-w-[920px] px-4 py-10 sm:py-12">
        <Link
          href="/sections/comics/tintin/characters"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#187dac] hover:underline"
        >
          <span aria-hidden="true">←</span>
          <span>Back to Characters</span>
        </Link>

        <article className="mt-8 grid gap-8 sm:grid-cols-[260px_1fr] sm:items-start">
          {/* Square Color-Block Portrait */}
          <div
            className="mx-auto flex aspect-square w-60 items-center justify-center overflow-hidden shadow-md sm:mx-0 sm:w-full"
            style={{ backgroundColor: character.bgColor }}
          >
            {character.imageUrl ? (
              <Image
                src={character.imageUrl}
                alt={character.name}
                width={200}
                height={170}
                className="h-36 w-auto object-contain drop-shadow-md"
              />
            ) : (
              <div className="flex h-32 w-32 items-center justify-center rounded-full border-[3px] border-[#1a1a1a] bg-white/95">
                <span className="font-serif text-4xl font-bold text-[#1a1a1a]">
                  {initials}
                </span>
              </div>
            )}
          </div>

          {/* Character Bio */}
          <div className="space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#187dac]">
                {character.role}
              </p>
              <h1 className="mt-1.5 text-3xl font-normal tracking-tight text-[#1a1a1a] sm:text-4xl">
                {character.name}
              </h1>
            </div>

            {character.catchphrase && (
              <blockquote className="border-l-2 border-[#187dac] pl-4 text-sm italic text-[#444444]">
                &ldquo;{character.catchphrase}&rdquo;
              </blockquote>
            )}

            <p className="text-sm leading-relaxed text-[#555555] sm:text-[15px]">
              {character.bio}
            </p>

            <div className="border-t border-[#eeeeee] pt-4 text-xs text-[#666666]">
              <p>
                <span className="font-semibold text-[#1a1a1a]">
                  First appearance:
                </span>{" "}
                {character.firstAppearance}
              </p>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {character.traits.map((trait) => (
                <span
                  key={trait}
                  className="border border-[#e2e2e2] bg-[#f7f6f2] px-3 py-1 text-xs font-medium text-[#333333]"
                >
                  {trait}
                </span>
              ))}
            </div>

            <div className="pt-4">
              <Link
                href="/sections/comics/tintin"
                className="inline-flex items-center gap-2 bg-[#187dac] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#13658c]"
              >
                <span>Browse Tintin Albums</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </article>
      </main>
    </div>
  );
}
