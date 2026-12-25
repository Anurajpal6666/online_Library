import { NextResponse } from "next/server";
import { verifyAdminForApi } from "@/lib/auth/adminApi";

interface BookUpdateInput {
  title?: unknown;
  author?: unknown;
  sectionId?: unknown;
  description?: unknown;
  content?: unknown;
  coverUrl?: unknown;
  pdfUrl?: unknown;
  series?: unknown;
  publishedYear?: unknown;
  pageCount?: unknown;
  rating?: unknown;
  moodIds?: unknown;
}

function parseOptionalInt(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  if (!Number.isFinite(num) || !Number.isInteger(num)) return null;
  return num;
}

function parseOptionalRating(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0 || num > 5) return null;
  return Math.round(num * 10) / 10;
}

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await verifyAdminForApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;

  let body: BookUpdateInput;
  try {
    body = (await request.json()) as BookUpdateInput;
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const title = typeof body.title === "string" ? body.title.trim() : "";
  const author = typeof body.author === "string" ? body.author.trim() : "";
  const sectionId =
    typeof body.sectionId === "string" ? body.sectionId.trim() : "";
  const description =
    typeof body.description === "string" ? body.description.trim() : "";
  const content =
    typeof body.content === "string" && body.content.trim()
      ? body.content.trim()
      : null;
  const coverUrl =
    typeof body.coverUrl === "string" && body.coverUrl.trim()
      ? body.coverUrl.trim()
      : null;
  const pdfUrl =
    typeof body.pdfUrl === "string" && body.pdfUrl.trim()
      ? body.pdfUrl.trim()
      : null;
  const series =
    typeof body.series === "string" && body.series.trim()
      ? body.series.trim()
      : null;
  const publishedYear = parseOptionalInt(body.publishedYear);
  const pageCount = parseOptionalInt(body.pageCount);
  const rating = parseOptionalRating(body.rating);
  const moodIds = Array.isArray(body.moodIds)
    ? body.moodIds.filter((m): m is string => typeof m === "string" && m.length > 0)
    : [];

  if (!title || !author || !sectionId) {
    return NextResponse.json(
      { error: "Title, author, and category are required." },
      { status: 400 }
    );
  }

  const { error: updateError } = await auth.supabase
    .from("books")
    .update({
      title,
      author,
      section_id: sectionId,
      description,
      content,
      cover_url: coverUrl,
      pdf_url: pdfUrl,
      series,
      published_year: publishedYear,
      page_count: pageCount,
      rating,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (updateError) {
    return NextResponse.json(
      { error: updateError.message ?? "Failed to update book." },
      { status: 400 }
    );
  }

  // Replace book_moods cleanly
  await auth.supabase.from("book_moods").delete().eq("book_id", id);
  if (moodIds.length > 0) {
    const moodRows = moodIds.map((moodId) => ({
      book_id: id,
      mood_id: moodId,
    }));
    await auth.supabase.from("book_moods").insert(moodRows);
  }

  return NextResponse.json({ ok: true, id });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const auth = await verifyAdminForApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;

  const { error: deleteError } = await auth.supabase
    .from("books")
    .delete()
    .eq("id", id);

  if (deleteError) {
    return NextResponse.json(
      { error: deleteError.message ?? "Failed to delete book." },
      { status: 400 }
    );
  }

  return NextResponse.json({ ok: true, id });
}
