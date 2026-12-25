import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { ComicsGalleryView } from "@/components/ComicsGalleryView";

export const metadata: Metadata = {
  title: "The Adventures of Tintin — Online Library",
  description:
    "Browse The Adventures of Tintin comic albums in Online Library.",
};

export default async function TintinPage() {
  const profile = await requireUser();
  const supabase = await createClient();

  const { data: comicsSection } = await supabase
    .from("sections")
    .select("id")
    .eq("slug", "comics")
    .maybeSingle();

  let albums: {
    id: string;
    title: string;
    author: string;
    cover_url: string | null;
    published_year: number | null;
  }[] = [];

  if (comicsSection?.id) {
    const { data } = await supabase
      .from("books")
      .select("id, title, author, cover_url, published_year, series_number")
      .eq("section_id", comicsSection.id)
      .or("series.ilike.tintin,title.ilike.%tintin%")
      .order("series_number", { ascending: true, nullsFirst: false })
      .order("published_year", { ascending: true, nullsFirst: false });

    albums = data ?? [];
  }

  return <ComicsGalleryView profile={profile} albums={albums} />;
}
