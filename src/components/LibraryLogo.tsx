interface LibraryLogoProps {
  className?: string;
  compact?: boolean;
  inverted?: boolean;
}

export function LibraryLogo({
  className = "",
  compact = false,
  inverted = false,
}: LibraryLogoProps) {
  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
          inverted
            ? "bg-white/15 text-white border border-white/20"
            : "bg-[#4b70d0] text-white"
        }`}
        aria-hidden="true"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M12 19.5C10.2 18.4 7.8 18 5.2 18.3C4.8 18.35 4.5 18.03 4.5 17.63V6.8C4.5 6.45 4.76 6.16 5.1 6.11C7.8 5.72 10.2 6.25 12 7.6C13.8 6.25 16.2 5.72 18.9 6.11C19.24 6.16 19.5 6.45 19.5 6.8V17.63C19.5 18.03 19.2 18.35 18.8 18.3C16.2 18 13.8 18.4 12 19.5Z"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path
            d="M12 7.6V19.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`${compact ? "text-sm" : "text-base"} font-bold tracking-tight ${
            inverted ? "text-white" : "text-[#4b70d0]"
          }`}
        >
          Online
        </span>
        <span
          className={`${compact ? "text-sm" : "text-base"} font-bold tracking-tight ${
            inverted ? "text-white" : "text-[#4b70d0]"
          }`}
        >
          Library
        </span>
      </div>
    </div>
  );
}
