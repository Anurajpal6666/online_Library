import { NextResponse } from "next/server";
import { verifyAdminForApi } from "@/lib/auth/adminApi";

export async function PATCH(request: Request) {
  const auth = await verifyAdminForApi();
  if (!auth.ok) return auth.response;

  let body: { id?: unknown; status?: unknown };
  try {
    body = (await request.json()) as { id?: unknown; status?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const id = typeof body.id === "string" ? body.id.trim() : "";
  const status = typeof body.status === "string" ? body.status.trim() : "";

  if (
    !id ||
    !["pending", "approved", "added", "declined"].includes(status)
  ) {
    return NextResponse.json(
      { error: "Valid request id and status are required." },
      { status: 400 }
    );
  }

  const { error } = await auth.supabase
    .from("book_requests")
    .update({ status })
    .eq("id", id);

  if (error) {
    return NextResponse.json(
      { error: error.message ?? "Could not update request." },
      { status: 400 }
    );
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const auth = await verifyAdminForApi();
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id")?.trim() ?? "";
  if (!id) {
    return NextResponse.json({ error: "Request id is required." }, { status: 400 });
  }

  const { error } = await auth.supabase
    .from("book_requests")
    .delete()
    .eq("id", id);

  if (error) {
    return NextResponse.json(
      { error: error.message ?? "Could not delete request." },
      { status: 400 }
    );
  }

  return NextResponse.json({ ok: true });
}
