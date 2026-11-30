/** Gender, age range, and full location are the required profile identity. */
export const isProfileIdentityComplete = (user) =>
  Boolean(
    String(user?.gender || "").trim()
    && String(user?.ageRange || "").trim()
    && String(user?.zipCode || "").trim()
    && String(user?.city || "").trim()
    && String(user?.state || "").trim()
    && String(user?.country || "").trim()
  );

export const isProfilePage = (pathname) => pathname === "/profile";

/** After this many "Remind me later" taps, only Complete remains. */
export const PROFILE_REMIND_LATER_MAX = 3;

export const readProfileRemindLaterCount = (user) => {
  const raw = Number(user?.profileRemindLaterCount);
  if (!Number.isFinite(raw) || raw < 0) return 0;
  return Math.min(PROFILE_REMIND_LATER_MAX, Math.floor(raw));
};

/** Prefer the server flag when present; otherwise derive from the count. */
export const canDismissProfilePrompt = (user) => {
  if (typeof user?.canRemindProfileLater === "boolean") {
    return user.canRemindProfileLater;
  }
  return readProfileRemindLaterCount(user) < PROFILE_REMIND_LATER_MAX;
};
