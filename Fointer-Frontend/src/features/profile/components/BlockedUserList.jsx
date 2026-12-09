import { useCallback, useEffect, useState } from "react";
import { LuLoaderCircle as Loader2 } from "react-icons/lu";
import { listBlockedUsers, unblockUser } from "../../../api/blocks";
import ProfileAvatar from "../../../shared/components/ProfileAvatar";
import UserProfileLink from "../../../shared/components/UserProfileLink";
import { PageLoader } from "../../../shared/components/ThemeSpinner";
import { useToast } from "../../../shared/components/feedback/ToastContext";
import { normalizeUsername } from "../../../shared/services/profileLinks";

export default function BlockedUserList() {
  const { showToast } = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await listBlockedUsers();
      setUsers(data?.users || []);
    } catch (err) {
      setUsers([]);
      setError(err?.response?.data?.message || "Could not load blocked users.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleUnblock = async (item) => {
    const username = normalizeUsername(item.username);
    if (!username) return;
    setBusyId(String(item.id));
    try {
      const data = await unblockUser(username);
      setUsers((prev) => prev.filter((row) => String(row.id) !== String(item.id)));
      showToast(data?.message || "User unblocked.");
    } catch (err) {
      showToast(err?.response?.data?.message || "Could not unblock user.");
    } finally {
      setBusyId("");
    }
  };

  if (loading) {
    return <PageLoader minHeight="py-14" size="md" />;
  }

  if (error) {
    return (
      <div className="border border-dashed border-fo-border rounded-xl py-14 text-center space-y-3 px-4">
        <p className="text-sm text-fo-subtle">{error}</p>
        <button
          type="button"
          onClick={load}
          className="inline-flex items-center gap-2 min-h-9 px-4 rounded-full border border-fo-border text-[13px] font-medium text-fo-muted hover:text-fo-accent hover:border-fo-accent/40"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!users.length) {
    return (
      <div className="border border-dashed border-fo-border rounded-xl py-14 text-center text-sm text-fo-subtle px-4">
        No blocked users.
      </div>
    );
  }

  return (
    <ul className="space-y-2" aria-label="Blocked users">
      {users.map((item) => {
        const handle = normalizeUsername(item.username);
        const name = item.name || handle;
        const busy = busyId === String(item.id);
        return (
          <li
            key={item.id}
            className="flex items-center gap-3 bg-fo-surface border border-fo-border rounded-xl p-3"
          >
            <UserProfileLink
              username={handle}
              className="flex items-center gap-3 min-w-0 flex-1 hover:opacity-90"
            >
              <ProfileAvatar
                src={item.avatar}
                alt={name}
                name={name}
                className="w-10 h-10 rounded-full object-cover border border-fo-border shrink-0"
              />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-fo-text truncate">
                  {name}
                </p>
                <p className="text-xs text-fo-subtle truncate">@{handle}</p>
              </div>
            </UserProfileLink>
            <button
              type="button"
              onClick={() => handleUnblock(item)}
              disabled={busy}
              className="inline-flex items-center justify-center gap-1.5 min-h-8 px-3 rounded-full border border-fo-border text-[12px] font-semibold text-fo-text hover:border-fo-accent/40 hover:text-fo-accent disabled:opacity-60 shrink-0"
            >
              {busy ? <Loader2 size={13} className="animate-spin" /> : null}
              Unblock
            </button>
          </li>
        );
      })}
    </ul>
  );
}
