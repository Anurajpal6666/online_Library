import { NextResponse } from "next/server";
import { verifyAdminForApi } from "@/lib/auth/adminApi";

interface VideoPayload {
  title?: unknown;
  description?: unknown;
  videoUrl?: unknown;
  thumbnailUrl?: unknown;
  category?: unknown;
  durationMinutes?: unknown;
}

export async function POST(request: Request) {
  const auth = await verifyAdminForApi();
  if (!auth.ok) return auth.response;

  let body: VideoPayload;
  try {
    body = (await request.json()) as VideoPayload;
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const title = typeof body.title === "string" ? body.title.trim() : "";
  const videoUrl =
    typeof body.videoUrl === "string" ? body.videoUrl.trim() : "";
  const description =
    typeof body.description === "string" ? body.description.trim() : "";
  const thumbnailUrl =
    typeof body.thumbnailUrl === "string" && body.thumbnailUrl.trim()
      ? body.thumbnailUrl.trim()
      : null;
  const category =
    typeof body.category === "string" && body.category.trim()
      ? body.category.trim()
      : "General";
  const durationMinutes =
    typeof body.durationMinutes === "number" &&
    Number.isInteger(body.durationMinutes) &&
    body.durationMinutes > 0
      ? body.durationMinutes
      : null;

  if (!title || !videoUrl) {
    return NextResponse.json(
      { error: "Video title and URL are required." },
      { status: 400 }
    );
  }

  const { data, error } = await auth.supabase
    .from("videos")
    .insert({
      title,
      description,
      video_url: videoUrl,
      thumbnail_url: thumbnailUrl,
      category,
      duration_minutes: durationMinutes,
      created_by: auth.userId,
    })
    .select("id")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message ?? "Could not add video." },
      { status: 400 }
    );
  }

  return NextResponse.json({ ok: true, id: data.id }, { status: 201 });
}

export async function DELETE(request: Request) {
  const auth = await verifyAdminForApi();
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id")?.trim() ?? "";
  if (!id) {
    return NextResponse.json({ error: "Video id is required." }, { status: 400 });
  }

  const { error } = await auth.supabase.from("videos").delete().eq("id", id);
  if (error) {
    return NextResponse.json(
      { error: error.message ?? "Could not remove video." },
      { status: 400 }
    );
  }

  return NextResponse.json({ ok: true });
}
