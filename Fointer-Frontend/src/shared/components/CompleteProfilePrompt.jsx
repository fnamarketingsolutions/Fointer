import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { remindMyProfileLater } from "../../api/profile";
import { useAuth } from "../../context/AuthContext";
import {
  canDismissProfilePrompt,
  isProfileIdentityComplete,
  isProfilePage,
} from "../lib/profilePrompt";

export default function CompleteProfilePrompt() {
  const { user, loading, profilePromptNonce, refreshUser } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [dismissed, setDismissed] = useState(false);
  const [saving, setSaving] = useState(false);

  const profileComplete = isProfileIdentityComplete(user);
  const allowRemindLater = canDismissProfilePrompt(user);

  useEffect(() => {
    setDismissed(false);
  }, [profilePromptNonce]);

  const open =
    !loading
    && user
    && !dismissed
    && !isProfilePage(location.pathname)
    && !profileComplete;

  if (!open) return null;

  const handleRemindLater = async () => {
    if (!allowRemindLater || saving) return;
    setSaving(true);
    try {
      await remindMyProfileLater();
      if (refreshUser) await refreshUser();
      setDismissed(true);
    } catch {
      setDismissed(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-4 bg-black/55">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="complete-profile-title"
        className="w-full max-w-md rounded-2xl border border-fo-border bg-fo-surface text-fo-text shadow-2xl p-5 sm:p-6"
      >
        <h2 id="complete-profile-title" className="text-xl font-serif">
          Complete your profile 
        </h2>
        <p className="mt-2 text-sm text-fo-subtle leading-relaxed">
          Add your gender, age range, country, state, city, and postal code so
          people can get to know you. Bio and interests are optional.
        </p>
        <div className="mt-5 flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
          {allowRemindLater ? (
            <button
              type="button"
              onClick={handleRemindLater}
              disabled={saving}
              className="min-h-11 px-4 py-2 rounded-lg border border-fo-border text-sm font-semibold text-fo-muted hover:text-fo-text hover:border-fo-accent/40 disabled:opacity-60"
            >
              {saving ? "Saving…" : "Remind me later"}
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => navigate("/profile")}
            className="min-h-11 px-4 py-2 rounded-lg bg-fo-brand text-fo-brand-fg text-sm font-bold hover:bg-fo-brand-hover"
          >
            {allowRemindLater ? "Continue" : "Complete your profile"}
          </button>
        </div>
      </div>
    </div>
  );
}
