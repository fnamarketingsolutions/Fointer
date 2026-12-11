import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  LuLoaderCircle as Loader2,
  LuMessageSquareText as MessageSquareText,
  LuStar as Star,
} from "react-icons/lu";
import {
  fetchFeedbackCategories,
  submitFeedback,
} from "../../../api/feedback";
import { useToast } from "../../../shared/components/feedback/ToastContext";

const MAX_MESSAGE = 1000;

export default function SendFeedbackCard() {
  const { showToast } = useToast();
  const location = useLocation();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [categoryId, setCategoryId] = useState("");
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchFeedbackCategories()
      .then((data) => {
        if (cancelled) return;
        const list = data?.categories || [];
        setCategories(list);
        if (list.length === 1) setCategoryId(String(list[0].id));
      })
      .catch(() => {
        if (!cancelled) setCategories([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!rating) {
      showToast("Please choose a star rating.");
      return;
    }
    if (!categoryId) {
      showToast("Please choose a category.");
      return;
    }

    setSubmitting(true);
    try {
      const data = await submitFeedback({
        rating,
        categoryId,
        message: message.trim(),
        path: `${location.pathname}${location.search || ""}`,
        platform: "web",
      });
      showToast(data?.message || "Thanks for your feedback.");
      setRating(0);
      setHoverRating(0);
      setMessage("");
      if (categories.length !== 1) setCategoryId("");
    } catch (err) {
      showToast(
        err?.response?.data?.message || "Could not send feedback. Try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-xl border border-fo-border bg-fo-surface p-6 flex justify-center">
        <Loader2 className="animate-spin text-fo-accent" size={20} />
      </div>
    );
  }

  if (!categories.length) {
    return (
      <div className="rounded-xl border border-dashed border-fo-border bg-fo-surface py-12 px-4 text-center space-y-2">
        <MessageSquareText
          className="mx-auto text-fo-accent/40"
          size={28}
          aria-hidden
        />
        <p className="text-sm text-fo-subtle">
          Feedback isn’t available yet. Please check back later.
        </p>
      </div>
    );
  }

  const shown = hoverRating || rating;

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-fo-border bg-fo-surface p-4 sm:p-5 space-y-4"
    >
      <div>
        <h3 className="text-sm font-semibold text-fo-text">How’s Fointer?</h3>
        <p className="text-xs text-fo-subtle mt-1">
          Rate your experience and optionally tell us more. No popups — only when
          you choose to send.
        </p>
      </div>

      <div className="space-y-2">
        <p className="text-[11px] uppercase tracking-wide text-fo-subtle">
          Rating
        </p>
        <div className="flex items-center gap-1.5" role="group" aria-label="Star rating">
          {[1, 2, 3, 4, 5].map((value) => {
            const active = value <= shown;
            return (
              <button
                key={value}
                type="button"
                onClick={() => setRating(value)}
                onMouseEnter={() => setHoverRating(value)}
                onMouseLeave={() => setHoverRating(0)}
                className={`p-1 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fo-accent/40 ${
                  active ? "text-fo-accent" : "text-fo-border hover:text-fo-accent/60"
                }`}
                aria-label={`${value} star${value === 1 ? "" : "s"}`}
                aria-pressed={rating === value}
              >
                <Star size={22} className={active ? "fill-current" : ""} />
              </button>
            );
          })}
          {rating ? (
            <span className="ml-2 text-xs text-fo-subtle tabular-nums">
              {rating}/5
            </span>
          ) : null}
        </div>
      </div>

      <label className="block space-y-1.5">
        <span className="text-[11px] uppercase tracking-wide text-fo-subtle">
          Category
        </span>
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="w-full min-h-10 rounded-lg border border-fo-border bg-fo-bg px-3 text-sm text-fo-text"
          required
        >
          <option value="">Select a category</option>
          {categories.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </label>

      <label className="block space-y-1.5">
        <span className="text-[11px] uppercase tracking-wide text-fo-subtle">
          Message (optional)
        </span>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value.slice(0, MAX_MESSAGE))}
          rows={4}
          placeholder="What worked well? What should improve?"
          className="w-full rounded-lg border border-fo-border bg-fo-bg px-3 py-2.5 text-sm text-fo-text placeholder:text-fo-subtle resize-y min-h-[96px]"
        />
        <span className="block text-[11px] text-fo-subtle text-right tabular-nums">
          {message.length}/{MAX_MESSAGE}
        </span>
      </label>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 min-h-10 px-4 rounded-full bg-fo-accent text-black text-sm font-semibold disabled:opacity-60"
        >
          {submitting ? <Loader2 size={14} className="animate-spin" /> : null}
          Send feedback
        </button>
      </div>
    </form>
  );
}
