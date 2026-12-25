
/** First name used in personalized greetings. */
export function getFirstName(name: string): string {
  const trimmed = name.trim();

  if (!trimmed) return "there";

  return trimmed.split(/\s+/)[0];
}

/** Two-letter monogram for avatars. */
export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) return "CS";
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
