export const normalizeUsername = (value) =>
  String(value || "")
    .trim()
    .replace(/^@+/, "");

/** Standard handle for links: lowercase, no spaces. */
export const sanitizeUsernameForLink = (value) =>
  normalizeUsername(value)
    .toLowerCase()
    .replace(/[^a-z0-9._]/g, "")
    .slice(0, 30);

export const userProfilePath = (author, currentUser) => {
  const raw = normalizeUsername(
    typeof author === "string" ? author : author?.username
  );
  if (!raw) return null;

  const me = normalizeUsername(currentUser?.username);
  if (currentUser && me && me.toLowerCase() === raw.toLowerCase()) {
    return "/profile";
  }

  // Prefer sanitized path; backend still resolves legacy spaced handles.
  const forUrl = sanitizeUsernameForLink(raw) || raw;
  return `/users/${encodeURIComponent(forUrl)}`;
};
