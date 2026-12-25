import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { validateFullName } from "@/lib/auth/username";

interface ProfileUpdatePayload {
  fullName?: unknown;
}

export async function PATCH(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: ProfileUpdatePayload;
  try {
    body = (await request.json()) as ProfileUpdatePayload;
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  const fullName =
    typeof body.fullName === "string" ? body.fullName.trim() : "";
  const fullNameError = validateFullName(fullName);

  if (fullNameError) {
    return NextResponse.json(
      { error: fullNameError, fieldErrors: { fullName: fullNameError } },
      { status: 400 }
    );
  }

  const { data: updated, error: updateError } = await supabase
    .from("profiles")
    .update({ full_name: fullName })
    .eq("id", user.id)
    .select("id, full_name, username, role")
    .single();

  if (updateError || !updated) {
    return NextResponse.json(
      { error: "Could not save your profile changes. Please try again." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    profile: updated,
  });
}
