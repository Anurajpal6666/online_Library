import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  usernameToInternalEmail,
  validateFullName,
  validatePassword,
  validateUsername,
} from "@/lib/auth/username";

interface RegisterPayload {
  fullName?: unknown;
  username?: unknown;
  password?: unknown;
}

export async function POST(request: Request) {
  let body: RegisterPayload;
  try {
    body = (await request.json()) as RegisterPayload;
  } catch {
    return NextResponse.json(
      { error: "Invalid request. Please try again." },
      { status: 400 }
    );
  }

  const fullName =
    typeof body.fullName === "string" ? body.fullName.trim() : "";
  const username =
    typeof body.username === "string" ? body.username.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  const fieldErrors: {
    fullName?: string;
    username?: string;
    password?: string;
  } = {};

  const fullNameError = validateFullName(fullName);
  if (fullNameError) fieldErrors.fullName = fullNameError;

  const usernameError = validateUsername(username);
  if (usernameError) fieldErrors.username = usernameError;

  const passwordError = validatePassword(password);
  if (passwordError) fieldErrors.password = passwordError;

  if (fieldErrors.fullName || fieldErrors.username || fieldErrors.password) {
    return NextResponse.json(
      {
        error: "Please fix the highlighted fields.",
        fieldErrors,
      },
      { status: 400 }
    );
  }

  const internalEmail = usernameToInternalEmail(username);
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signUp({
    email: internalEmail,
    password,
    options: {
      data: {
        full_name: fullName,
        username,
      },
    },
  });

  if (error) {
    const message = error.message.toLowerCase();
    if (
      message.includes("already registered") ||
      message.includes("already exists") ||
      message.includes("duplicate")
    ) {
      return NextResponse.json(
        {
          error: "That username is already taken. Please choose another.",
          fieldErrors: {
            username: "That username is already taken.",
          },
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        error: "Could not create your account right now. Please try again.",
      },
      { status: 400 }
    );
  }

  // Supabase may return a user with empty identities if the account already exists
  if (
    data.user &&
    Array.isArray(data.user.identities) &&
    data.user.identities.length === 0
  ) {
    return NextResponse.json(
      {
        error: "That username is already taken. Please choose another.",
        fieldErrors: {
          username: "That username is already taken.",
        },
      },
      { status: 409 }
    );
  }

  // If signUp didn't return an active session (e.g. email confirmation enabled on project),
  // our DB trigger already confirmed the internal username account, so sign in immediately.
  if (!data.session) {
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: internalEmail,
      password,
    });

    if (signInError) {
      return NextResponse.json(
        {
          error:
            "Account created, but automatic sign-in failed. Please log in with your new username.",
        },
        { status: 201 }
      );
    }
  }

  return NextResponse.json(
    {
      ok: true,
      redirectTo: "/dashboard",
    },
    { status: 201 }
  );
}
