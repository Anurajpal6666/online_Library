import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { usernameToInternalEmail } from "@/lib/auth/username";

interface LoginPayload {
  username?: unknown;
  password?: unknown;
}

export async function POST(request: Request) {
  let body: LoginPayload;
  try {
    body = (await request.json()) as LoginPayload;
  } catch {
    return NextResponse.json(
      { error: "Invalid request. Please try again." },
      { status: 400 }
    );
  }

  const username =
    typeof body.username === "string" ? body.username.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!username && !password) {
    return NextResponse.json(
      {
        error: "Please enter your username and password.",
        fieldErrors: {
          username: "Please enter your username.",
          password: "Please enter your password.",
        },
      },
      { status: 400 }
    );
  }

  if (!username) {
    return NextResponse.json(
      {
        error: "Please enter your username.",
        fieldErrors: { username: "Please enter your username." },
      },
      { status: 400 }
    );
  }

  if (!password) {
    return NextResponse.json(
      {
        error: "Please enter your password.",
        fieldErrors: { password: "Please enter your password." },
      },
      { status: 400 }
    );
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: usernameToInternalEmail(username),
    password,
  });

  if (error) {
    return NextResponse.json(
      {
        error: "Incorrect username or password. Please try again.",
      },
      { status: 401 }
    );
  }

  return NextResponse.json({
    ok: true,
    redirectTo: "/dashboard",
  });
}
