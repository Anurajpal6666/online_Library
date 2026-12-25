import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

interface BookRequestPayload {
  title?: unknown;
  author?: unknown;
  category?: unknown;
  notes?: unknown;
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

  let body: BookRequestPayload;
  try {
    body = (await request.json()) as BookRequestPayload;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const title = typeof body.title === "string" ? body.title.trim() : "";
  const author = typeof body.author === "string" ? body.author.trim() : "";
  const category =
    typeof body.category === "string" && body.category.trim()
      ? body.category.trim()
      : "General";
  const notes = typeof body.notes === "string" ? body.notes.trim() : "";

  if (!title) {
    return NextResponse.json(
      { error: "Please enter the book title you want to request." },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("book_requests")
    .insert({
      user_id: user.id,
      title,
      author,
      category,
      notes,
    })
    .select("id")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message ?? "Could not submit your request." },
      { status: 400 }
    );
  }

  return NextResponse.json({ ok: true, id: data.id }, { status: 201 });
}
