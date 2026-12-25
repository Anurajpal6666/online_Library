"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import {
  validateFullName,
  validatePassword,
  validateUsername,
} from "@/lib/auth/username";

interface FieldErrors {
  fullName?: string;
  username?: string;
  password?: string;
}

export function RegisterForm() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fullNameRef = useRef<HTMLInputElement>(null);
  const usernameRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const nextErrors: FieldErrors = {};
    const fullNameErr = validateFullName(fullName);
    const usernameErr = validateUsername(username);
    const passwordErr = validatePassword(password);

    if (fullNameErr) nextErrors.fullName = fullNameErr;
    if (usernameErr) nextErrors.username = usernameErr;
    if (passwordErr) nextErrors.password = passwordErr;

    if (nextErrors.fullName || nextErrors.username || nextErrors.password) {
      setFieldErrors(nextErrors);
      if (nextErrors.fullName) {
        fullNameRef.current?.focus();
      } else if (nextErrors.username) {
        usernameRef.current?.focus();
      } else {
        passwordRef.current?.focus();
      }
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          username: username.trim(),
          password,
        }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        redirectTo?: string;
        error?: string;
        fieldErrors?: FieldErrors;
      };

      if (!response.ok || !data.ok) {
        if (data.fieldErrors) {
          setFieldErrors(data.fieldErrors);
        }
        setFormError(
          data.error ?? "Could not create your account. Please try again."
        );
        return;
      }

      router.push(data.redirectTo ?? "/dashboard");
      router.refresh();
    } catch {
      setFormError("Unable to reach the server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {formError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
        >
          {formError}
        </div>
      )}

      <div>
        <label
          htmlFor="fullName"
          className="mb-1.5 block text-sm font-medium text-[#181c24]"
        >
          Full name
        </label>
        <input
          ref={fullNameRef}
          id="fullName"
          name="fullName"
          type="text"
          autoComplete="name"
          value={fullName}
          onChange={(e) => {
            setFullName(e.target.value);
            if (fieldErrors.fullName) {
              setFieldErrors((prev) => ({ ...prev, fullName: undefined }));
            }
            if (formError) setFormError(null);
          }}
          aria-invalid={Boolean(fieldErrors.fullName)}
          aria-describedby={fieldErrors.fullName ? "fullname-error" : undefined}
          placeholder="Enter your full name"
          className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-[15px] text-[#181c24] placeholder-[#8b93a1] transition focus:outline-none focus:ring-2 ${
            fieldErrors.fullName
              ? "border-red-400 focus:border-red-500 focus:ring-red-200"
              : "border-[#d5dae3] hover:border-[#b5becd] focus:border-[#4b70d0] focus:ring-[#4b70d0]/20"
          }`}
        />
        {fieldErrors.fullName && (
          <p
            id="fullname-error"
            role="alert"
            className="mt-1.5 text-xs font-medium text-red-600"
          >
            {fieldErrors.fullName}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="register-username"
          className="mb-1.5 block text-sm font-medium text-[#181c24]"
        >
          Username
        </label>
        <input
          ref={usernameRef}
          id="register-username"
          name="username"
          type="text"
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          value={username}
          onChange={(e) => {
            setUsername(e.target.value);
            if (fieldErrors.username) {
              setFieldErrors((prev) => ({ ...prev, username: undefined }));
            }
            if (formError) setFormError(null);
          }}
          aria-invalid={Boolean(fieldErrors.username)}
          aria-describedby={
            fieldErrors.username ? "register-username-error" : "username-hint"
          }
          placeholder="Choose a unique username"
          className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-[15px] text-[#181c24] placeholder-[#8b93a1] transition focus:outline-none focus:ring-2 ${
            fieldErrors.username
              ? "border-red-400 focus:border-red-500 focus:ring-red-200"
              : "border-[#d5dae3] hover:border-[#b5becd] focus:border-[#4b70d0] focus:ring-[#4b70d0]/20"
          }`}
        />
        {fieldErrors.username ? (
          <p
            id="register-username-error"
            role="alert"
            className="mt-1.5 text-xs font-medium text-red-600"
          >
            {fieldErrors.username}
          </p>
        ) : (
          <p id="username-hint" className="mt-1 text-xs text-[#6f7785]">
            3–30 characters: letters, numbers, dots, hyphens, or underscores.
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="register-password"
          className="mb-1.5 block text-sm font-medium text-[#181c24]"
        >
          Password
        </label>
        <div className="relative">
          <input
            ref={passwordRef}
            id="register-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (fieldErrors.password) {
                setFieldErrors((prev) => ({ ...prev, password: undefined }));
              }
              if (formError) setFormError(null);
            }}
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={
              fieldErrors.password ? "register-password-error" : "password-hint"
            }
            placeholder="Create a password"
            className={`w-full rounded-lg border bg-white py-2.5 pl-3.5 pr-16 text-[15px] text-[#181c24] placeholder-[#8b93a1] transition focus:outline-none focus:ring-2 ${
              fieldErrors.password
                ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                : "border-[#d5dae3] hover:border-[#b5becd] focus:border-[#4b70d0] focus:ring-[#4b70d0]/20"
            }`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            className="absolute inset-y-1 right-1 inline-flex cursor-pointer items-center rounded-md px-2.5 text-xs font-semibold text-[#5f6775] transition hover:bg-[#f1f3f6] hover:text-[#181c24]"
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
        {fieldErrors.password ? (
          <p
            id="register-password-error"
            role="alert"
            className="mt-1.5 text-xs font-medium text-red-600"
          >
            {fieldErrors.password}
          </p>
        ) : (
          <p id="password-hint" className="mt-1 text-xs text-[#6f7785]">
            At least 6 characters.
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-1 flex w-full cursor-pointer items-center justify-center rounded-lg bg-[#4b70d0] px-4 py-2.5 text-[15px] font-semibold text-white transition hover:bg-[#3c5fb8] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4b70d0]"
      >
        {isSubmitting ? "Creating account..." : "Create account"}
      </button>

      <div className="pt-2 text-center">
        <p className="text-sm text-[#5f6775]">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-[#4b70d0] underline-offset-4 hover:underline"
          >
            Log in
          </Link>
        </p>
      </div>
    </form>
  );
}
