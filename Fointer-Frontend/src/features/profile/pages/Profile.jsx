import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  LuAward as Award,
  LuCamera as Camera,
  LuChevronRight as ChevronRight,
  LuEye as Eye,
  LuEyeOff as EyeOff,
  LuLoaderCircle as Loader2,
  LuRefreshCw as RefreshCw,
  LuSave as Save,
  LuShare2 as Share2,
  LuBan as Ban,
  LuShield as Shield,
  LuTrash2 as Trash2,
  LuUsers as Users,
} from "react-icons/lu";
import {
  fetchMyProfile,
  updateMyPassword,
  updateMyProfile,
} from "../../../api/profile";
import { uploadMedia } from "../../../api/uploads";
import { useAuth } from "../../../context/AuthContext";
import { MAX_FILE_SIZE } from "../../../shared/constants/uploads";
import { useToast } from "../../../shared/components/feedback/ToastContext";
import ProfileAvatar from "../../../shared/components/ProfileAvatar";
import ProfilePhotoViewer from "../../../shared/components/ProfilePhotoViewer";
import InterestSuggestions from "../../../shared/components/InterestSuggestions";
import LocationFields from "../../../shared/components/LocationFields";
import ThemeToggle from "../../../shared/components/ThemeToggle";
import {
  communitySegment,
  postSegment,
} from "../../../shared/services/entityLinks";
import { AGE_RANGES, ageRangeError } from "../../../shared/lib/ageRange";
import { postalCodeError } from "../../../shared/lib/postalCode";
import { normalizeUsername } from "../../../shared/services/profileLinks";
import { formatCommunityType } from "../../../shared/utils/community";
import { timeAgo } from "../../../shared/utils/date";
import FollowUserList from "../components/FollowUserList";
import BlockedUserList from "../components/BlockedUserList";
import InviteFriendsCard from "../components/InviteFriendsCard";
import SendFeedbackCard from "../components/SendFeedbackCard";

const TABS = [
  { id: "profile", label: "Profile" },
  { id: "posts", label: "My Posts" },
  { id: "followers", label: "Followers" },
  { id: "following", label: "Following" },
  { id: "blocked", label: "Blocked" },
  { id: "communities", label: "Communities" },
  { id: "security", label: "Security" },
  { id: "subscription", label: "Ad-Free" },
  { id: "referral", label: "Referral Link" },
  { id: "feedback", label: "Feedback" },
];

const sanitizeUsernameInput = (value) =>
  String(value || "")
    .trim()
    .replace(/^@+/, "")
    .toLowerCase()
    .replace(/[^a-z0-9._]/g, "")
    .slice(0, 30);

const EMPTY_FORM = {
  name: "",
  username: "",
  bio: "",
  interests: "",
  city: "",
  state: "",
  country: "",
  zipCode: "",
  address: "",
  phone: "",
  gender: "",
  ageRange: "",
};

const EMPTY_PASSWORD = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

const cardClass =
  "bg-fo-surface border border-fo-border rounded-xl p-3.5 sm:p-4";

const fieldClass =
  "w-full bg-fo-bg border border-fo-border rounded-lg px-3 py-2.5 text-sm text-fo-text placeholder:text-fo-subtle focus:outline-none focus:border-fo-accent/50 focus-visible:ring-2 focus-visible:ring-fo-accent/40";

const labelClass =
  "block text-xs uppercase tracking-wide text-fo-subtle mb-1.5";

const tabBtnClass = (active) =>
  `shrink-0 py-2 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fo-accent/40 ${
    active
      ? "bg-fo-surface-3 text-fo-accent border border-fo-accent/35"
      : "text-fo-subtle hover:text-fo-text border border-transparent"
  }`;

const listLinkClass =
  "group block bg-fo-surface border border-fo-border hover:border-fo-accent/35 rounded-xl p-3.5 sm:p-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fo-accent/40";

function formFromProfile(p) {
  return {
    name: p?.name || "",
    username: sanitizeUsernameInput(p?.username),
    bio: p?.bio || "",
    interests: (p?.interests || []).join(", "),
    city: p?.city || "",
    state: p?.state || "",
    country: p?.country || "",
    zipCode: p?.zipCode || "",
    address: p?.address || "",
    phone: p?.phone || "",
    gender: p?.gender || "",
    ageRange: p?.ageRange || "",
  };
}

