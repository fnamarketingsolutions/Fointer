import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { FaApple, FaGooglePlay } from "react-icons/fa";
import { LuX as X } from "react-icons/lu";
import appQr from "../../assets/App-qr.png";

const APP_STORE_URL =
  "https://apps.apple.com/us/app/fointer/id6833367386";
const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.fointer.app";

function QrFabIcon({ className = "w-6 h-6" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="none">
      <rect
        x="2"
        y="2"
        width="8"
        height="8"
        rx="1.5"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <rect x="4.2" y="4.2" width="3.6" height="3.6" rx="0.6" fill="#2563eb" />
      <rect
        x="14"
        y="2"
        width="8"
        height="8"
        rx="1.5"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <rect x="16.2" y="4.2" width="3.6" height="3.6" rx="0.6" fill="#2563eb" />
      <rect
        x="2"
        y="14"
        width="8"
        height="8"
        rx="1.5"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <rect x="4.2" y="16.2" width="3.6" height="3.6" rx="0.6" fill="#2563eb" />
      <rect x="14" y="14" width="2.2" height="2.2" fill="currentColor" />
      <rect x="17.2" y="14" width="2.2" height="2.2" fill="currentColor" />
      <rect x="19.8" y="14" width="2.2" height="2.2" fill="currentColor" />
      <rect x="14" y="17.2" width="2.2" height="2.2" fill="currentColor" />
      <rect x="19.8" y="17.2" width="2.2" height="2.2" fill="currentColor" />
      <rect x="14" y="19.8" width="2.2" height="2.2" fill="currentColor" />
      <rect x="17.2" y="19.8" width="2.2" height="2.2" fill="currentColor" />
      <rect x="19.8" y="19.8" width="2.2" height="2.2" fill="currentColor" />
    </svg>
  );
}

function StoreBadge({ href, icon: Icon, eyebrow, label }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center justify-center gap-2 w-full h-12 px-3 rounded-md bg-black text-white hover:bg-neutral-900 transition-colors overflow-hidden"
    >
      <Icon className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" aria-hidden />
      <span className="leading-tight text-left min-w-0">
        <span className="block text-[8px] sm:text-[9px] font-medium uppercase tracking-wide opacity-80 truncate">
          {eyebrow}
        </span>
        <span className="block text-sm sm:text-[15px] font-semibold truncate">{label}</span>
      </span>
    </a>
  );
}

function AppDownloadModal({ open, onClose }) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/45"
          onClick={onClose}
          role="presentation"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="relative w-full max-w-[26rem] max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-[0_20px_50px_rgba(26,22,18,0.28)] px-5 pt-6 pb-6 sm:px-7 sm:pt-7 sm:pb-7"
            onClick={(event) => event.stopPropagation()}
            initial={{ opacity: 0, y: 28, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute top-3 right-3 w-8 h-8 rounded-full text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 flex items-center justify-center"
              aria-label="Close"
            >
              <X size={18} aria-hidden />
            </button>

            <p
              id={titleId}
              className="text-center text-[15px] sm:text-base text-neutral-400 font-medium"
            >
              Scan to download
            </p>

            <div className="mt-3 flex items-center justify-center">
              <div className="rounded-2xl border border-neutral-200 bg-white p-2.5 sm:p-3">
                <img
                  src={appQr}
                  alt="QR code to download the Fointer app"
                  width={180}
                  height={180}
                  className="w-40 h-40 sm:w-44 sm:h-44 object-contain"
                />
              </div>
            </div>

            <div className="mt-4 flex items-center justify-center gap-3">
              <span className="h-px flex-1 border-t border-dashed border-neutral-300" />
              <span className="text-sm text-neutral-400">Or</span>
              <span className="h-px flex-1 border-t border-dashed border-neutral-300" />
            </div>

            <p className="mt-4 text-center text-xl sm:text-2xl font-bold text-[#B8941F] leading-tight">
              Download the Fointer app
            </p>
            <p className="mt-1 text-center text-sm text-neutral-800">
              Available on iOS and Android
            </p>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
              <StoreBadge
                href={PLAY_STORE_URL}
                icon={FaGooglePlay}
                eyebrow="GET IT ON"
                label="Google Play"
              />
              <StoreBadge
                href={APP_STORE_URL}
                icon={FaApple}
                eyebrow="Download on the"
                label="App Store"
              />
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body
  );
}

export default function AppDownloadPrompt() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <motion.button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-3 right-5 sm:bottom-10 sm:right-16 z-40 w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-fo-surface border border-fo-border text-fo-text shadow-[0_8px_24px_rgba(26,22,18,0.16)] hover:border-fo-accent/40 hover:text-fo-accent flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fo-accent/40"
        aria-label="Download Fointer app"
        title="Get the app"
        initial={{ opacity: 0, scale: 0.6, y: 16 }}
        animate={{
          opacity: 1,
          scale: 1,
          y: [0, -7, 0],
        }}
        transition={{
          opacity: { type: "spring", stiffness: 320, damping: 20, delay: 0.35 },
          scale: { type: "spring", stiffness: 320, damping: 20, delay: 0.35 },
          y: {
            duration: 1.8,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 0.8,
          },
        }}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
      >
        <motion.span
          className="absolute inset-0 rounded-full border-2 border-fo-accent/50 pointer-events-none"
          animate={{ scale: [1, 1.35, 1], opacity: [0.55, 0, 0.55] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }}
          aria-hidden
        />
        <motion.span
          animate={{ rotate: [0, -6, 6, 0] }}
          transition={{
            duration: 2.4,
            repeat: Infinity,
            repeatDelay: 3.2,
            ease: "easeInOut",
          }}
          className="relative"
        >
          <QrFabIcon className="w-6 h-6 sm:w-7 sm:h-7" />
        </motion.span>
      </motion.button>
      <AppDownloadModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
