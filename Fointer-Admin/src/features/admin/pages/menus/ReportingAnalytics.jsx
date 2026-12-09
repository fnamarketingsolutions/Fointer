import { useCallback, useEffect, useState } from "react";
import {
  LuBan as Ban,
  LuChartColumn as BarChart3,
  LuCircleCheck as CheckCircle2,
  LuFlag as Flag,
  LuFileText as FileText,
  LuLoaderCircle as Loader2,
  LuMessageCircle as MessageCircle,
  LuMonitor as Monitor,
  LuRefreshCw as RefreshCw,
  LuSearch as Search,
  LuShield as Shield,
  LuTrash2 as Trash2,
  LuUsers as Users,
  LuX as X,
  LuCircleX as XCircle
} from "react-icons/lu";
import ThemeSpinner, { PageLoader } from "../../../../shared/components/ThemeSpinner";
import {
  fetchAdminAnalytics,
  fetchAdminConversationMessages,
  fetchAdminReports,
  fetchAdminTraffic,
  fetchAdminTrafficUser,
  updateAdminReport,
} from "../../../../api/dashboard";
import { useToast } from "../../../../shared/components/feedback/ToastContext";
import AdminActionBtn from "../../../../shared/components/AdminActionBtn";
import AdminUserLink from "../../../../shared/components/AdminUserLink";
import { getErrorMessage } from "../../../../shared/utils/errors";
import { timeAgo } from "../../../../shared/utils/date";

const STATUS_FILTERS = [
  { id: "pending", label: "Pending" },
  { id: "actioned", label: "Actioned" },
  { id: "dismissed", label: "Dismissed" },
  { id: "all", label: "All" },
];

const STATUS_META = {
  pending: { label: "Pending", className: "text-fo-accent" },
  reviewed: { label: "Reviewed", className: "text-sky-400" },
  actioned: { label: "Actioned", className: "text-emerald-400" },
  dismissed: { label: "Dismissed", className: "text-fo-subtle" },
};

const VIEWS = [
  { id: "reports", label: "Reports" },
  { id: "analytics", label: "Analytics" },
  { id: "traffic", label: "Traffic" },
];

const TRAFFIC_RANGES = [
  { id: "7d", label: "7 days", days: 7 },
  { id: "30d", label: "30 days", days: 30 },
  { id: "90d", label: "90 days", days: 90 },
];

const TRAFFIC_PLATFORMS = [
  { id: "all", label: "All platforms" },
  { id: "web", label: "Web" },
  { id: "android", label: "Android" },
  { id: "ios", label: "iOS" },
];

const utcDayKey = (date = new Date()) => date.toISOString().slice(0, 10);

const rangeFromPreset = (presetId) => {
  const preset = TRAFFIC_RANGES.find((item) => item.id === presetId) || TRAFFIC_RANGES[1];
  const to = utcDayKey();
  const fromDate = new Date(`${to}T00:00:00.000Z`);
  fromDate.setUTCDate(fromDate.getUTCDate() - (preset.days - 1));
  return { from: utcDayKey(fromDate), to };
};