function postPath(post) {
  const postSeg = postSegment(post) || post.id;
  const communitySeg = post.community
    ? communitySegment(post.community) || post.community.id
    : null;
  return communitySeg
    ? `/communities/${communitySeg}/posts/${postSeg}`
    : `/post/${postSeg}`;
}

export default function Profile() {
  const { refreshUser } = useAuth();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const setupMode = searchParams.get("setup") === "1";
  const tabFromUrl = searchParams.get("tab");
  const initialTab = TABS.some((t) => t.id === tabFromUrl) ? tabFromUrl : "profile";
  const [tab, setTab] = useState(initialTab);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [avatarSaving, setAvatarSaving] = useState(false);
  const [photoOpen, setPhotoOpen] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [passwordForm, setPasswordForm] = useState(EMPTY_PASSWORD);
  const [passwordVisibility, setPasswordVisibility] = useState({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false,
  });
  const avatarInputRef = useRef(null);

  useEffect(() => {
    const next = searchParams.get("tab");
    if (next && TABS.some((t) => t.id === next) && next !== tab) {
      setTab(next);
    }
  }, [searchParams, tab]);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchMyProfile();
      const p = data?.profile;
      setProfile(p || null);
      setForm(formFromProfile(p));
    } catch (err) {
      setProfile(null);
      const message =
        err?.response?.data?.message || "Failed to load profile.";
      setError(message);
      showToast(message);
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const interestList = useMemo(
    () =>
      form.interests
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    [form.interests]
  );

  const addInterest = (raw) => {
    const value = String(raw || "").trim().replace(/^#/, "");
    if (!value) return;
    if (interestList.some((tag) => tag.toLowerCase() === value.toLowerCase())) {
      return;
    }
    const next = [...interestList, value].slice(0, 20);
    setForm((p) => ({ ...p, interests: next.join(", ") }));
  };

  const removeInterest = (tag) => {
    const next = interestList.filter(
      (item) => item.toLowerCase() !== String(tag || "").toLowerCase()
    );
    setForm((p) => ({ ...p, interests: next.join(", ") }));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();

    if (!form.gender) {
      showToast("Gender is required.");
      return;
    }
    const ageError = ageRangeError(form.ageRange);
    if (ageError) {
      showToast(ageError);
      return;
    }
    if (!String(form.country || "").trim()) {
      showToast("Country is required.");
      return;
    }
    if (!String(form.state || "").trim()) {
      showToast("State is required.");
      return;
    }
    if (!String(form.city || "").trim()) {
      showToast("City is required.");
      return;
    }
    const postalError = postalCodeError(form.zipCode);
    if (postalError) {
      showToast(postalError);
      return;
    }

    const next = {
      name: form.name.trim(),
      username: sanitizeUsernameInput(form.username),
      bio: form.bio.trim(),
      interests: interestList,
      city: form.city.trim(),
      state: form.state.trim(),
      country: form.country.trim(),
      zipCode: form.zipCode.trim(),
      address: form.address.trim(),
      phone: form.phone.trim(),
      gender: form.gender,
      ageRange: form.ageRange,
    };
    const prevInterests = profile?.interests || [];
    const unchanged =
      next.name === (profile?.name || "") &&
      next.username === normalizeUsername(profile?.username) &&
      next.bio === (profile?.bio || "") &&
      next.city === (profile?.city || "") &&
      next.state === (profile?.state || "") &&
      next.country === (profile?.country || "") &&
      next.zipCode === (profile?.zipCode || "") &&
      next.address === (profile?.address || "") &&
      next.phone === (profile?.phone || "") &&
      next.gender === (profile?.gender || "") &&
      next.ageRange === (profile?.ageRange || "") &&
      next.interests.length === prevInterests.length &&
      next.interests.every((t, i) => t === prevInterests[i]);

    if (unchanged) {
      showToast("Nothing to change.");
      return;
    }

    setSaving(true);
    try {
      const data = await updateMyProfile(next);
      showToast(data?.message || "Profile updated.");

      const updated = data?.user || data?.profile;
      if (updated) {
        const cleanedUsername = normalizeUsername(updated.username);
        const nextProfile = { ...updated, username: cleanedUsername };
        setProfile((prev) => (prev ? { ...prev, ...nextProfile } : nextProfile));
        setForm(formFromProfile(nextProfile));
      }

      if (refreshUser) await refreshUser();
    } catch (err) {
      showToast(err?.response?.data?.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const handlePassword = async (e) => {
    e.preventDefault();
    setPasswordSaving(true);
    try {
      const data = await updateMyPassword(passwordForm);
      showToast(data?.message || "Password updated.");
      setPasswordForm(EMPTY_PASSWORD);
    } catch (err) {
      showToast(err?.response?.data?.message || "Failed to update password.");
    } finally {
      setPasswordSaving(false);
    }
  };

  const handleAvatarSelect = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (file.size > MAX_FILE_SIZE) {
      showToast("Selected image is too large. Max size is 5 MB.");
      return;
    }

    setAvatarSaving(true);
    try {
      const upload = await uploadMedia(file, "fointer/avatars");
      const avatarUrl = upload?.media?.url;
      if (!avatarUrl) throw new Error("Upload did not return an image URL.");

      const data = await updateMyProfile({ avatar: upload.media });
      showToast(data?.message || "Profile photo updated.");

      const updated = data?.user || data?.profile;
      if (updated) {
        setProfile((prev) => (prev ? { ...prev, ...updated } : prev));
      }
      if (refreshUser) await refreshUser();
    } catch (err) {
      showToast(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to update profile photo."
      );
    } finally {
      setAvatarSaving(false);
    }
  };

  const togglePasswordVisibility = (field) => {
    setPasswordVisibility((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  if (loading) {
    return (
      <div className="w-full max-w-3xl mx-auto space-y-5" aria-busy="true">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-2">
            <div className="h-7 w-32 rounded-lg bg-fo-surface-hover animate-pulse" />
            <div className="h-4 w-56 rounded bg-fo-surface-hover animate-pulse" />
          </div>
          <div className="h-10 w-10 rounded-lg bg-fo-surface-hover animate-pulse shrink-0" />
        </div>
        <div className={`${cardClass} animate-pulse space-y-3`}>
          <div className="flex gap-4">
            <div className="w-16 h-16 rounded-full bg-fo-surface-hover shrink-0" />
            <div className="flex-1 space-y-2 py-1">
              <div className="h-5 w-40 rounded bg-fo-surface-hover" />
              <div className="h-3 w-28 rounded bg-fo-surface-hover" />
              <div className="h-3 w-48 rounded bg-fo-surface-hover" />
            </div>
          </div>
        </div>
        <div className="h-11 rounded-xl bg-fo-surface-hover animate-pulse" />
        <span className="sr-only">Loading profile…</span>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="w-full max-w-3xl mx-auto space-y-4">
        <header className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-semibold text-fo-text">
            Profile
          </h1>
          <p className="text-sm text-fo-subtle">
            Manage your profile, posts, connections, communities, security, and
            referral link.
          </p>
        </header>
        <div className="border border-dashed border-fo-border rounded-xl py-14 px-4 text-center space-y-3">
          <p className="text-sm text-fo-text font-medium">
            Could not load profile
          </p>
          <p className="text-xs text-fo-subtle">
            {error || "Your profile is unavailable right now."}
          </p>
          <button
            type="button"
            onClick={load}
            className="inline-flex items-center gap-2 min-h-10 px-4 rounded-lg border border-fo-border text-xs font-semibold text-fo-muted hover:text-fo-accent hover:border-fo-accent/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fo-accent/40"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const handle = normalizeUsername(profile.username);
  const communityCount =
    profile.stats?.communitiesJoined || profile.communities?.length || 0;
  const postCount = profile.stats?.posts || profile.posts?.length || 0;
  const followerCount = profile.stats?.followers ?? 0;
  const followingCount = profile.stats?.following ?? 0;

  const stats = [
    { id: "posts", count: postCount, label: "posts" },
    { id: "communities", count: communityCount, label: "communities" },
    { id: "followers", count: followerCount, label: "followers" },
    { id: "following", count: followingCount, label: "following" },
  ];

  const tabItems = TABS.map((item) => {
    if (item.id === "communities") {
      return {
        ...item,
        shortLabel: "Communities",
        label: `Communities (${communityCount})`,
      };
    }
    if (item.id === "posts") {
      return {
        ...item,
        shortLabel: "Posts",
        label: `My Posts (${postCount})`,
      };
    }
    if (item.id === "followers") {
      return {
        ...item,
        shortLabel: "Followers",
        label: `Followers (${followerCount})`,
      };
    }
    if (item.id === "following") {
      return {
        ...item,
        shortLabel: "Following",
        label: `Following (${followingCount})`,
      };
    }
    return { ...item, shortLabel: item.label };
  });
  const selectTab = (tabId) => {
    setTab(tabId);
    const next = new URLSearchParams(searchParams);
    if (tabId === "profile") next.delete("tab");
    else next.set("tab", tabId);
    setSearchParams(next, { replace: true });
  };
  return (
    <div className="w-full min-w-0 max-w-3xl mx-auto space-y-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1 min-w-0">
          <h1 className="text-xl sm:text-2xl font-semibold text-fo-text">
            Profile
          </h1>
          <p className="text-sm text-fo-subtle">
            Manage your profile, posts, connections, communities, security, and
            referral link.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => selectTab("referral")}
            className="inline-flex items-center gap-1.5 min-h-10 px-3 rounded-lg bg-fo-accent text-black text-xs font-semibold hover:brightness-95 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fo-accent/40"
          >
            <Share2 size={14} aria-hidden />
            Referral Link
          </button>
          <button
            type="button"
            onClick={load}
            disabled={loading}
            title="Refresh"
            aria-label="Refresh profile"
            className="inline-flex items-center justify-center min-h-10 min-w-10 rounded-lg border border-fo-border text-fo-muted hover:text-fo-accent hover:border-fo-accent/40 transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fo-accent/40"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </header>

      {setupMode ? (
        <div className="rounded-xl border border-fo-accent/35 bg-fo-accent/10 px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-fo-text">
              Finish setting up your profile
            </p>
            <p className="text-xs text-fo-subtle mt-0.5">
              Add a bio, interests, and location so others can get to know you.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              const next = new URLSearchParams(searchParams);
              next.delete("setup");
              setSearchParams(next, { replace: true });
            }}
            className="inline-flex items-center justify-center min-h-9 px-3 rounded-lg border border-fo-border text-xs font-semibold text-fo-muted hover:text-fo-accent hover:border-fo-accent/40 transition-colors shrink-0"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      <div className={cardClass}>
        <div className="flex items-start gap-4">
          <div className="relative w-fit shrink-0 self-start">
            <button
              type="button"
              onClick={() => {
                if (profile.avatar) setPhotoOpen(true);
                else avatarInputRef.current?.click();
              }}
              disabled={avatarSaving}
              title={profile.avatar ? "View profile photo" : "Add profile photo"}
              aria-label={profile.avatar ? "View profile photo" : "Add profile photo"}
              className="relative rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fo-accent/40 disabled:opacity-70"
            >
              <ProfileAvatar
                src={profile.avatar}
                alt={profile.name || "Profile"}
                name={profile.name || profile.username}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover border border-fo-border"
              />
            </button>
            <button
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              disabled={avatarSaving}
              title="Change photo"
              aria-label="Change profile photo"
              className="absolute -bottom-1 -right-1 inline-flex h-8 w-8 items-center justify-center rounded-full border border-fo-border bg-fo-surface text-fo-text shadow-sm hover:text-fo-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fo-accent/40 disabled:opacity-70"
            >
              {avatarSaving ? (
                <Loader2 size={14} className="animate-spin text-fo-accent" />
              ) : (
                <Camera size={14} />
              )}
            </button>
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarSelect}
              disabled={avatarSaving}
            />
          </div>

          <div className="min-w-0 flex-1 space-y-3">
            <div className="min-w-0">
              <h2 className="text-xl sm:text-2xl font-semibold text-fo-text truncate">
                {profile.name || "Member"}
              </h2>
              <p className="text-sm text-fo-muted truncate">@{handle}</p>
              {profile.email ? (
                <p className="text-xs text-fo-subtle break-all">{profile.email}</p>
              ) : null}
            </div>

            {profile.bio ? (
              <p className="text-sm text-fo-muted leading-relaxed line-clamp-3">
                {profile.bio}
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <div
        className="flex gap-1 p-1 w-full min-w-0 max-w-full rounded-xl bg-fo-bg border border-fo-border overflow-x-auto overscroll-x-contain fointer-scrollbar [-webkit-overflow-scrolling:touch]"
        role="tablist"
        aria-label="Profile sections"
      >
        {tabItems.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => selectTab(item.id)}
              className={tabBtnClass(active)}
            >
              <span className="sm:hidden">{item.shortLabel || item.label}</span>
              <span className="hidden sm:inline">{item.label}</span>
            </button>
          );
        })}
      </div>

      {tab === "profile" && (
        <div className="space-y-4">
          <form
            onSubmit={handleSaveProfile}
            className="bg-fo-surface border border-fo-border rounded-xl p-4 sm:p-5 space-y-4"
          >
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="profile-name" className={labelClass}>
                  Display name <span className="text-red-500">*</span>
                </label>
                <input
                  id="profile-name"
                  value={form.name}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, name: e.target.value }))
                  }
                  className={fieldClass}
                />
              </div>
              <div>
                <label htmlFor="profile-username" className={labelClass}>
                  Username <span className="text-red-500">*</span>
                </label>
                <input
                  id="profile-username"
                  value={form.username}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      username: sanitizeUsernameInput(e.target.value),
                    }))
                  }
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  minLength={3}
                  maxLength={30}
                  className={`${fieldClass} lowercase`}
                />
                <p className="mt-1 text-[11px] text-fo-subtle">
                  Lowercase only. Letters, numbers, underscores, and dots. No
                  spaces.
                </p>
              </div>
            </div>

            <div>
              <label htmlFor="profile-email" className={labelClass}>
                Email <span className="text-red-500">*</span>
              </label>
              <input
                id="profile-email"
                value={profile.email || ""}
                disabled
                className={`${fieldClass} opacity-60 cursor-not-allowed`}
              />
            </div>

            <div className="pt-1 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-fo-muted">
                Appearance
              </h3>
              <div className="flex items-center justify-between gap-4 rounded-xl border border-fo-border bg-fo-bg px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-fo-text">Theme</p>
                  <p className="text-xs text-fo-subtle mt-0.5">
                    Switch between dark and light mode.
                  </p>
                </div>
                <ThemeToggle showLabel />
              </div>
            </div>

            <div className="pt-1 space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-fo-muted">
                Contact & location
              </h3>

              <div>
                <label htmlFor="profile-phone" className={labelClass}>
                  Phone number
                </label>
                <input
                  id="profile-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, phone: e.target.value }))
                  }
                  placeholder="+1 (555) 123-4567"
                  className={fieldClass}
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="profile-gender" className={labelClass}>
                    Gender <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="profile-gender"
                    value={form.gender}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, gender: e.target.value }))
                    }
                    required
                    className={fieldClass}
                  >
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="profile-age-range" className={labelClass}>
                    Age range <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="profile-age-range"
                    value={form.ageRange}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, ageRange: e.target.value }))
                    }
                    required
                    className={fieldClass}
                  >
                    <option value="">Select age range</option>
                    {AGE_RANGES.map((range) => (
                      <option key={range} value={range}>
                        {range}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <LocationFields
                value={{
                  zipCode: form.zipCode,
                  state: form.state,
                  city: form.city,
                  country: form.country,
                  address: form.address,
                }}
                onChange={(location) =>
                  setForm((current) => ({ ...current, ...location }))
                }
                inputClass={fieldClass}
                labelClass={labelClass}
                locationRequired
              />
            </div>

            <div>
              <label htmlFor="profile-bio" className={labelClass}>
                Bio
              </label>
              <textarea
                id="profile-bio"
                value={form.bio}
                onChange={(e) =>
                  setForm((p) => ({ ...p, bio: e.target.value }))
                }
                rows={3}
                maxLength={500}
                placeholder="Tell others about yourself…"
                className={`${fieldClass} resize-y`}
              />
              <p className="text-xs text-fo-subtle text-right mt-1">
                {form.bio.length}/500
              </p>
            </div>

            <div>
              <label className={labelClass}>Interests</label>
              <InterestSuggestions
                selected={interestList}
                onAdd={addInterest}
                onRemove={removeInterest}
                inputClass={fieldClass}
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 min-h-10 px-4 rounded-lg bg-fo-accent text-black text-sm font-semibold disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fo-accent/40"
            >
              {saving ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Save size={14} />
              )}
              Save profile
            </button>
          </form>

          <section className="bg-fo-surface border border-fo-border rounded-xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Award size={15} className="text-fo-accent" aria-hidden />
              <h3 className="text-sm font-semibold text-fo-text">
                Achievements
              </h3>
            </div>
            {!profile.achievements?.length ? (
              <p className="text-xs text-fo-subtle">
                Join communities and post to unlock badges.
              </p>
            ) : (
              <div className="space-y-2">
                {profile.achievements.map((badge) => (
                  <div
                    key={badge.id}
                    className="flex items-start gap-3 p-3 rounded-lg border border-fo-border bg-fo-bg"
                    title={badge.description}
                  >
                    <Award
                      size={14}
                      className="text-fo-accent mt-0.5 shrink-0"
                      aria-hidden
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-fo-text">
                        {badge.label}
                      </p>
                      <p className="text-xs text-fo-subtle mt-0.5">
                        {badge.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {tab === "subscription" && (
        <section className={`${cardClass} space-y-3`}>
          <div className="flex items-center gap-2">
            <Shield size={15} className="text-fo-accent" aria-hidden />
            <h3 className="text-sm font-semibold text-fo-text">
              Ad-Free Subscription
            </h3>
          </div>
          <p className="text-xs text-fo-subtle leading-relaxed">
            Remove designated third-party display ads. Sponsored Marketplace
            Listings and organic content stay visible.
          </p>
          <Link
            to="/subscription"
            className="inline-flex items-center gap-2 min-h-10 px-4 rounded-lg bg-fo-accent text-black text-sm font-semibold hover:bg-fo-accent-hover"
          >
            Manage subscription
            <ChevronRight size={14} aria-hidden />
          </Link>
        </section>
      )}

      {tab === "security" && (
        <div className="space-y-3">
          <section className="bg-fo-surface border border-fo-border rounded-xl p-4 sm:p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Users size={15} className="text-fo-accent" aria-hidden />
              <h3 className="text-sm font-semibold text-fo-text">
                Follow privacy
              </h3>
            </div>
            <p className="text-xs text-fo-subtle">
              Counts stay visible on your public profile. Hide only the
              individual people in each list.
            </p>
            <div className="space-y-3">
              {[
                {
                  key: "hideFollowersList",
                  label: "Hide followers list",
                  description:
                    "Others can see your follower count, but not who follows you.",
                },
                {
                  key: "hideFollowingList",
                  label: "Hide following list",
                  description:
                    "Others can see your following count, but not who you follow.",
                },
              ].map(({ key, label, description }) => {
                const checked = Boolean(profile[key]);
                return (
                  <label
                    key={key}
                    className="flex items-start gap-3 cursor-pointer select-none"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={saving}
                      onChange={async (e) => {
                        const next = e.target.checked;
                        setSaving(true);
                        try {
                          const data = await updateMyProfile({ [key]: next });
                          const updated = data?.user || data?.profile;
                          if (updated) {
                            setProfile((prev) =>
                              prev ? { ...prev, ...updated } : prev
                            );
                          } else {
                            setProfile((prev) =>
                              prev ? { ...prev, [key]: next } : prev
                            );
                          }
                          showToast(
                            data?.message ||
                              (next
                                ? "List hidden from others."
                                : "List visible to others.")
                          );
                        } catch (err) {
                          showToast(
                            err?.response?.data?.message ||
                              "Failed to update privacy."
                          );
                        } finally {
                          setSaving(false);
                        }
                      }}
                      className="mt-1 rounded border-fo-border text-fo-accent focus:ring-fo-accent/40"
                    />
                    <span className="min-w-0">
                      <span className="block text-sm font-medium text-fo-text">
                        {label}
                      </span>
                      <span className="block text-xs text-fo-subtle mt-0.5">
                        {description}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
          </section>

          <section className="bg-fo-surface border border-fo-border rounded-xl p-4 sm:p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Shield size={15} className="text-fo-accent" aria-hidden />
              <h3 className="text-sm font-semibold text-fo-text">
                Change password
              </h3>
            </div>

            {!profile.hasPassword ? (
              <p className="text-sm text-fo-subtle">
                This account uses social login. Password changes are not
                available.
              </p>
            ) : (
              <form onSubmit={handlePassword} className="space-y-3 max-w-md">
                {[
                  {
                    key: "currentPassword",
                    id: "password-current",
                    label: "Current password",
                    placeholder: "Current password",
                  },
                  {
                    key: "newPassword",
                    id: "password-new",
                    label: "New password",
                    placeholder: "New password (uppercase, lowercase, number)",
                  },
                  {
                    key: "confirmPassword",
                    id: "password-confirm",
                    label: "Confirm new password",
                    placeholder: "Confirm new password",
                  },
                ].map(({ key, id, label, placeholder }) => (
                  <div key={key}>
                    <label htmlFor={id} className={labelClass}>
                      {label}
                    </label>
                    <div className="relative">
                      <input
                        id={id}
                        type={passwordVisibility[key] ? "text" : "password"}
                        value={passwordForm[key]}
                        onChange={(e) =>
                          setPasswordForm((p) => ({
                            ...p,
                            [key]: e.target.value,
                          }))
                        }
                        placeholder={placeholder}
                        required
                        minLength={key === "currentPassword" ? undefined : 8}
                        className={`${fieldClass} pr-11`}
                      />
                      <button
                        type="button"
                        onClick={() => togglePasswordVisibility(key)}
                        className="absolute inset-y-0 right-0 px-3 text-fo-muted hover:text-fo-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fo-accent/40 rounded"
                        title={
                          passwordVisibility[key]
                            ? "Hide password"
                            : "Show password"
                        }
                        aria-label={
                          passwordVisibility[key]
                            ? "Hide password"
                            : "Show password"
                        }
                      >
                        {passwordVisibility[key] ? (
                          <EyeOff size={16} />
                        ) : (
                          <Eye size={16} />
                        )}
                      </button>
                    </div>
                  </div>
                ))}
                <button
                  type="submit"
                  disabled={passwordSaving}
                  className="inline-flex items-center gap-2 min-h-10 px-4 rounded-lg border border-fo-accent/40 text-fo-accent text-sm font-semibold disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fo-accent/40"
                >
                  {passwordSaving ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : null}
                  Update password
                </button>
              </form>
            )}
          </section>

          <section className="bg-fo-surface border border-red-500/30 rounded-xl p-4 sm:p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Trash2 size={15} className="text-red-400" aria-hidden />
              <h3 className="text-sm font-semibold text-fo-text">
                Danger zone
              </h3>
            </div>
            <p className="text-xs text-fo-subtle leading-relaxed">
              Permanently delete your account, posts, listings, and personal
              data. Messages you sent may stay visible to others as{" "}
              <span className="text-fo-text">Deleted User</span>. This cannot
              be undone.{" "}
              <Link
                to="/user-delete"
                className="text-fo-accent hover:underline"
              >
                Full instructions
              </Link>
            </p>
            <Link
              to="/delete-me"
              className="inline-flex items-center gap-2 min-h-10 px-4 rounded-lg border border-red-500/40 text-red-400 text-sm font-semibold hover:bg-red-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40"
            >
              <Trash2 size={14} aria-hidden />
              Delete account
            </Link>
          </section>
        </div>
      )}

      {tab === "communities" && (
        <section className="space-y-2.5" aria-label="Communities">
          {!profile.communities?.length ? (
            <div className="border border-dashed border-fo-border rounded-xl py-14 text-center text-sm text-fo-subtle">
              No communities joined yet.
            </div>
          ) : (
            profile.communities.map((community) => (
              <Link
                key={community.id}
                to={`/communities/${communitySegment(community) || community.id}`}
                className={`${listLinkClass} flex items-center gap-3`}
              >
                {community.coverImage ? (
                  <img
                    src={community.coverImage}
                    alt=""
                    className="w-11 h-11 rounded-lg object-cover border border-fo-border shrink-0"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-lg bg-fo-surface-3 border border-fo-border flex items-center justify-center shrink-0">
                    <Users size={16} className="text-fo-accent/70" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-fo-text group-hover:text-fo-accent transition-colors truncate">
                    {community.name}
                  </p>
                  <p className="text-xs text-fo-subtle mt-0.5">
                    {formatCommunityType(community.type)}
                    <span className="mx-1">·</span>
                    <span className="capitalize">
                      {community.membershipRole || "member"}
                    </span>
                  </p>
                </div>
                <ChevronRight
                  size={16}
                  className="text-fo-subtle shrink-0"
                  aria-hidden
                />
              </Link>
            ))
          )}
        </section>
      )}

      {tab === "posts" && (
        <section className="space-y-2.5" aria-label="Posts">
          {!profile.posts?.length ? (
            <div className="border border-dashed border-fo-border rounded-xl py-14 text-center text-sm text-fo-subtle">
              No posts yet.
            </div>
          ) : (
            profile.posts.map((post) => (
              <Link
                key={post.id}
                to={postPath(post)}
                className={`${listLinkClass} space-y-1`}
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-semibold text-fo-text group-hover:text-fo-accent transition-colors line-clamp-2 min-w-0">
                    {post.title || "Untitled"}
                  </p>
                  <ChevronRight
                    size={16}
                    className="text-fo-subtle shrink-0 mt-0.5"
                    aria-hidden
                  />
                </div>
                <p className="text-xs text-fo-subtle">
                  {post.community?.name || "Public"}
                  {post.createdAt ? ` · ${timeAgo(post.createdAt)}` : ""}
                </p>
              </Link>
            ))
          )}
        </section>
      )}

      {tab === "followers" && handle ? (
        <FollowUserList username={handle} mode="followers" />
      ) : null}

      {tab === "following" && handle ? (
        <FollowUserList username={handle} mode="following" />
      ) : null}

      {tab === "blocked" ? (
        <section className="space-y-3" aria-label="Blocked users">
          <div>
            <h2 className="text-lg font-semibold text-fo-text inline-flex items-center gap-2">
              <Ban size={16} className="text-fo-accent" aria-hidden />
              Blocked users
            </h2>
            <p className="text-sm text-fo-subtle mt-1">
              People you blocked can’t message you or show up in your feed until
              you unblock them.
            </p>
          </div>
          <BlockedUserList />
        </section>
      ) : null}

      {tab === "referral" && (
        <section className="space-y-3" aria-label="Referral link">
          <div>
            <h2 className="text-lg font-semibold text-fo-text">Referral Link</h2>
            <p className="text-sm text-fo-subtle mt-1">
              Copy or share your personal link and track people who join.
            </p>
          </div>
          <InviteFriendsCard />
        </section>
      )}

      {tab === "feedback" ? (
        <section className="space-y-3" aria-label="Send feedback">
          <div>
            <h2 className="text-lg font-semibold text-fo-text">Feedback</h2>
            <p className="text-sm text-fo-subtle mt-1">
              Tell us how Fointer is working for you. We read every submission.
            </p>
          </div>
          <SendFeedbackCard />
        </section>
      ) : null}
      <ProfilePhotoViewer
        src={photoOpen ? profile?.avatar : ""}
        alt={profile?.name || profile?.username || "Profile photo"}
        onClose={() => setPhotoOpen(false)}
      />
    </div>
  );
}