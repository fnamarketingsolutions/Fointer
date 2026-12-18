import { useEffect, useMemo } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import BrandLogo from "../../../../shared/components/BrandLogo";
import {
  storeUrlForCurrentDevice,
} from "../../../../shared/lib/appStoreLinks";
import {
  captureReferralCode,
  normalizeReferralCode,
} from "../../../../shared/lib/referralCapture";

export default function InviteRedirectPage() {
  const { code: rawCode } = useParams();
  const navigate = useNavigate();
  const code = useMemo(() => normalizeReferralCode(rawCode), [rawCode]);
  const storeUrl = code ? storeUrlForCurrentDevice(code) : "";
  const webSignupPath = code
    ? `/signup?ref=${encodeURIComponent(code)}&web=1`
    : "/signup";

  useEffect(() => {
    if (!code) {
      navigate("/signup", { replace: true });
      return undefined;
    }

    captureReferralCode(code);

    if (!storeUrl) {
      navigate(`/signup?ref=${encodeURIComponent(code)}`, { replace: true });
      return undefined;
    }

    const timer = window.setTimeout(() => {
      window.location.replace(storeUrl);
    }, 400);
    return () => window.clearTimeout(timer);
  }, [code, navigate, storeUrl]);

  const storeLabel = storeUrl.includes("play.google.com")
    ? "Open Google Play"
    : "Open the App Store";

  return (
    <div className="min-h-dvh bg-fo-bg text-fo-text flex items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-2xl border border-fo-border bg-fo-surface p-6 text-center shadow-sm">
        <div className="flex justify-center">
          <BrandLogo />
        </div>
        <h1 className="mt-5 text-lg font-semibold">Join Fointer</h1>
        <p className="mt-2 text-sm text-fo-muted">
          {storeUrl
            ? "Opening the app store. Your invite is saved for signup."
            : "Opening signup with your invite."}
        </p>
        {code ? (
          <p className="mt-3 text-xs text-fo-subtle">
            Invite code · {code}
          </p>
        ) : null}
        {storeUrl ? (
          <a
            href={storeUrl}
            className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-lg bg-fo-accent text-sm font-semibold text-black"
          >
            {storeLabel}
          </a>
        ) : null}
        <Link
          to={webSignupPath}
          className="mt-3 inline-flex h-11 w-full items-center justify-center rounded-lg border border-fo-border text-sm font-semibold text-fo-text"
        >
          Sign up on the website
        </Link>
      </div>
    </div>
  );
}
