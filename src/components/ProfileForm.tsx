"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { validateFullName } from "@/lib/auth/username";

interface ProfileFormProps {
  initialFullName: string;
  username: string;
  role: string;
}

export function ProfileForm({
  initialFullName,
  username,
  role,
}: ProfileFormProps) {
  const router = useRouter();
  const [fullName, setFullName] = useState(initialFullName);
  const [error, setError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSavedMessage(null);

    const validationError = validateFullName(fullName);
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsSaving(true);
    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName: fullName.trim() }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        setError(data.error ?? "Could not save your profile.");
        return;
      }

      setSavedMessage("Profile updated.");
      router.refresh();
    } catch {
      setError("Unable to reach the server. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {savedMessage && (
        <div
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800"
        >
          {savedMessage}
        </div>
      )}

      <div>
        <label
          htmlFor="profile-fullname"
          className="mb-1.5 block text-sm font-medium text-[#181c24]"
        >
          Full name
        </label>
        <input
          id="profile-fullname"
          name="fullName"
          type="text"
          value={fullName}
          onChange={(e) => {
            setFullName(e.target.value);
            if (error) setError(null);
            if (savedMessage) setSavedMessage(null);
          }}
          className="w-full rounded-lg border border-[#d5dae3] bg-white px-3.5 py-2.5 text-sm text-[#181c24] transition focus:border-[#4b70d0] focus:outline-none focus:ring-2 focus:ring-[#4b70d0]/20"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="profile-username"
            className="mb-1.5 block text-sm font-medium text-[#181c24]"
          >
            Username
          </label>
          <input
            id="profile-username"
            type="text"
            value={username}
            disabled
            className="w-full cursor-not-allowed rounded-lg border border-[#e2e5eb] bg-[#f6f6f3] px-3.5 py-2.5 text-sm text-[#5f6775]"
          />
        </div>

        <div>
          <label
            htmlFor="profile-role"
            className="mb-1.5 block text-sm font-medium text-[#181c24]"
          >
            Account role
          </label>
          <input
            id="profile-role"
            type="text"
            value={role === "admin" ? "Admin" : "Reader"}
            disabled
            className="w-full cursor-not-allowed rounded-lg border border-[#e2e5eb] bg-[#f6f6f3] px-3.5 py-2.5 text-sm text-[#5f6775]"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={isSaving}
        className="inline-flex cursor-pointer items-center justify-center rounded-lg bg-[#4b70d0] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#3c5fb8] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSaving ? "Saving..." : "Save changes"}
      </button>
    </form>
  );
}
