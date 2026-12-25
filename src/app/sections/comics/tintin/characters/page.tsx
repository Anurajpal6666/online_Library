import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/session";
import { TintinCharactersClient } from "@/components/TintinCharactersClient";

export const metadata: Metadata = {
  title: "Characters — The Adventures of Tintin",
  description:
    "Explore the iconic characters of The Adventures of Tintin in Online Library.",
};

export default async function TintinCharactersPage() {
  const profile = await requireUser();
  return <TintinCharactersClient profile={profile} />;
}
