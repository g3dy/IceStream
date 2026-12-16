"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { Icon } from "./Icon";
import { GlowEdge } from "./InteractionLayer";

const NOTICE = {
  id: 9,
  title: "IceStream Apps!",
  body: "Enjoy your favorite movies, TV shows, and anime, all in one place. Available on Windows, macOS, Linux, Android, and Android TV.",
  link: "/apps",
  startsAt: Date.UTC(2026, 10, 28),
};

const SEEN_KEY = "icestream:announce-seen";
const READ_KEY = "icestream:announce-read";

function relative(from: number) {
  const days = Math.max(0, Math.round((Date.now() - from) / 86_400_000));
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 30) return `${days} days ago`;
  const months = Math.round(days / 30);
  return months === 1 ? "1 month ago" : `${months} months ago`;
}

type Ctx = {
  notice: typeof NOTICE & { when: string };
  unread: boolean;
  markRead: () => void;
};
const AnnounceCtx = createContext<Ctx | null>(null);

export function useAnnouncement() {
  const ctx = useContext(AnnounceCtx);
  if (!ctx) throw new Error("useAnnouncement must be used inside <AnnouncementProvider>");
  return ctx;
}

/** Holds the current announcement: first-visit dialog plus the bell's unread state. */
const listeners = new Set<() => void>();
function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}
function store(key: string) {
  try {
    localStorage.setItem(key, String(NOTICE.id));
  } catch {
    /* storage blocked: the notice simply shows again next visit */
  }
  listeners.forEach((cb) => cb());
}
/** Whether `key` records the current notice; null during SSR/hydration. */
function useStored(key: string) {
  return useSyncExternalStore(
    subscribe,
    () => {
      try {
        return localStorage.getItem(key) === String(NOTICE.id);
      } catch {
        return false;
      }
    },
    () => null,
  );
}

/** Holds the current announcement: first-visit dialog plus the bell's unread state. */
export function AnnouncementProvider({ children }: { children: ReactNode }) {
  const seen = useStored(SEEN_KEY);
  const read = useStored(READ_KEY);
  const show = seen === false;

  const markRead = useCallback(() => store(READ_KEY), []);
  const dismiss = useCallback(() => {
    store(SEEN_KEY);
    store(READ_KEY);
  }, []);

  const value = useMemo(
    () => ({ notice: { ...NOTICE, when: relative(NOTICE.startsAt) }, unread: read === false && !show, markRead }),
    [read, show, markRead],
  );

  return (
    <AnnounceCtx.Provider value={value}>
      {children}
      {show ? <AnnouncementDialog onClose={dismiss} /> : null}
    </AnnounceCtx.Provider>
  );
}

function AnnouncementDialog({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="announce-title"
      className="shell is-modal"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="panel is-modal glow-surface" data-glow="surface" style={{ "--glow-depth": 0.65 } as CSSProperties}>
        <header className="head is-modal">
          <div className="heading is-modal">
            <h2 className="title is-modal" id="announce-title">
              {NOTICE.title}
            </h2>
          </div>
          <button type="button" className="icon-btn close is-modal glow-surface" aria-label="Close" data-control="" onClick={onClose}>
            <span className="press-content">
              <Icon name="close" size={18} />
            </span>
            <GlowEdge />
          </button>
        </header>
        <div className="body is-modal">
          <div className="notice is-announce">
            <p className="tag update is-announce">
              <Icon name="sparkle" size={15} />
              What’s new
            </p>
            <p className="body is-announce">{NOTICE.body}</p>
          </div>
        </div>
        <footer className="foot is-modal">
          <div className="actions is-announce">
            <Link className="btn btn-primary is-announce glow-surface" data-control="" href={NOTICE.link} onClick={onClose}>
              <span className="press-content">
                Take me there
                <Icon name="chevronRight" size={18} />
              </span>
              <GlowEdge />
            </Link>
            <button type="button" className="btn btn-secondary is-announce glow-surface" data-control="" onClick={onClose}>
              <span className="press-content">Got it</span>
              <GlowEdge />
            </button>
          </div>
        </footer>
        <GlowEdge />
      </div>
    </dialog>
  );
}
