"use client";

import { useMemo, useState } from "react";

export interface LibraryVideo {
  id: string;
  title: string;
  description: string;
  video_url: string;
  thumbnail_url: string | null;
  category: string;
  duration_minutes: number | null;
}

interface VideosClientProps {
  videos: LibraryVideo[];
}

function getEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (
      parsed.hostname.includes("youtube.com") &&
      parsed.searchParams.get("v")
    ) {
      return `https://www.youtube.com/embed/${parsed.searchParams.get("v")}`;
    }
    if (parsed.hostname === "youtu.be") {
      const id = parsed.pathname.replace(/^\//, "");
      if (id) return `https://www.youtube.com/embed/${id}`;
    }
    if (parsed.hostname.includes("vimeo.com")) {
      const id = parsed.pathname.split("/").filter(Boolean)[0];
      if (id && /^\d+$/.test(id)) {
        return `https://player.vimeo.com/video/${id}`;
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function VideosClient({ videos }: VideosClientProps) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [activeVideo, setActiveVideo] = useState<LibraryVideo | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>(["All"]);
    for (const v of videos) {
      if (v.category) set.add(v.category);
    }
    return Array.from(set);
  }, [videos]);

  const filtered = useMemo(() => {
    if (selectedCategory === "All") return videos;
    return videos.filter((v) => v.category === selectedCategory);
  }, [videos, selectedCategory]);

  const embedUrl = activeVideo ? getEmbedUrl(activeVideo.video_url) : null;

  return (
    <div className="space-y-6">
      {categories.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold transition ${
                selectedCategory === cat
                  ? "bg-[#1a62f5] text-white"
                  : "bg-white text-[#556075] shadow-xs hover:text-[#1a62f5]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white p-10 text-center shadow-sm shadow-[#111e3a]/[0.04]">
          <div
            className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#edf3ff] text-[#1a62f5]"
            aria-hidden="true"
          >
            <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polygon points="23 7 16 12 23 17 23 7" />
              <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
            </svg>
          </div>
          <p className="mt-4 text-base font-bold text-[#111827]">
            No videos available yet
          </p>
          <p className="mt-1 text-sm text-[#6b7280]">
            Book talks, author interviews, and story videos added by the admin
            will appear here.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((video) => (
            <button
              key={video.id}
              type="button"
              onClick={() => setActiveVideo(video)}
              className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl bg-white text-left shadow-sm shadow-[#111e3a]/[0.04] transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="relative aspect-video w-full overflow-hidden bg-[#0b1b3d]">
                {video.thumbnail_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={video.thumbnail_url}
                    alt={video.title}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0b1b3d] to-[#1a3c7c]" />
                )}
                <div className="absolute inset-0 flex items-center justify-center bg-black/25 transition group-hover:bg-black/35">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#1a62f5] shadow-lg transition group-hover:scale-110">
                    <svg className="ml-0.5 h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </span>
                </div>
                {video.duration_minutes && (
                  <span className="absolute bottom-2 right-2 rounded bg-black/75 px-2 py-0.5 text-[11px] font-semibold text-white">
                    {video.duration_minutes} min
                  </span>
                )}
              </div>

              <div className="p-4">
                <span className="inline-block rounded-full bg-[#edf3ff] px-2.5 py-0.5 text-[11px] font-semibold text-[#1a62f5]">
                  {video.category}
                </span>
                <h2 className="mt-2 line-clamp-2 text-sm font-bold text-[#111827] group-hover:text-[#1a62f5]">
                  {video.title}
                </h2>
                {video.description && (
                  <p className="mt-1 line-clamp-2 text-xs text-[#6b7280]">
                    {video.description}
                  </p>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Video Player Modal */}
      {activeVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#0b1b3d]/70 backdrop-blur-[1px]"
            onClick={() => setActiveVideo(null)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activeVideo.title}
            className="relative z-10 w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#eef1f6] px-5 py-3.5">
              <h3 className="truncate text-base font-bold text-[#111827]">
                {activeVideo.title}
              </h3>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                aria-label="Close video"
                className="cursor-pointer rounded-lg p-1.5 text-[#6b7280] hover:bg-[#f4f7fc]"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div className="aspect-video w-full bg-black">
              {embedUrl ? (
                <iframe
                  src={embedUrl}
                  title={activeVideo.title}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <video
                  src={activeVideo.video_url}
                  controls
                  className="h-full w-full"
                />
              )}
            </div>

            {activeVideo.description && (
              <p className="px-5 py-4 text-sm text-[#4b5565]">
                {activeVideo.description}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
