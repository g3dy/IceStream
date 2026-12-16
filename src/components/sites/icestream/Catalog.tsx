"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { SERVICES, tmdb, type Rail, type Title, PREVIEW } from "./data";
import { Icon } from "./Icon";
import { PICKER_LISTS } from "./picker-data";
import { TmdbMark } from "./TmdbMark";
import { useTitleSheet } from "./TitleSheet";

/* --------------------------------------------------------- scroll state --- */

function useRailScroll() {
  const ref = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft <= 2, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 });
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, [update]);

  const page = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" });
  };
  return { ref, edges, page, update };
}

/* ---------------------------------------------------------------- card --- */

function Poster({ item, eager, wide = false }: { item: Title; eager: boolean; wide?: boolean }) {
  const art = wide ? item.backdrop ?? null : item.poster;
  const [state, setState] = useState<"loading" | "ok" | "error">(art ? "loading" : "error");
  const imgRef = useCallback((img: HTMLImageElement | null) => {
    if (img?.complete && img.naturalWidth) setState("ok");
  }, []);
  return (
    <div className="relative overflow-hidden bg-surface-1" style={{ aspectRatio: wide ? "16 / 9" : "2 / 3" }}>
      {art && state !== "error" ? (
        <>
          <img
            ref={imgRef}
            src={tmdb(art, wide ? "w780" : "w342")}
            srcSet={PREVIEW || wide || /^https?:/.test(art) ? undefined : ["w185", "w342", "w500", "w780"].map((w) => `${tmdb(art, w)} ${w.slice(1)}w`).join(", ")}
            alt=""
            sizes="(max-width: 479px) 120px, (max-width: 767px) 132px, (max-width: 1279px) 144px, (max-width: 1439px) 156px, 168px"
            loading={eager ? "eager" : "lazy"}
            decoding="async"
            draggable={false}
            className="h-full w-full object-cover transition-opacity duration-[400ms] ease-out"
            style={{ opacity: state === "ok" ? 1 : 0 }}
            onLoad={() => setState("ok")}
            onError={() => setState("error")}
          />
          {state === "loading" ? <div className="shimmer-sweep live absolute inset-0" aria-hidden="true" /> : null}
        </>
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-surface-2 p-4 text-center" aria-hidden="true">
          <span className="text-ink-3 line-clamp-3 text-[13px] font-medium">{item.title}</span>
        </div>
      )}
    </div>
  );
}

