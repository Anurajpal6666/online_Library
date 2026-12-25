import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

interface ProgressPayload {
  bookId?: unknown;
  status?: unknown;
  progressPercent?: unknown;
  currentPage?: unknown;
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: ProgressPayload;
  try {
    body = (await request.json()) as ProgressPayload;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const bookId = typeof body.bookId === "string" ? body.bookId.trim() : "";
  if (!bookId) {
    return NextResponse.json({ error: "bookId is required." }, { status: 400 });
  }

  const rawStatus = typeof body.status === "string" ? body.status : "reading";
  const status =
    rawStatus === "completed" || rawStatus === "saved" ? rawStatus : "reading";

  const rawPercent =
    typeof body.progressPercent === "number" ? body.progressPercent : 0;
  const progressPercent =
    status === "completed"
      ? 100
      : Math.max(0, Math.min(100, Math.round(rawPercent)));

  const rawPage =
    typeof body.currentPage === "number" ? body.currentPage : 0;
  const currentPage = Math.max(0, Math.round(rawPage));

  const { error } = await supabase.from("reading_progress").upsert(
    {
      user_id: user.id,
      book_id: bookId,
      status,
      progress_percent: progressPercent,
      current_page: currentPage,
      last_read_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id,book_id" }
  );

  if (error) {
    return NextResponse.json(
      { error: error.message ?? "Could not save reading progress." },
      { status: 400 }
    );
  }

  return NextResponse.json({
    ok: true,
    status,
    progressPercent,
    currentPage,
  });
}

export async function DELETE(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const bookId = searchParams.get("bookId")?.trim() ?? "";
  if (!bookId) {
    return NextResponse.json({ error: "bookId is required." }, { status: 400 });
  }

  const { error } = await supabase
    .from("reading_progress")
    .delete()
    .eq("user_id", user.id)
    .eq("book_id", bookId);

  if (error) {
    return NextResponse.json(
      { error: error.message ?? "Could not remove from bookshelf." },
      { status: 400 }
    );
  }

  return NextResponse.json({ ok: true });
}
