import { useCallback, useEffect, useMemo, useState } from "react";
import {
  LuArchive as Archive,
  LuCircleCheck as CheckCircle2,
  LuInbox as Inbox,
  LuLoaderCircle as Loader2,
  LuMessageSquareText as MessageSquareText,
  LuPencil as Pencil,
  LuPlus as Plus,
  LuRefreshCw as RefreshCw,
  LuSearch as Search,
  LuStar as Star,
  LuX as X,
} from "react-icons/lu";
import { PageLoader } from "../../../../shared/components/ThemeSpinner";
import {
  createAdminFeedbackCategory,
  fetchAdminFeedback,
  fetchAdminFeedbackCategories,
  updateAdminFeedback,
  updateAdminFeedbackCategory,
} from "../../services/adminService";
import AdminActionBtn from "../../../../shared/components/AdminActionBtn";
import AdminUserLink from "../../../../shared/components/AdminUserLink";
import { useToast } from "../../../../shared/components/feedback/ToastContext";
import { getErrorMessage } from "../../../../shared/utils/errors";
import { timeAgo } from "../../../../shared/utils/date";

const PAGE_TABS = [
  { id: "inbox", label: "Inbox" },
  { id: "categories", label: "Categories" },
];

const STATUS_FILTERS = [
  { id: "all", label: "All" },
  { id: "new", label: "New" },
  { id: "reviewed", label: "Reviewed" },
  { id: "archived", label: "Archived" },
];

const STATUS_META = {
  new: { label: "New", className: "text-fo-accent" },
  reviewed: { label: "Reviewed", className: "text-emerald-400" },
  archived: { label: "Archived", className: "text-fo-subtle" },
};

const inputClass =
  "w-full bg-fo-surface-hover border border-fo-border rounded-lg p-2.5 text-xs text-fo-text placeholder:text-fo-subtle focus:outline-none focus:border-fo-accent";

const Stars = ({ value }) => (
  <span className="inline-flex items-center gap-0.5 text-fo-accent" aria-label={`${value} of 5`}>
    {Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        size={12}
        className={i < value ? "fill-current" : "text-fo-border"}
      />
    ))}
  </span>
);