export function CatalogCard({ item, rank, eager, wide = false, badge }: { item: Title; rank?: number; eager: boolean; wide?: boolean; badge?: string }) {
  const { open } = useTitleSheet();
  return (
    <button
      type="button"
      data-control="none"
      className="card group relative block w-full min-w-0 shrink-0 cursor-pointer p-0 text-left focus-visible:outline-offset-4 is-card"
      aria-label={item.title}
      onClick={() => open(item)}
    >
      {rank ? (
        <span className={`rank-numeral is-card${rank >= 10 ? " rank-double" : ""}`} aria-hidden="true">
          {rank}
        </span>
      ) : null}
      <div className={`lane is-card${rank ? " rank-offset" : ""}`}>
        <div className="poster-frame relative overflow-hidden rounded-(--r-sm) is-card">
          <Poster item={item} eager={eager} wide={wide} />
          {badge ? <span className="new-badge is-card">{badge}</span> : null}
          <div aria-hidden="true" className="reveal is-card armed">
            <p className="reveal-title is-card">{item.title}</p>
            <div className="reveal-body is-card">
              {item.rating ? (
                <div className="flex items-center gap-1 is-card">
                  <span className="pill tnum is-score">
                    <TmdbMark height={9} /> <span>{item.rating}</span>
                  </span>
                </div>
              ) : null}
            </div>
          </div>
        </div>
        <div className="caption mt-3 is-card">
          <p className="truncate text-[14.5px] leading-snug font-[560] text-ink-2 is-card" title={item.title}>
            {item.title}
          </p>
          <div className="tnum mt-1.5 flex min-w-0 flex-nowrap items-center gap-x-2 overflow-hidden text-[13px] font-medium whitespace-nowrap text-ink-3 is-card">
            {item.year ? (
              <span className="min-w-0 truncate is-card" title={item.year}>
                {item.year}
              </span>
            ) : null}
            {item.year && item.rating ? (
              <span className="sep opacity-45 is-card" aria-hidden="true">
                ·
              </span>
            ) : null}
            {item.rating ? (
              <span className="flex items-center gap-1 is-card">
                <Icon name="star" size={12} className="-mt-px text-ink-3" />
                {item.rating}
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </button>
  );
}

/* ----------------------------------------------------------------- row --- */

const ARROW_CLS =
  "top-0 z-(--z-rail-arrow) hidden h-full w-(--gut) items-center justify-center text-ink opacity-0 transition-opacity duration-200 group-hover/row:opacity-100 focus-visible:opacity-100 disabled:pointer-events-none disabled:opacity-0 md:flex";

function ServicePicker({ title, value, onChange }: { title: string; value: string; onChange: (k: string) => void }) {
  const keys = Object.keys(PICKER_LISTS);
  return (
    <div className="picker is-picker" role="radiogroup" aria-label={`${title}: service`} tabIndex={-1}>
      {keys.map((k) => {
        const svc = SERVICES.find((s) => s.slug === k);
        const on = k === value;
        return (
          <button
            key={k}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={svc?.name ?? k}
            title={svc?.name ?? k}
            data-key={k}
            data-control=""
            tabIndex={on ? 0 : -1}
            className={`chip is-picker${on ? " on" : ""} glow-surface`}
            onClick={() => onChange(k)}
          >
            {svc ? <img src={tmdb(svc.logo, "w185")} alt="" loading="lazy" decoding="async" className="is-picker" /> : <span className="fallback is-picker">{k[0]}</span>}
          </button>
        );
      })}
    </div>
  );
}

/** Placeholder cards while a live row loads. */
function SkeletonCard({ wide }: { wide: boolean }) {
  return (
    <div aria-hidden="true">
      <div className="shimmer-sweep live rounded-(--r-sm)" style={{ aspectRatio: wide ? "16 / 9" : "2 / 3" }} />
      <div className="shimmer-sweep live mt-3 h-3.5 w-3/4 rounded-full" />
      <div className="shimmer-sweep live mt-2 h-3 w-1/3 rounded-full" />
    </div>
  );
}

export function CatalogRow({ rail, eager = false, loading = false, wide = false, badgeFirst = 0 }: { rail: Rail; eager?: boolean; loading?: boolean; wide?: boolean; badgeFirst?: number }) {
  const { ref, edges, page, update } = useRailScroll();
  const [service, setService] = useState(Object.keys(PICKER_LISTS)[0]);
  const items = rail.picker ? PICKER_LISTS[service] ?? rail.items : rail.items;

  useEffect(() => {
    ref.current?.scrollTo({ left: 0 });
    update();
  }, [service, ref, update]);

  if (!loading && !items.length) return null;

  return (
    <section className="group/row row-cv relative py-5 is-row" aria-busy={loading}>
      <div className="mb-3 flex gap-3 px-(--gut) items-baseline">
        <h2 className="text-section text-ink">{rail.title}</h2>
        {rail.picker ? <ServicePicker title={rail.title} value={service} onChange={setService} /> : null}
        {rail.more ? (
          <Link className="more is-row" href={rail.more} aria-label={`View more: ${rail.title}`} data-control="" data-glow="none">
            <span className="press-content">
              View more
              <Icon name="arrowRight" size={15} />
            </span>
          </Link>
        ) : null}
      </div>
      <div className="relative">
        <button
          type="button"
          disabled={edges.start}
          aria-label={`Scroll ${rail.title} left`}
          data-control=""
          data-glow="mark"
          className={`absolute left-0 ${ARROW_CLS}`}
          onClick={() => page(-1)}
        >
          <span className="press-content icon-btn arrow-glass flex h-10 w-10 items-center justify-center is-row">
            <Icon name="chevronLeft" />
          </span>
        </button>
        <div ref={ref} className="rail track-clip card-bleed gap-2.5 px-(--gut) md:gap-3 is-row">
          {loading
            ? Array.from({ length: 8 }, (_, i) => (
                <div key={i} className={`card-slot is-row${wide ? " wide" : ""}`}>
                  <SkeletonCard wide={wide} />
                </div>
              ))
            : items.map((item, i) => (
                <div key={`${item.title}-${i}`} className={`card-slot is-row${rail.ranked ? " ranked" : ""}${wide ? " wide" : ""}`}>
                  <div className="card-wrap is-row">
                    <CatalogCard item={item} rank={rail.ranked ? i + 1 : undefined} eager={eager && i < 8} wide={wide} badge={i < badgeFirst ? "New" : undefined} />
                  </div>
                </div>
              ))}
          {rail.more && !loading ? (
            <Link className="more-tile is-row" href={rail.more} aria-label={`View more: ${rail.title}`} data-control="" data-glow="none">
              <span className="press-content more-tile-in is-row">
                <span className="more-tile-arrow is-row">
                  <Icon name="arrowRight" />
                </span>{" "}
                View more
              </span>
            </Link>
          ) : null}
        </div>
        <button
          type="button"
          disabled={edges.end}
          aria-label={`Scroll ${rail.title} right`}
          data-control=""
          data-glow="mark"
          className={`absolute right-0 ${ARROW_CLS}`}
          onClick={() => page(1)}
        >
          <span className="press-content icon-btn arrow-glass flex h-10 w-10 items-center justify-center is-row">
            <Icon name="chevronRight" />
          </span>
        </button>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ services --- */

function RailArrow({ dir, disabled, onClick, label }: { dir: "start" | "end"; disabled: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={label}
      data-control=""
      data-glow="mark"
      className={`arrow ${dir} ${dir === "start" ? "-left-5" : "-right-5"} is-srail`}
      onClick={onClick}
    >
      <span className="press-content icon-btn flex h-10 w-10 items-center justify-center is-srail">
        <Icon name={dir === "start" ? "chevronLeft" : "chevronRight"} />
      </span>
    </button>
  );
}

export function ServiceRail() {
  const { ref, edges, page } = useRailScroll();
  return (
    <section className="py-5" aria-labelledby="services-heading">
      <h2 id="services-heading" className="text-section mb-3 px-(--gutter) text-ink">
        Browse by service
      </h2>
      <div className="px-(--gutter) is-services" style={{ "--n": SERVICES.length } as CSSProperties}>
        <div className="scroll-rail relative is-srail">
          <RailArrow dir="start" disabled={edges.start} onClick={() => page(-1)} label="Scroll services left" />
          <div ref={ref} className="rail svc-track gap-4 is-srail">
            {SERVICES.map((s) => (
              <Link key={s.slug} className="svc is-services" href={`/browse/${s.slug}`} data-control="" data-glow="none">
                <span className="wash is-services" aria-hidden="true">
                  <img src={tmdb(s.logo, "w185")} alt="" loading="lazy" decoding="async" className="is-services" />
                </span>
                <span className="press-content svc-in is-services">
                  <img className="icon is-services" src={tmdb(s.logo, "w185")} alt="" width={52} height={52} loading="lazy" decoding="async" />
                  <span className="name is-services">{s.name}</span>
                </span>
              </Link>
            ))}
          </div>
          <RailArrow dir="end" disabled={edges.end} onClick={() => page(1)} label="Scroll services right" />
        </div>
      </div>
    </section>
  );
}

export function RowStack({ children }: { children: ReactNode }) {
  return (
    <div className="relative z-10 pb-10 -mt-[calc(8vh+var(--hero-extend))]" aria-busy="false">
      {children}
    </div>
  );
}
