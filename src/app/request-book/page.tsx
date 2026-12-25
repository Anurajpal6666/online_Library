import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { LibraryShell } from "@/components/LibraryShell";
import {
  RequestBookClient,
  type BookRequestItem,
} from "@/components/RequestBookClient";

export const metadata: Metadata = {
  title: "Request a Book — Online Library",
};

export default async function RequestBookPage() {
  const profile = await requireUser();
  const supabase = await createClient();

  const [sectionsResult, requestsResult] = await Promise.all([
    supabase
      .from("sections")
      .select("name")
      .order("sort_order", { ascending: true }),
    supabase
      .from("book_requests")
      .select("id, title, author, category, notes, status, created_at")
      .eq("user_id", profile.id)
      .order("created_at", { ascending: false }),
  ]);

  const categories = (sectionsResult.data ?? []).map((s) => s.name);
  const requests = (requestsResult.data ?? []) as BookRequestItem[];

  return (
    <LibraryShell profile={profile} pageTitle="Request a Book">
      <RequestBookClient
        categories={categories.length > 0 ? categories : ["General"]}
        initialRequests={requests}
      />
    </LibraryShell>
  );
}