export default function FeedbackManagement() {
  const { showToast } = useToast();
  const [pageTab, setPageTab] = useState("inbox");
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    new: 0,
    reviewed: 0,
    archived: 0,
    thisWeek: 0,
    avgRating: 0,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState("new");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const [adminNote, setAdminNote] = useState("");

  const loadCategories = useCallback(async () => {
    const data = await fetchAdminFeedbackCategories();
    setCategories(data?.categories || []);
  }, []);

  const loadFeedback = useCallback(async () => {
    const data = await fetchAdminFeedback({
      status: filter === "all" ? undefined : filter,
      q: query || undefined,
      limit: 50,
      page: 1,
    });
    setItems(data?.feedback || []);
    setStats(
      data?.stats || {
        total: 0,
        new: 0,
        reviewed: 0,
        archived: 0,
        thisWeek: 0,
        avgRating: 0,
      }
    );
  }, [filter, query]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      await Promise.all([loadCategories(), loadFeedback()]);
    } catch (err) {
      showToast(getErrorMessage(err, "Failed to load feedback."));
    } finally {
      setLoading(false);
    }
  }, [loadCategories, loadFeedback, showToast]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (selected) setAdminNote(selected.adminNote || "");
  }, [selected]);

  const resetForm = () => {
    setName("");
    setEditingId(null);
  };

  const startEdit = (category) => {
    setEditingId(category.id);
    setName(category.name || "");
  };

  const handleSaveCategory = async (event) => {
    event.preventDefault();
    const nextName = name.trim();
    if (!nextName) {
      showToast("Category name is required.");
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        await updateAdminFeedbackCategory(editingId, { name: nextName });
        showToast("Category updated.");
      } else {
        await createAdminFeedbackCategory({ name: nextName, isActive: true });
        showToast("Category created.");
      }
      resetForm();
      await loadCategories();
    } catch (err) {
      showToast(getErrorMessage(err, "Failed to save category."));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (category) => {
    setUpdatingId(category.id);
    try {
      await updateAdminFeedbackCategory(category.id, {
        isActive: !category.isActive,
      });
      await loadCategories();
    } catch (err) {
      showToast(getErrorMessage(err, "Failed to update category."));
    } finally {
      setUpdatingId(null);
    }
  };

  const handleUpdateFeedback = async (id, payload) => {
    setUpdatingId(id);
    try {
      const data = await updateAdminFeedback(id, payload);
      showToast(data?.message || "Feedback updated.");
      if (data?.feedback) {
        setSelected(data.feedback);
        setItems((prev) =>
          prev.map((row) => (row.id === id ? data.feedback : row))
        );
      }
      await loadFeedback();
    } catch (err) {
      showToast(getErrorMessage(err, "Failed to update feedback."));
    } finally {
      setUpdatingId(null);
    }
  };

  const counts = useMemo(
    () => ({
      all: stats.total,
      new: stats.new,
      reviewed: stats.reviewed,
      archived: stats.archived,
    }),
    [stats]
  );

  return (
    <div className="w-full max-w-3xl mx-auto space-y-5">
      <header className="flex items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <h1 className="text-xl sm:text-2xl font-semibold text-fo-text">
            Feedback
          </h1>
          <p className="text-xs text-fo-subtle">
            Manage feedback categories and review ratings users send from their
            profile.
          </p>
        </div>
        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="p-2 rounded-lg border border-fo-border text-fo-muted hover:text-fo-accent hover:border-fo-accent/40 transition-colors disabled:opacity-50 shrink-0"
          title="Refresh"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
        </button>
      </header>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {[
          { label: "Avg rating", value: stats.avgRating || 0 },
          { label: "New", value: stats.new || 0 },
          { label: "This week", value: stats.thisWeek || 0 },
          { label: "Total", value: stats.total || 0 },
        ].map((card) => (
          <div
            key={card.label}
            className="bg-fo-surface border border-fo-border rounded-xl p-3.5"
          >
            <p className="text-xl font-semibold text-fo-text tabular-nums">
              {card.value}
            </p>
            <p className="text-[11px] text-fo-subtle mt-0.5">{card.label}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-1 p-1 rounded-xl bg-fo-bg border border-fo-border">
        {PAGE_TABS.map((tab) => {
          const active = pageTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setPageTab(tab.id)}
              className={`flex-1 py-2 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
                active
                  ? "bg-[#1A1510] text-fo-accent border border-fo-accent/35"
                  : "text-fo-subtle hover:text-fo-text border border-transparent"
              }`}
            >
              {tab.label}
              <span className="ml-1.5 text-[10px] opacity-70">
                {tab.id === "inbox" ? counts.new : categories.length}
              </span>
            </button>
          );
        })}
      </div>

      {pageTab === "categories" ? (
        <section className="space-y-4">
          <form
            onSubmit={handleSaveCategory}
            className="bg-fo-surface border border-fo-border rounded-xl p-4 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-fo-text">
                {editingId ? "Edit category" : "New category"}
              </p>
              {editingId ? (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-fo-subtle hover:text-fo-text p-1"
                  title="Cancel edit"
                >
                  <X size={16} />
                </button>
              ) : null}
            </div>
            <label className="block space-y-1.5">
              <span className="text-[11px] uppercase tracking-wide text-fo-subtle">
                Name
              </span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Bug, Idea, UX…"
                className={inputClass}
                maxLength={80}
              />
            </label>
            <div className="flex justify-end">
              <AdminActionBtn type="submit" tone="accent" disabled={saving}>
                {saving ? (
                  <Loader2 size={12} className="animate-spin" />
                ) : editingId ? (
                  <Pencil size={12} />
                ) : (
                  <Plus size={12} />
                )}
                {editingId ? "Save changes" : "Create category"}
              </AdminActionBtn>
            </div>
          </form>

          {loading ? (
            <PageLoader minHeight="py-14" size="md" />
          ) : categories.length === 0 ? (
            <div className="border border-dashed border-fo-border rounded-xl py-14 text-center text-sm text-fo-subtle px-4 space-y-2">
              <MessageSquareText className="w-8 h-8 mx-auto text-fo-accent/40" />
              <p>No categories yet. Create one so users can send feedback.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {categories.map((category) => {
                const busy = updatingId === category.id;
                return (
                  <article
                    key={category.id}
                    className="bg-fo-surface border border-fo-border rounded-xl p-3.5 flex items-center gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-fo-text truncate">
                        {category.name}
                      </p>
                      <p className="text-[11px] text-fo-subtle">
                        {category.isActive
                          ? "Visible to users"
                          : "Hidden from users"}
                      </p>
                    </div>
                    <AdminActionBtn
                      tone="ghost"
                      disabled={busy}
                      onClick={() => startEdit(category)}
                    >
                      <Pencil size={12} />
                      Edit
                    </AdminActionBtn>
                    <AdminActionBtn
                      tone={category.isActive ? "danger" : "success"}
                      disabled={busy}
                      onClick={() => handleToggleActive(category)}
                    >
                      {busy ? (
                        <Loader2 size={12} className="animate-spin" />
                      ) : null}
                      {category.isActive ? "Hide" : "Show"}
                    </AdminActionBtn>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      ) : (
        <section className="space-y-4">
          <div className="flex gap-1 p-1 rounded-xl bg-fo-bg border border-fo-border overflow-x-auto">
            {STATUS_FILTERS.map((item) => {
              const active = filter === item.id;
              const count = item.id === "all" ? counts.all : counts[item.id];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFilter(item.id)}
                  className={`flex-1 min-w-[4.5rem] py-2 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? "bg-[#1A1510] text-fo-accent border border-fo-accent/35"
                      : "text-fo-subtle hover:text-fo-text border border-transparent"
                  }`}
                >
                  {item.label}
                  <span className="ml-1.5 text-[10px] opacity-70">{count}</span>
                </button>
              );
            })}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setQuery(search.trim());
            }}
            className="relative"
          >
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-fo-subtle pointer-events-none"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search message, category, path…"
              className="w-full bg-fo-surface border border-fo-border rounded-xl pl-9 pr-3 py-2.5 text-sm text-fo-text placeholder:text-fo-subtle focus:outline-none focus:border-fo-accent/50"
            />
          </form>

          {loading ? (
            <PageLoader minHeight="py-14" size="md" />
          ) : items.length === 0 ? (
            <div className="border border-dashed border-fo-border rounded-xl py-14 text-center text-sm text-fo-subtle px-4 space-y-2">
              <Inbox className="w-8 h-8 mx-auto text-fo-accent/40" />
              <p>No feedback in this filter yet.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {items.map((row) => {
                const meta = STATUS_META[row.status] || STATUS_META.new;
                const busy = updatingId === row.id;
                return (
                  <article
                    key={row.id}
                    className="bg-fo-surface border border-fo-border rounded-xl p-3.5 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <Stars value={row.rating || 0} />
                          <span className="text-[11px] text-fo-subtle">
                            {row.categoryName || row.category?.name || "—"}
                          </span>
                          <span className={`text-[11px] font-semibold ${meta.className}`}>
                            {meta.label}
                          </span>
                        </div>
                        <p className="text-sm text-fo-text mt-1 line-clamp-2">
                          {row.message || "No written message."}
                        </p>
                        <p className="text-[11px] text-fo-subtle mt-1">
                          {row.user?.id ? (
                            <AdminUserLink
                              userId={row.user.id}
                              className="text-fo-accent hover:underline"
                            >
                              {row.user.name || row.user.username}
                            </AdminUserLink>
                          ) : (
                            "Unknown user"
                          )}
                          {row.path ? ` · ${row.path}` : ""}
                          {" · "}
                          {row.createdAt ? timeAgo(row.createdAt) : "—"}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelected(row)}
                        className="text-xs font-semibold text-fo-muted hover:text-fo-accent shrink-0"
                      >
                        Open
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {row.status !== "reviewed" ? (
                        <AdminActionBtn
                          tone="success"
                          disabled={busy}
                          onClick={() =>
                            handleUpdateFeedback(row.id, { status: "reviewed" })
                          }
                        >
                          <CheckCircle2 size={12} />
                          Reviewed
                        </AdminActionBtn>
                      ) : null}
                      {row.status !== "archived" ? (
                        <AdminActionBtn
                          tone="ghost"
                          disabled={busy}
                          onClick={() =>
                            handleUpdateFeedback(row.id, { status: "archived" })
                          }
                        >
                          <Archive size={12} />
                          Archive
                        </AdminActionBtn>
                      ) : null}
                      {row.status !== "new" ? (
                        <AdminActionBtn
                          tone="ghost"
                          disabled={busy}
                          onClick={() =>
                            handleUpdateFeedback(row.id, { status: "new" })
                          }
                        >
                          Reopen
                        </AdminActionBtn>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {selected ? (
        <div className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-black/40 p-3">
          <div className="w-full max-w-lg rounded-2xl border border-fo-border bg-fo-surface p-4 space-y-3 shadow-xl">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-fo-text">
                  Feedback detail
                </h2>
                <p className="text-[11px] text-fo-subtle mt-0.5">
                  <Stars value={selected.rating || 0} /> ·{" "}
                  {selected.categoryName || "—"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1.5 rounded-lg border border-fo-border text-fo-muted"
              >
                <X size={14} />
              </button>
            </div>
            <p className="text-sm text-fo-text whitespace-pre-wrap">
              {selected.message || "No written message."}
            </p>
            <p className="text-[11px] text-fo-subtle">
              {selected.user?.username
                ? `@${selected.user.username}`
                : "Unknown"}
              {selected.path ? ` · ${selected.path}` : ""}
              {selected.platform ? ` · ${selected.platform}` : ""}
            </p>
            <label className="block space-y-1.5">
              <span className="text-[11px] uppercase tracking-wide text-fo-subtle">
                Admin note
              </span>
              <textarea
                value={adminNote}
                onChange={(e) => setAdminNote(e.target.value)}
                rows={3}
                className={inputClass}
                maxLength={2000}
              />
            </label>
            <div className="flex flex-wrap justify-end gap-2">
              <AdminActionBtn
                tone="ghost"
                disabled={updatingId === selected.id}
                onClick={() =>
                  handleUpdateFeedback(selected.id, {
                    adminNote,
                  })
                }
              >
                Save note
              </AdminActionBtn>
              <AdminActionBtn
                tone="success"
                disabled={updatingId === selected.id}
                onClick={() =>
                  handleUpdateFeedback(selected.id, {
                    status: "reviewed",
                    adminNote,
                  })
                }
              >
                Mark reviewed
              </AdminActionBtn>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
