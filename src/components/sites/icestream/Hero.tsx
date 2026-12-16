"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { PREVIEW, SLIDES, tmdb, type Slide, type Title } from "./data";
import { Icon } from "./Icon";
import { GlowEdge } from "./InteractionLayer";
import { prefersReducedMotion } from "./motion";
import { SeasonParticles } from "./SeasonLayers";
import { SeasonGreeting } from "./SeasonUI";
import { TmdbMark } from "./TmdbMark";
import { useTitleSheet } from "./TitleSheet";

const SLIDE_MS = 9000;

/**
 * Featured carousel. Backdrops cross-fade over 900ms; the copy re-enters
 * with a staggered blur-in. Slides advance every 9s with a progress fill
 * on the active indicator, pausing while the pointer is over the hero or
 * the tab is hidden.
 */
/** A featured slide; live slides carry the title they open and may have no logo artwork. */
export type HeroSlide = Slide & { item?: Title };

export function Hero({ slides = SLIDES }: { slides?: HeroSlide[] }) {
  const SLIDES = slides;
  const [index, setIndex] = useState(0);
  const [entering, setEntering] = useState(false);
  const [loaded, setLoaded] = useState<boolean[]>(() => SLIDES.map(() => false));
  const fill = useRef<HTMLSpanElement>(null);
  const progress = useRef(0);
  const hovering = useRef(false);
  const { open } = useTitleSheet();
  const slide = SLIDES[index] as HeroSlide | undefined;
  const openSlide = (s: HeroSlide) =>
    open(s.item ?? { title: s.title, year: s.year, rating: s.rating, poster: null, overview: s.overview, backdrop: s.backdrop, cert: s.cert, runtime: s.runtime });
  const count = SLIDES.length;

  const go = (i: number) => {
    progress.current = 0;
    setEntering(true);
    setIndex((i + SLIDES.length) % SLIDES.length);
  };

  useEffect(() => {
    if (prefersReducedMotion()) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = now - last;
      last = now;
      if (count > 1 && !hovering.current && !document.hidden) {
        progress.current += dt / SLIDE_MS;
        if (progress.current >= 1) {
          progress.current = 0;
          setEntering(true);
          setIndex((i) => (i + 1) % count);
        }
      }
      if (fill.current) fill.current.style.transform = `scaleX(${Math.min(1, progress.current).toFixed(6)})`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [count]);

  return (
    <section
      className="relative w-full"
      style={{ height: "calc(var(--hero-base) + var(--hero-extend))" }}
      aria-roledescription="carousel"
      aria-label="Featured titles"
      onPointerEnter={() => (hovering.current = true)}
      onPointerLeave={() => (hovering.current = false)}
    >
      <div className="hero-plate is-hero" aria-hidden="true" />
      <div className="hero-foot is-hero" aria-hidden="true" />
      <div className="hero-media absolute inset-0 overflow-hidden is-hero">
        {SLIDES.map((s, i) => {
          const active = i === index;
          const near = active || i === (index + 1) % SLIDES.length;
          const srcSet = PREVIEW ? undefined : `${tmdb(s.backdrop, "w780")} 780w, ${tmdb(s.backdrop, "w1280")} 1280w`;
          return (
            <div
              key={s.id}
              className={`absolute inset-0 transition-opacity duration-[900ms] ease-out is-hero${active ? "" : " slide-idle"}`}
              style={{ opacity: active && loaded[i] ? 1 : 0 }}
            >
              <div className="hero-extend is-hero" aria-hidden="true">
                <img
                  src={tmdb(s.backdrop, "w1280")}
                  srcSet={srcSet}
                  sizes="100vw"
                  alt=""
                  aria-hidden="true"
                  fetchPriority={i === 0 ? "high" : "low"}
                  loading={i === 0 || near ? "eager" : "lazy"}
                  decoding="async"
                  className="hero-extend-img is-hero"
                />
              </div>
              <img
                src={tmdb(s.backdrop, "w1280")}
                srcSet={srcSet}
                sizes="100vw"
                alt=""
                aria-hidden="true"
                fetchPriority={i === 0 ? "high" : "low"}
                loading={i === 0 || near ? "eager" : "lazy"}
                decoding="async"
                className="hero-sharp is-hero"
                style={{ objectPosition: "center 18%" }}
                ref={(img) => {
                  if (img?.complete && img.naturalWidth && !loaded[i]) setLoaded((l) => l.map((v, k) => (k === i ? true : v)));
                }}
                onLoad={() => setLoaded((l) => (l[i] ? l : l.map((v, k) => (k === i ? true : v))))}
              />
            </div>
          );
        })}
      </div>
      <div className="scrim-hero pointer-events-none absolute inset-x-0 bottom-0 h-[70%] is-hero" aria-hidden="true" />
      <SeasonParticles variant="hero" density={0.6} />
      <div className="relative flex h-full flex-col justify-end px-(--gutter) pb-[calc(15%+var(--hero-extend))] md:pb-[calc(11%+var(--hero-extend))]">
        <SeasonGreeting />
        {slide ? (
        <div key={index} className={`hero-copy max-w-[min(94vw,640px)] is-hero${entering ? " entering" : ""}`}>
          <h1 className="stagger mb-6 flex items-end is-hero" style={{ "--i": 0 } as CSSProperties}>
            {slide.logo ? (
              <img
                src={tmdb(slide.logo, "w500")}
                srcSet={PREVIEW ? undefined : `${tmdb(slide.logo, "w300")} 300w, ${tmdb(slide.logo, "w500")} 500w`}
                sizes="min(520px, 84vw)"
                fetchPriority="high"
                alt={slide.title}
                className="logo-shadow h-full w-auto object-contain object-left-bottom"
                style={{ height: "clamp(112px, 18vh, 186px)", maxWidth: "min(520px, 84vw)" }}
              />
            ) : (
              <span className="hero-wordtitle is-hero">{slide.title}</span>
            )}
          </h1>
          <div className="hero-meta stagger tnum mb-5 flex flex-wrap items-center gap-x-2.5 gap-y-2 text-[15px] font-medium text-ink-2 is-hero" style={{ "--i": 1 } as CSSProperties}>
            {slide.rating ? (
              <span className="flex items-center gap-2 font-semibold text-ink">
                <TmdbMark />
                {slide.rating}
              </span>
            ) : null}
            {[
              { v: slide.year },
              { v: slide.cert, chip: true },
              { v: slide.runtime },
            ]
              .filter((m) => m.v)
              .map((m, k) => (
                <span key={m.v} className="flex min-w-0 items-center gap-x-2.5">
                  <span className={`sep opacity-40${k === 0 && !slide.rating ? " hidden" : ""}`} aria-hidden="true">
                    ·
                  </span>
                  <span className={m.chip ? "chip min-w-0" : "min-w-0"}>{m.v}</span>
                </span>
              ))}
          </div>
          <p className="hero-desc stagger clamp-4 mb-7 max-w-[520px] text-[16px] leading-[1.6] is-hero" style={{ "--i": 2 } as CSSProperties}>
            {slide.overview}
          </p>
          <div className="stagger flex flex-wrap items-center gap-3 is-hero" style={{ "--i": 3 } as CSSProperties}>
            <button type="button" className="btn btn-primary glow-surface" data-control="" onClick={() => openSlide(slide)}>
              <span className="press-content">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M7.25 6.67v10.66L16.5 12z" fill="currentColor" strokeWidth={2.5} />
                </svg>
                {slide.item ? "Where to Watch" : "Play"}
              </span>
              <GlowEdge />
            </button>
            <button type="button" className="btn btn-secondary glow-surface" data-control="" onClick={() => openSlide(slide)}>
              <span className="press-content">
                <Icon name="info" size={18} />
                More Info
              </span>
              <GlowEdge />
            </button>
          </div>
        </div>
        ) : (
          <div className="hero-copy max-w-[min(94vw,640px)] is-hero" aria-hidden="true">
            <div className="shimmer-sweep live mb-6 h-[clamp(72px,12vh,120px)] w-[min(420px,80vw)] rounded-(--r-sm)" />
            <div className="shimmer-sweep live mb-3 h-4 w-[min(520px,86vw)] rounded-full" />
            <div className="shimmer-sweep live h-4 w-[min(380px,70vw)] rounded-full" />
          </div>
        )}
        <div className="indicator-group mt-7 md:mt-10 is-hero" role="group" aria-label="Featured slides">
          {SLIDES.map((s, i) => (
            <button
              key={s.id}
              type="button"
              aria-current={i === index ? "true" : undefined}
              aria-label={`Show ${s.title}`}
              className={`indicator-slot is-hero${i === index ? " is-active" : ""}`}
              data-control="none"
              onClick={() => go(i)}
            >
              <span className="indicator-mark is-hero">
                {i === index ? <span ref={fill} className="indicator-fill is-hero" style={{ transform: "scaleX(0)" }} /> : null}
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
