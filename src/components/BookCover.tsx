interface BookCoverProps {
  title: string;
  author: string;
  coverUrl?: string | null;
  className?: string;
}

const COVER_PALETTES = [
  { bg: "#1b2a4a", accent: "#d9b382", text: "#ffffff", sub: "#cbd5e1" },
  { bg: "#264653", accent: "#e9c46a", text: "#ffffff", sub: "#d1e3e8" },
  { bg: "#6d2e46", accent: "#f3c6a5", text: "#ffffff", sub: "#f0d8e0" },
  { bg: "#2d4739", accent: "#e0c097", text: "#ffffff", sub: "#cfe0d6" },
  { bg: "#7a3b2e", accent: "#f4d19b", text: "#ffffff", sub: "#f2dad2" },
  { bg: "#3a325c", accent: "#e5c185", text: "#ffffff", sub: "#dad6ea" },
  { bg: "#1d3557", accent: "#a8dadc", text: "#ffffff", sub: "#d0e1f0" },
  { bg: "#4a3f35", accent: "#e6b89c", text: "#ffffff", sub: "#dfd6ce" },
];

function getPaletteForBook(title: string, author: string) {
  let hash = 0;
  const seed = `${title}|${author}`;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return COVER_PALETTES[hash % COVER_PALETTES.length];
}

export function BookCover({
  title,
  author,
  coverUrl,
  className = "",
}: BookCoverProps) {
  if (coverUrl) {
    return (
      <div className={`relative overflow-hidden bg-[#eaedf2] ${className}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={coverUrl}
          alt={`Cover of ${title} by ${author}`}
          loading="lazy"
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  const palette = getPaletteForBook(title, author);

  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden p-3.5 pl-4 ${className}`}
      style={{ backgroundColor: palette.bg, color: palette.text }}
    >
      {/* Realistic book spine shading on the left edge */}
      <div
        className="pointer-events-none absolute inset-y-0 left-0 w-2.5 bg-gradient-to-r from-black/30 via-white/10 to-transparent"
        aria-hidden="true"
      />

      {/* Decorative top rule */}
      <div className="relative z-10 space-y-1.5">
        <div
          className="h-0.5 w-7 rounded-full"
          style={{ backgroundColor: palette.accent }}
        />
        <span
          className="block text-[9px] font-semibold uppercase tracking-[0.16em]"
          style={{ color: palette.accent }}
        >
          Online Library
        </span>
      </div>

      {/* Book Cover Title & Author */}
      <div className="relative z-10 mt-auto space-y-1 pt-2">
        <p className="line-clamp-3 font-serif text-sm font-bold leading-snug">
          {title}
        </p>
        <p
          className="line-clamp-1 text-[11px] font-medium"
          style={{ color: palette.sub }}
        >
          {author}
        </p>
      </div>
    </div>
  );
}
