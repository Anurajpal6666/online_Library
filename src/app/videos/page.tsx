import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { LibraryShell } from "@/components/LibraryShell";
import { VideosClient, type LibraryVideo } from "@/components/VideosClient";

export const metadata: Metadata = {
  title: "Videos — Online Library",
};

export default async function VideosPage() {
  const profile = await requireUser();
  const supabase = await createClient();

  const { data } = await supabase
    .from("videos")
    .select(
      "id, title, description, video_url, thumbnail_url, category, duration_minutes"
    )
    .order("created_at", { ascending: false });

  const videos: LibraryVideo[] = (data ?? []).map((v) => ({
    id: v.id,
    title: v.title,
    description: v.description ?? "",
    video_url: v.video_url,
    thumbnail_url: v.thumbnail_url,
    category: v.category ?? "General",
    duration_minutes: v.duration_minutes,
  }));

  return (
    <LibraryShell profile={profile} pageTitle="Videos">
      <VideosClient videos={videos} />
    </LibraryShell>
  );
}
