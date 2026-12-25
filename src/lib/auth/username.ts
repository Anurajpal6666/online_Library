export const USERNAME_REGEX = /^[a-zA-Z0-9_.-]{3,30}$/;

const INTERNAL_EMAIL_DOMAIN = "users.onlinelibrary.app";

export function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase();
}

export function usernameToInternalEmail(username: string): string {
  return `${normalizeUsername(username)}@${INTERNAL_EMAIL_DOMAIN}`;
}

export function validateUsername(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return "Please enter a username.";
  }
  if (trimmed.length < 3) {
    return "Username must be at least 3 characters.";
  }
  if (trimmed.length > 30) {
    return "Username must be 30 characters or fewer.";
  }
  if (!USERNAME_REGEX.test(trimmed)) {
    return "Use only letters, numbers, dots, hyphens, or underscores.";
  }
  return null;
}

export function validateFullName(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return "Please enter your full name.";
  }
  if (trimmed.length > 100) {
    return "Full name must be 100 characters or fewer.";
  }
  return null;
}

export function validatePassword(raw: string): string | null {
  if (!raw) {
    return "Please enter a password.";
  }
  if (raw.length < 6) {
    return "Password must be at least 6 characters.";
  }
  return null;
}