export default function ReportingAnalytics() {
  const { showToast } = useToast();
  const [view, setView] = useState("reports");
  const [status, setStatus] = useState("pending");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [reports, setReports] = useState([]);
  const [summary, setSummary] = useState({
    all: 0,
    pending: 0,
    actioned: 0,
    dismissed: 0,
    reviewed: 0,
  });
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [traffic, setTraffic] = useState(null);
  const [trafficLoading, setTrafficLoading] = useState(false);
  const [trafficRange, setTrafficRange] = useState("30d");
  const [trafficPlatform, setTrafficPlatform] = useState("all");
  const [trafficPathPrefix, setTrafficPathPrefix] = useState("");
  const [trafficUserId, setTrafficUserId] = useState(null);
  const [trafficUser, setTrafficUser] = useState(null);
  const [trafficUserLoading, setTrafficUserLoading] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [selected, setSelected] = useState(null);
  const [adminNote, setAdminNote] = useState("");
  const [conversationMessages, setConversationMessages] = useState([]);
  const [convLoading, setConvLoading] = useState(false);

  const loadReports = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAdminReports({
        status,
        ...(query.trim() ? { q: query.trim() } : {}),
      });
      setReports(data?.reports || []);
      setSummary(
        data?.summary || {
          all: 0,
          pending: 0,
          actioned: 0,
          dismissed: 0,
          reviewed: 0,
        }
      );
    } catch (err) {
      showToast(getErrorMessage(err, "Failed to load reports."));
      setReports([]);
    } finally {
      setLoading(false);
    }
  }, [status, query, showToast]);

  const loadAnalytics = useCallback(async () => {
    setAnalyticsLoading(true);
    try {
      const data = await fetchAdminAnalytics();
      setAnalytics(data?.analytics || null);
    } catch (err) {
      showToast(getErrorMessage(err, "Failed to load analytics."));
      setAnalytics(null);
    } finally {
      setAnalyticsLoading(false);
    }
  }, [showToast]);

  const trafficQueryParams = useCallback(() => {
    const { from, to } = rangeFromPreset(trafficRange);
    return {
      from,
      to,
      ...(trafficPlatform !== "all" ? { platform: trafficPlatform } : {}),
      ...(trafficPathPrefix.trim()
        ? { pathPrefix: trafficPathPrefix.trim() }
        : {}),
    };
  }, [trafficRange, trafficPlatform, trafficPathPrefix]);

  const loadTraffic = useCallback(async () => {
    setTrafficLoading(true);
    try {
      const data = await fetchAdminTraffic(trafficQueryParams());
      setTraffic(data?.traffic || null);
    } catch (err) {
      showToast(getErrorMessage(err, "Failed to load traffic."));
      setTraffic(null);
    } finally {
      setTrafficLoading(false);
    }
  }, [showToast, trafficQueryParams]);

  const loadTrafficUser = useCallback(
    async (userId) => {
      if (!userId) {
        setTrafficUser(null);
        return;
      }
      setTrafficUserLoading(true);
      try {
        const data = await fetchAdminTrafficUser(userId, trafficQueryParams());
        setTrafficUser(data || null);
      } catch (err) {
        showToast(getErrorMessage(err, "Failed to load user activity."));
        setTrafficUser(null);
      } finally {
        setTrafficUserLoading(false);
      }
    },
    [showToast, trafficQueryParams]
  );

  useEffect(() => {
    if (view === "reports") loadReports();
    else if (view === "analytics") loadAnalytics();
    else if (view === "traffic") loadTraffic();
  }, [view, loadReports, loadAnalytics, loadTraffic]);

  useEffect(() => {
    if (view !== "traffic") {
      setTrafficUserId(null);
      setTrafficUser(null);
      return;
    }
    if (trafficUserId) loadTrafficUser(trafficUserId);
  }, [view, trafficUserId, loadTrafficUser]);

  useEffect(() => {
    if (!selected || selected.targetType !== "conversation") {
      setConversationMessages([]);
      setConvLoading(false);
      return undefined;
    }

    const conversationId =
      selected.snapshot?.conversationId || selected.targetId;
    if (!conversationId) return undefined;

    let cancelled = false;
    const loadConversationMessages = async () => {
      setConvLoading(true);
      try {
        const data = await fetchAdminConversationMessages(conversationId);
        if (!cancelled) {
          setConversationMessages(data?.messages || []);
        }
      } catch {
        if (!cancelled) {
          const snapshotMessages = selected.snapshot?.messages || [];
          setConversationMessages(
            snapshotMessages.map((message, index) => ({
              id: `snapshot-${index}`,
              text: message.text,
              author: { name: message.authorName },
              createdAt: message.createdAt,
            }))
          );
        }
      } finally {
        if (!cancelled) setConvLoading(false);
      }
    };

    loadConversationMessages();
    return () => {
      cancelled = true;
    };
  }, [selected]);

  const handleAction = async (report, action) => {
    const labels = {
      dismiss: "Dismiss this report as not a violation?",
      delete_content: "Delete the reported content?",
      remove_listing: "Remove this listing from marketplace?",
      ban_author: "Ban the content author?",
      delete_and_ban: "Delete the content and ban the author?",
      warn_seller: "Send a policy warning to the seller?",
    };
    if (!window.confirm(labels[action] || "Continue?")) return;

    setBusyId(report.id);
    try {
      const data = await updateAdminReport(report.id, {
        action,
        adminNote: adminNote.trim(),
      });
      showToast(data?.message || "Report updated.");
      setSelected(null);
      setAdminNote("");
      await loadReports();
      if (view === "analytics") await loadAnalytics();
    } catch (err) {
      showToast(getErrorMessage(err, "Failed to update report."));
    } finally {
      setBusyId(null);
    }
  };

  const openReport = (report) => {
    setSelected(report);
    setAdminNote(report.adminNote || "");
  };

  const statCards = analytics
    ? [
        {
          label: "Pending reports",
          value: analytics.pendingReports,
          icon: Flag,
          tone: "text-fo-accent",
        },
        {
          label: "Reports this week",
          value: analytics.reportsThisWeek,
          icon: BarChart3,
          tone: "text-sky-400",
        },
        {
          label: "Actioned",
          value: analytics.actionedReports,
          icon: CheckCircle2,
          tone: "text-emerald-400",
        },
        {
          label: "Dismissed",
          value: analytics.dismissedReports,
          icon: XCircle,
          tone: "text-fo-subtle",
        },
        {
          label: "Total posts",
          value: analytics.totalPosts,
          icon: FileText,
          tone: "text-fo-accent",
        },
        {
          label: "Total comments",
          value: analytics.totalComments,
          icon: MessageCircle,
          tone: "text-fo-accent",
        },
        {
          label: "Users",
          value: analytics.totalUsers,
          icon: Users,
          tone: "text-fo-accent",
        },
        {
          label: "Banned users",
          value: analytics.bannedUsers,
          icon: Ban,
          tone: "text-red-400",
        },
      ]
    : [];

  return (
    <div className="w-full max-w-3xl mx-auto space-y-5">
      <header className="flex items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <h1 className="text-xl sm:text-2xl font-semibold text-fo-text">
            Reports & Analytics
          </h1>
          <p className="text-sm text-fo-subtle">
            Review reports, platform health, and traffic.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (view === "reports") loadReports();
            else if (view === "analytics") loadAnalytics();
            else loadTraffic();
          }}
          disabled={loading || analyticsLoading || trafficLoading}
          className="p-2 rounded-lg border border-fo-border text-fo-muted hover:text-fo-accent hover:border-fo-accent/40 transition-colors disabled:opacity-50 shrink-0"
          title="Refresh"
        >
          <RefreshCw
            size={16}
            className={
              loading || analyticsLoading || trafficLoading ? "animate-spin" : ""
            }
          />
        </button>
      </header>

      <div className="flex gap-1 p-1 rounded-xl bg-fo-bg border border-fo-border">
        {VIEWS.map((item) => {
          const active = view === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setView(item.id)}
              className={`flex-1 py-2 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
                active
                  ? "bg-[#1A1510] text-fo-accent border border-fo-accent/35"
                  : "text-fo-subtle hover:text-fo-text border border-transparent"
              }`}
            >
              {item.label}
              {item.id === "reports" && summary.pending ? (
                <span className="ml-1.5 text-[10px] opacity-70">
                  {summary.pending}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {view === "traffic" ? (
        <div className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
            <div className="flex gap-1 p-1 rounded-xl bg-fo-bg border border-fo-border">
              {TRAFFIC_RANGES.map((item) => {
                const active = trafficRange === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTrafficRange(item.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors ${
                      active
                        ? "bg-[#1A1510] text-fo-accent border border-fo-accent/35"
                        : "text-fo-subtle hover:text-fo-text border border-transparent"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
            <select
              value={trafficPlatform}
              onChange={(e) => setTrafficPlatform(e.target.value)}
              className="min-h-9 rounded-lg border border-fo-border bg-fo-surface px-2.5 text-xs text-fo-text"
            >
              {TRAFFIC_PLATFORMS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                loadTraffic();
              }}
              className="flex flex-1 gap-2 min-w-[180px]"
            >
              <input
                type="text"
                value={trafficPathPrefix}
                onChange={(e) => setTrafficPathPrefix(e.target.value)}
                placeholder="Path prefix e.g. /communities"
                className="flex-1 min-h-9 rounded-lg border border-fo-border bg-fo-surface px-2.5 text-xs text-fo-text placeholder:text-fo-subtle"
              />
              <button
                type="submit"
                className="min-h-9 px-3 rounded-lg border border-fo-border text-xs font-semibold text-fo-muted hover:text-fo-accent hover:border-fo-accent/40"
              >
                Apply
              </button>
            </form>
          </div>

          {trafficLoading ? (
            <PageLoader minHeight="py-14" size="md" />
          ) : !traffic ? (
            <div className="border border-dashed border-fo-border rounded-xl py-14 text-center text-sm text-fo-subtle">
              No traffic data yet. Browse the main site to start collecting
              pageviews.
            </div>
          ) : (
            <div className="space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {[
                  {
                    label: "Pageviews",
                    value: traffic.totals?.pageviews,
                    icon: BarChart3,
                  },
                  {
                    label: "Sessions",
                    value: traffic.totals?.sessions,
                    icon: Monitor,
                  },
                  {
                    label: "DAU",
                    value: traffic.totals?.dau,
                    icon: Users,
                  },
                  {
                    label: "WAU",
                    value: traffic.totals?.wau,
                    icon: Users,
                  },
                  {
                    label: "Signups",
                    value: traffic.totals?.signups,
                    icon: CheckCircle2,
                  },
                  {
                    label: "Bounce %",
                    value: traffic.totals?.bounceRate,
                    icon: Flag,
                  },
                ].map((card) => {
                  const Icon = card.icon;
                  return (
                    <div
                      key={card.label}
                      className="bg-fo-surface border border-fo-border rounded-xl p-3.5"
                    >
                      <Icon size={14} className="text-fo-accent" />
                      <p className="text-xl font-semibold text-fo-text mt-2 tabular-nums">
                        {card.value ?? 0}
                      </p>
                      <p className="text-[11px] text-fo-subtle mt-0.5">
                        {card.label}
                      </p>
                    </div>
                  );
                })}
              </div>

              {traffic.peakDay ? (
                <div className="rounded-xl border border-fo-border bg-fo-surface px-3.5 py-3 text-xs text-fo-muted">
                  Peak day:{" "}
                  <span className="text-fo-text font-semibold tabular-nums">
                    {traffic.peakDay.date}
                  </span>{" "}
                  with{" "}
                  <span className="text-fo-accent font-semibold tabular-nums">
                    {traffic.peakDay.pageviews}
                  </span>{" "}
                  pageviews (
                  <span className="tabular-nums">
                    {traffic.peakDay.sessions}
                  </span>{" "}
                  sessions).
                </div>
              ) : null}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <section className="bg-fo-surface border border-fo-border rounded-xl p-4 space-y-3">
                  <h3 className="text-sm font-semibold text-fo-text">
                    By day
                  </h3>
                  {(traffic.byDay || []).every(
                    (row) => !row.pageviews && !row.sessions
                  ) ? (
                    <p className="text-xs text-fo-subtle">
                      No pageviews in this range yet.
                    </p>
                  ) : (
                    <ul className="space-y-2 max-h-72 overflow-y-auto fointer-scrollbar pr-1">
                      {[...(traffic.byDay || [])].reverse().map((row) => {
                        const max = Math.max(
                          ...(traffic.byDay || []).map((d) => d.pageviews || 0),
                          1
                        );
                        const width = Math.max(
                          4,
                          Math.round(((row.pageviews || 0) / max) * 100)
                        );
                        return (
                          <li key={row.date} className="space-y-1">
                            <div className="flex items-center justify-between text-[11px] gap-2">
                              <span className="text-fo-subtle tabular-nums">
                                {row.date}
                              </span>
                              <span className="text-fo-accent tabular-nums shrink-0">
                                {row.pageviews} pv · {row.sessions} sess ·{" "}
                                {row.dau} dau
                              </span>
                            </div>
                            <div className="h-1.5 rounded-full bg-fo-bg overflow-hidden">
                              <div
                                className="h-full rounded-full bg-fo-accent/70"
                                style={{ width: `${width}%` }}
                              />
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </section>

                <section className="bg-fo-surface border border-fo-border rounded-xl p-4 space-y-3">
                  <h3 className="text-sm font-semibold text-fo-text">
                    By platform
                  </h3>
                  <ul className="space-y-2">
                    {(traffic.byPlatform || []).map((row) => (
                      <li
                        key={row.platform}
                        className="flex items-center justify-between text-xs gap-3"
                      >
                        <span className="text-fo-muted capitalize">
                          {row.platform}
                        </span>
                        <span className="text-fo-accent tabular-nums shrink-0">
                          {row.pageviews} pv · {row.sessions} sess
                        </span>
                      </li>
                    ))}
                  </ul>
                  <p className="text-[11px] text-fo-subtle pt-1">
                    iOS / Android stay at 0 until native apps send events.
                  </p>
                </section>
              </div>

              <section className="bg-fo-surface border border-fo-border rounded-xl p-4 space-y-3">
                <h3 className="text-sm font-semibold text-fo-text">
                  Top pages
                </h3>
                {(traffic.topPages || []).length === 0 ? (
                  <p className="text-xs text-fo-subtle">No pages yet.</p>
                ) : (
                  <ul className="space-y-2">
                    {traffic.topPages.map((row) => (
                      <li
                        key={row.path}
                        className="flex items-center justify-between text-xs gap-3"
                      >
                        <span className="text-fo-muted truncate font-mono">
                          {row.path}
                        </span>
                        <span className="text-fo-accent tabular-nums shrink-0">
                          {row.pageviews}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="bg-fo-surface border border-fo-border rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-fo-text">
                    Top users
                  </h3>
                  <p className="text-[11px] text-fo-subtle">
                    Logged-in activity only
                  </p>
                </div>
                {(traffic.topUsers || []).length === 0 ? (
                  <p className="text-xs text-fo-subtle">
                    No logged-in page activity in this range yet.
                  </p>
                ) : (
                  <ul className="space-y-1.5">
                    {traffic.topUsers.map((row) => {
                      const active = trafficUserId === row.id;
                      return (
                        <li key={row.id}>
                          <button
                            type="button"
                            onClick={() =>
                              setTrafficUserId(active ? null : row.id)
                            }
                            className={`w-full flex items-center justify-between gap-3 rounded-lg border px-2.5 py-2 text-left transition-colors ${
                              active
                                ? "border-fo-accent/40 bg-fo-accent/5"
                                : "border-fo-border hover:border-fo-accent/30"
                            }`}
                          >
                            <span className="min-w-0">
                              <span className="block text-xs font-semibold text-fo-text truncate">
                                {row.name}
                              </span>
                              <span className="block text-[11px] text-fo-subtle truncate">
                                @{row.username}
                              </span>
                            </span>
                            <span className="text-[11px] text-fo-accent tabular-nums shrink-0 text-right">
                              {row.pageviews} pages
                              <span className="block text-fo-subtle">
                                {row.uniquePages} unique · {row.activeLabel}
                              </span>
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>

              {trafficUserId ? (
                <section className="bg-fo-surface border border-fo-border rounded-xl p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-fo-text">
                        User activity
                      </h3>
                      {trafficUser?.user ? (
                        <p className="text-xs text-fo-subtle mt-0.5">
                          <AdminUserLink
                            userId={trafficUser.user.id}
                            className="text-fo-accent hover:underline"
                          >
                            {trafficUser.user.name} (@{trafficUser.user.username})
                          </AdminUserLink>
                          {" · "}
                          {trafficUser.summary?.pageviews || 0} pageviews ·{" "}
                          {trafficUser.summary?.activeLabel || "0s"}
                        </p>
                      ) : null}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setTrafficUserId(null);
                        setTrafficUser(null);
                      }}
                      className="p-1.5 rounded-lg border border-fo-border text-fo-muted hover:text-fo-text"
                      title="Close"
                    >
                      <X size={14} />
                    </button>
                  </div>

                  {trafficUserLoading ? (
                    <div className="py-8 flex justify-center">
                      <ThemeSpinner size="sm" />
                    </div>
                  ) : !trafficUser ? (
                    <p className="text-xs text-fo-subtle">
                      Could not load this user’s activity.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <h4 className="text-[12px] font-semibold text-fo-text">
                          Pages opened
                        </h4>
                        {(trafficUser.pages || []).length === 0 ? (
                          <p className="text-xs text-fo-subtle">No pages.</p>
                        ) : (
                          <ul className="space-y-1.5 max-h-64 overflow-y-auto fointer-scrollbar pr-1">
                            {trafficUser.pages.map((row) => (
                              <li
                                key={row.path}
                                className="flex items-start justify-between gap-2 text-[11px]"
                              >
                                <span className="text-fo-muted font-mono break-all">
                                  {row.path}
                                </span>
                                <span className="text-fo-accent tabular-nums shrink-0 text-right">
                                  {row.pageviews}×
                                  <span className="block text-fo-subtle">
                                    {row.activeLabel}
                                  </span>
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                      <div className="space-y-2">
                        <h4 className="text-[12px] font-semibold text-fo-text">
                          Recent visits
                        </h4>
                        {(trafficUser.recentViews || []).length === 0 ? (
                          <p className="text-xs text-fo-subtle">No visits.</p>
                        ) : (
                          <ul className="space-y-1.5 max-h-64 overflow-y-auto fointer-scrollbar pr-1">
                            {trafficUser.recentViews.map((row, index) => (
                              <li
                                key={`${row.path}-${row.at}-${index}`}
                                className="flex items-start justify-between gap-2 text-[11px]"
                              >
                                <span className="text-fo-muted font-mono break-all">
                                  {row.path}
                                </span>
                                <span className="text-fo-subtle tabular-nums shrink-0">
                                  {row.at ? timeAgo(row.at) : "—"}
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  )}
                </section>
              ) : null}
            </div>
          )}
        </div>
      ) : view === "analytics" ? (
        analyticsLoading ? (
          <PageLoader minHeight="py-14" size="md" />
        ) : !analytics ? (
          <div className="border border-dashed border-fo-border rounded-xl py-14 text-center text-sm text-fo-subtle">
            No analytics available.
          </div>
        ) : (
          <div className="space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {statCards.map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.label}
                    className="bg-fo-surface border border-fo-border rounded-xl p-3.5"
                  >
                    <Icon size={14} className={card.tone} />
                    <p className="text-xl font-semibold text-fo-text mt-2 tabular-nums">
                      {card.value ?? 0}
                    </p>
                    <p className="text-[11px] text-fo-subtle mt-0.5">
                      {card.label}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <section className="bg-fo-surface border border-fo-border rounded-xl p-4 space-y-3">
                <h3 className="text-sm font-semibold text-fo-text">
                  Reports by reason
                </h3>
                {(analytics.reportsByReason || []).length === 0 ? (
                  <p className="text-xs text-fo-subtle">No reports yet.</p>
                ) : (
                  <ul className="space-y-2">
                    {analytics.reportsByReason.map((row) => (
                      <li
                        key={row.reason}
                        className="flex items-center justify-between text-xs gap-3"
                      >
                        <span className="text-fo-muted truncate">
                          {row.label}
                        </span>
                        <span className="text-fo-accent tabular-nums shrink-0">
                          {row.count}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="bg-fo-surface border border-fo-border rounded-xl p-4 space-y-3">
                <h3 className="text-sm font-semibold text-fo-text">
                  Last 7 days
                </h3>
                {(analytics.reportsByDay || []).length === 0 ? (
                  <p className="text-xs text-fo-subtle">No reports this week.</p>
                ) : (
                  <ul className="space-y-2">
                    {analytics.reportsByDay.map((row) => (
                      <li
                        key={row.date}
                        className="flex items-center justify-between text-xs gap-3"
                      >
                        <span className="text-fo-subtle tabular-nums">
                          {row.date}
                        </span>
                        <span className="text-fo-accent tabular-nums">
                          {row.count}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                { label: "Communities", value: analytics.totalCommunities },
                { label: "Live events", value: analytics.liveEvents },
                { label: "Watch groups", value: analytics.watchGroups },
                { label: "Open queue", value: analytics.pendingReports },
              ].map((item) => (
                <div
                  key={item.label}
                  className="bg-fo-surface border border-fo-border rounded-xl p-3.5"
                >
                  <p className="text-[11px] text-fo-subtle">{item.label}</p>
                  <p className="text-lg font-semibold text-fo-text mt-1 tabular-nums">
                    {item.value ?? 0}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )
      ) : (
        <>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setQuery(search.trim());
            }}
            className="flex flex-col sm:flex-row gap-2"
          >
            <div className="relative flex-1">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-fo-subtle pointer-events-none"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search reports…"
                className="w-full bg-fo-surface border border-fo-border rounded-xl pl-9 pr-3 py-2.5 text-sm text-fo-text placeholder:text-fo-subtle focus:outline-none focus:border-fo-accent/50"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-fo-accent text-black text-sm font-semibold hover:bg-fo-accent-hover shrink-0"
            >
              Search
            </button>
          </form>

          <div className="flex gap-1 p-1 rounded-xl bg-fo-bg border border-fo-border overflow-x-auto">
            {STATUS_FILTERS.map((item) => {
              const active = status === item.id;
              const count = summary[item.id] ?? 0;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setStatus(item.id)}
                  className={`flex-1 min-w-[4.5rem] py-1.5 px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? "bg-[#1A1510] text-fo-accent border border-fo-accent/35"
                      : "text-fo-subtle hover:text-fo-text border border-transparent"
                  }`}
                >
                  {item.label}
                  <span className="ml-1 opacity-70">{count}</span>
                </button>
              );
            })}
          </div>

          {loading ? (
            <PageLoader minHeight="py-14" size="md" />
          ) : reports.length === 0 ? (
            <div className="border border-dashed border-fo-border rounded-xl py-14 text-center text-sm text-fo-subtle px-4 space-y-2">
              <Shield className="w-8 h-8 mx-auto text-fo-accent/40" />
              <p>
                {query
                  ? `No reports match “${query}”.`
                  : status === "pending"
                    ? "No pending reports. Great job."
                    : "No reports in this filter."}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {reports.map((report) => {
                const meta = STATUS_META[report.status] || STATUS_META.pending;
                return (
                  <article
                    key={report.id}
                    className="bg-fo-surface border border-fo-border hover:border-fo-accent/35 rounded-xl p-3.5 sm:p-4 transition-colors space-y-2.5"
                  >
                    <button
                      type="button"
                      onClick={() => openReport(report)}
                      className="w-full text-left space-y-1.5"
                    >
                      <div className="flex items-center gap-2 text-[11px] text-fo-subtle flex-wrap">
                        <span className={`font-medium ${meta.className}`}>
                          {meta.label}
                        </span>
                        <span>·</span>
                        <span className="text-fo-muted">
                          {report.reasonLabel}
                        </span>
                        <span>·</span>
                        <span className="capitalize">{report.targetType}</span>
                        <span>·</span>
                        <span>{timeAgo(report.createdAt)}</span>
                      </div>
                      <h2 className="text-sm font-semibold text-fo-text line-clamp-2 leading-snug">
                        {report.snapshot?.title ||
                          report.snapshot?.text?.slice(0, 80) ||
                          "Reported content"}
                      </h2>
                      {report.snapshot?.text ? (
                        <p className="text-xs text-fo-muted line-clamp-2 leading-relaxed">
                          {report.snapshot.text}
                        </p>
                      ) : null}
                      <p className="text-[11px] text-fo-subtle">
                        by {report.snapshot?.authorName || "Unknown"}
                        {report.snapshot?.communityName
                          ? ` · ${report.snapshot.communityName}`
                          : ""}
                        {" · reported by "}
                        {report.reporter?.name ||
                          report.reporter?.username ||
                          "User"}
                        {!report.targetExists ? (
                          <span className="text-red-400"> · Removed</span>
                        ) : null}
                      </p>
                    </button>

                    <div className="flex flex-wrap gap-1.5">
                      <AdminActionBtn
                        tone="primary"
                        onClick={() => openReport(report)}
                      >
                        Review
                      </AdminActionBtn>
                      {report.status === "pending" ? (
                        <>
                          <AdminActionBtn
                            disabled={busyId === report.id}
                            onClick={() => handleAction(report, "dismiss")}
                          >
                            <XCircle size={12} /> Dismiss
                          </AdminActionBtn>
                          <AdminActionBtn
                            tone="danger"
                            disabled={
                              busyId === report.id || !report.targetExists
                            }
                            onClick={() =>
                              handleAction(report, "delete_content")
                            }
                          >
                            <Trash2 size={12} /> Delete
                          </AdminActionBtn>
                        </>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {selected ? (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
          <div
            className="absolute inset-0 bg-black/75 backdrop-blur-[2px]"
            onClick={() => setSelected(null)}
          />
          <div className="relative w-full sm:max-w-lg max-h-[88vh] overflow-hidden flex flex-col bg-fo-surface border border-fo-border border-b-0 sm:border-b rounded-t-2xl sm:rounded-2xl shadow-2xl">
            <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-fo-border shrink-0">
              <h2 className="text-sm font-semibold text-fo-text">
                Report review
              </h2>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1.5 rounded-lg text-fo-muted hover:text-fo-text hover:bg-[#1A1510]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 p-4 sm:p-5 space-y-4">
              <div className="flex items-center gap-2 text-[11px] flex-wrap">
                <span
                  className={`font-medium ${
                    (STATUS_META[selected.status] || STATUS_META.pending)
                      .className
                  }`}
                >
                  {(STATUS_META[selected.status] || STATUS_META.pending).label}
                </span>
                <span className="text-fo-subtle">·</span>
                <span className="text-fo-muted">{selected.reasonLabel}</span>
                <span className="text-fo-subtle">·</span>
                <span className="text-fo-subtle capitalize">
                  {selected.targetType}
                </span>
              </div>

              <div className="space-y-1">
                {selected.snapshot?.title ? (
                  <h3 className="text-base font-semibold text-fo-text">
                    {selected.snapshot.title}
                  </h3>
                ) : null}
                {selected.targetType === "conversation" ? (
                  <div className="space-y-2">
                    <p className="text-[11px] uppercase tracking-wide text-fo-subtle">
                      Conversation messages
                    </p>
                    {convLoading ? (
                      <div className="flex justify-center py-6">
                        <ThemeSpinner size="sm" />
                      </div>
                    ) : conversationMessages.length ? (
                      <div className="max-h-64 overflow-y-auto space-y-2 rounded-xl border border-fo-border bg-fo-bg p-3">
                        {conversationMessages.map((message) => (
                          <div
                            key={message.id}
                            className="rounded-lg border border-fo-border/70 bg-fo-surface p-3"
                          >
                            <p className="text-[11px] text-fo-subtle mb-1">
                              {message.author?.name ||
                                message.author?.username ||
                                "User"}{" "}
                              · {timeAgo(message.createdAt)}
                            </p>
                            <p className="text-sm text-fo-text whitespace-pre-wrap break-words">
                              {message.text}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-fo-muted">
                        No messages found in this conversation.
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-fo-muted whitespace-pre-wrap break-words leading-relaxed">
                    {selected.snapshot?.text || "No text snapshot."}
                  </p>
                )}
                <p className="text-[11px] text-fo-subtle pt-1">
                  {selected.targetType === "conversation"
                    ? "Reported user"
                    : "Author"}
                  : {selected.snapshot?.authorName || "Unknown"}
                  {selected.snapshot?.authorId ? (
                    <>
                      {" · "}
                      <AdminUserLink
                        userId={selected.snapshot.authorId}
                        className="text-fo-accent hover:underline"
                      >
                        View user
                      </AdminUserLink>
                    </>
                  ) : null}
                </p>
                {!selected.targetExists ? (
                  <p className="text-[11px] text-red-400">
                    Original content is no longer on the platform.
                  </p>
                ) : null}
              </div>

              {selected.details ? (
                <div>
                  <p className="text-[11px] uppercase tracking-wide text-fo-subtle mb-1">
                    Reporter note
                  </p>
                  <p className="text-xs text-fo-muted whitespace-pre-wrap">
                    {selected.details}
                  </p>
                </div>
              ) : null}

              <p className="text-[11px] text-fo-subtle">
                Reported by{" "}
                {selected.reporter?.name ||
                  selected.reporter?.username ||
                  "User"}{" "}
                · {timeAgo(selected.createdAt)}
              </p>

              {selected.actionTaken ? (
                <p className="text-xs text-emerald-400">
                  Action taken: {selected.actionTaken}
                </p>
              ) : null}

              {selected.status === "pending" ? (
                <div>
                  <label className="block text-[11px] uppercase tracking-wide text-fo-subtle mb-1.5">
                    Admin note{" "}
                    <span className="normal-case tracking-normal text-fo-subtle">
                      (optional)
                    </span>
                  </label>
                  <textarea
                    value={adminNote}
                    onChange={(e) => setAdminNote(e.target.value)}
                    rows={2}
                    maxLength={500}
                    placeholder="Internal note about this decision…"
                    className="w-full bg-fo-bg border border-fo-border rounded-xl px-3 py-2.5 text-sm text-fo-text focus:outline-none focus:border-fo-accent/50 placeholder:text-fo-subtle resize-none"
                  />
                </div>
              ) : null}
            </div>

            {selected.status === "pending" ? (
              <div className="shrink-0 flex flex-wrap gap-1.5 px-4 py-3 border-t border-fo-border">
                <AdminActionBtn
                  disabled={busyId === selected.id}
                  onClick={() => handleAction(selected, "dismiss")}
                >
                  <XCircle size={12} /> Dismiss
                </AdminActionBtn>
                <AdminActionBtn
                  tone="danger"
                  disabled={busyId === selected.id || !selected.targetExists}
                  onClick={() =>
                    handleAction(
                      selected,
                      selected.targetType === "listing"
                        ? "remove_listing"
                        : "delete_content"
                    )
                  }
                >
                  <Trash2 size={12} />{" "}
                  {selected.targetType === "listing" ? "Remove" : "Delete"}
                </AdminActionBtn>
                {selected.targetType === "listing" ? (
                  <AdminActionBtn
                    disabled={
                      busyId === selected.id || !selected.snapshot?.authorId
                    }
                    onClick={() => handleAction(selected, "warn_seller")}
                  >
                    <Flag size={12} /> Warn seller
                  </AdminActionBtn>
                ) : null}
                <AdminActionBtn
                  tone="danger"
                  disabled={
                    busyId === selected.id || !selected.snapshot?.authorId
                  }
                  onClick={() => handleAction(selected, "ban_author")}
                >
                  <Ban size={12} /> Ban
                </AdminActionBtn>
                <AdminActionBtn
                  tone="danger"
                  disabled={
                    busyId === selected.id ||
                    !selected.targetExists ||
                    !selected.snapshot?.authorId
                  }
                  onClick={() => handleAction(selected, "delete_and_ban")}
                >
                  <Shield size={12} /> Delete & ban
                </AdminActionBtn>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
