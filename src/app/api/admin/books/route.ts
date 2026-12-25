import { NextResponse } from "next/server";
import { verifyAdminForApi } from "@/lib/auth/adminApi";

interface BookInput {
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

export async function POST(request: Request) {
  const auth = await verifyAdminForApi();
  if (!auth.ok) return auth.response;

  let body: BookInput;
  try {
    body = (await request.json()) as BookInput;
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
    ? body.moodIds.filter((id): id is string => typeof id === "string" && id.length > 0)
    : [];

  if (!title) {
    return NextResponse.json(
      { error: "Book title is required." },
      { status: 400 }
    );
  }
  if (!author) {
    return NextResponse.json(
      { error: "Author name is required." },
      { status: 400 }
    );
  }
  if (!sectionId) {
    return NextResponse.json(
      { error: "Please select a category." },
      { status: 400 }
    );
  }

  const { data: created, error: insertError } = await auth.supabase
    .from("books")
    .insert({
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
      created_by: auth.userId,
    })
    .select("id")
    .single();

  if (insertError || !created) {
    return NextResponse.json(
      { error: insertError?.message ?? "Failed to add book." },
      { status: 400 }
    );
  }

  if (moodIds.length > 0) {
    const moodRows = moodIds.map((moodId) => ({
      book_id: created.id,
      mood_id: moodId,
    }));
    await auth.supabase.from("book_moods").insert(moodRows);
  }

  return NextResponse.json({ ok: true, id: created.id }, { status: 201 });
}
