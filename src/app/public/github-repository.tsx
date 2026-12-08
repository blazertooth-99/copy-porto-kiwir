"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { Github, Star } from "lucide-react";
import { gsap } from "gsap";
import { Flip } from "gsap/Flip";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getLanguageColor } from "../utils/languageColors";
import { PRELOADER_DOM_ID, PRELOADER_EXIT_EVENT } from "../loading";
import {
  BUTTON_GHOST,
  BUTTON_PRIMARY,
  CARD_BASE,
  GRID_REPOS,
  HEADING_ACCENT,
  SECTION,
  SECTION_HEADING,
} from "./section-theme";

interface Repository {
  id: number;
  name: string;
  description: string | null;
  stargazers_count: number;
  html_url: string;
  language: string | null;
}

const GITHUB_USER = "blazertooth-99";
const INITIAL_COUNT = 6;
const STEP = 6;

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function GithubRepository() {
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [visibleCount, setVisibleCount] = useState(INITIAL_COUNT);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const sectionRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const flipStateRef = useRef<ReturnType<typeof Flip.getState> | null>(null);
  const heightFromRef = useRef<number | null>(null);
  const hoverSuppressedRef = useRef(false);

  const releaseHoverSuppression = useCallback(() => {
    hoverSuppressedRef.current = false;
  }, []);

  useEffect(() => {
    return () => {
      window.removeEventListener("pointermove", releaseHoverSuppression);
    };
  }, [releaseHoverSuppression]);

  const fetchRepositories = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(
        `https://api.github.com/users/${GITHUB_USER}/repos?per_page=100`
      );
      if (!response.ok) {
        if (response.status === 403) {
          throw new Error("GitHub API rate limit reached. Try again later.");
        } else if (response.status === 404) {
          throw new Error("GitHub user not found.");
        } else {
          throw new Error("Failed to fetch repositories.");
        }
      }
      const data: Repository[] = await response.json();
      setRepositories(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to fetch repositories."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!document.getElementById(PRELOADER_DOM_ID)) {
      fetchRepositories();
      return;
    }

    let fetched = false;
    const triggerFetch = () => {
      if (fetched) return;
      fetched = true;
      fetchRepositories();
    };

    window.addEventListener(PRELOADER_EXIT_EVENT, triggerFetch, { once: true });
    const fallbackId = window.setTimeout(triggerFetch, 4500);

    return () => {
      window.removeEventListener(PRELOADER_EXIT_EVENT, triggerFetch);
      window.clearTimeout(fallbackId);
    };
  }, []);

  useEffect(() => {
    gsap.registerPlugin(Flip, ScrollTrigger);
  }, []);

  useEffect(() => {
    if (loading || error || !gridRef.current) return;
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      if (headingRef.current) {
        gsap.from(headingRef.current, {
          y: 24,
          autoAlpha: 0,
          duration: 0.7,
          ease: "power2.out",
          scrollTrigger: {
            trigger: headingRef.current,
            start: "top 85%",
            once: true,
          },
        });
      }

      gsap.from("[data-repo-card]", {
        y: 30,
        autoAlpha: 0,
        duration: 0.55,
        stagger: 0.07,
        ease: "power2.out",
        clearProps: "all",
        scrollTrigger: {
          trigger: gridRef.current,
          start: "top 85%",
          once: true,
        },
      });
    }, sectionRef);

    return () => {
      ctx.revert();
    };
  }, [loading, error]);

  const canShowMore = visibleCount < repositories.length;
  const canShowLess = visibleCount > INITIAL_COUNT;

  // Clear any hover bubble and freeze hover detection while the grid reflows,
  // so a stationary cursor cannot fire a bubble on a card it never entered.
  const freezeHover = () => {
    hoverSuppressedRef.current = true;
    window.addEventListener("pointermove", releaseHoverSuppression, {
      once: true,
      passive: true,
    });

    const grid = gridRef.current;
    if (!grid) return;

    // Kill the tweens before resetting, otherwise a half-finished entrance
    // would keep rendering the old values over this reset.
    const bubbles = grid.querySelectorAll("[data-bubble], [data-ring]");
    gsap.killTweensOf(bubbles);
    gsap.set(bubbles, { scale: 0, autoAlpha: 0 });
    gsap.set(grid.querySelectorAll("[data-repo-card]"), { y: 0 });
  };

  const showMore = () => {
    const grid = gridRef.current;
    if (!grid) return;

    freezeHover();
    heightFromRef.current = grid.offsetHeight;

    if (!prefersReducedMotion()) {
      flipStateRef.current = Flip.getState(
        grid.querySelectorAll("[data-repo-card]")
      );
    }

    setVisibleCount((count) => Math.min(count + STEP, repositories.length));
  };

  const showLess = () => {
    const grid = gridRef.current;
    if (!grid) return;

    const cards = Array.from(
      grid.querySelectorAll<HTMLElement>("[data-repo-card]")
    );
    const keep = cards.slice(0, INITIAL_COUNT);
    const leaving = cards.slice(INITIAL_COUNT);

    freezeHover();
    heightFromRef.current = grid.offsetHeight;

    if (prefersReducedMotion() || leaving.length === 0) {
      flipStateRef.current = null;
      setVisibleCount(INITIAL_COUNT);
      return;
    }

    // Fade the extra cards out where they sit first, then let the grid settle.
    // Reflowing and fading at the same time is what made the old version snap.
    gsap.to(leaving, {
      autoAlpha: 0,
      scale: 0.94,
      y: 10,
      transformOrigin: "50% 50%",
      duration: 0.24,
      ease: "power2.in",
      stagger: 0.03,
      onComplete: () => {
        flipStateRef.current = Flip.getState(keep);
        setVisibleCount(INITIAL_COUNT);
      },
    });
  };

  useIsomorphicLayoutEffect(() => {
    const state = flipStateRef.current;
    const fromHeight = heightFromRef.current;
    flipStateRef.current = null;
    heightFromRef.current = null;

    const grid = gridRef.current;
    if (!grid) return;

    const animate = !prefersReducedMotion();
    const cards = grid.querySelectorAll<HTMLElement>("[data-repo-card]");
    const willFlip = Boolean(state) && animate;
    const toHeight = grid.offsetHeight;

    let heightTween: ReturnType<typeof gsap.fromTo> | null = null;

    // Hold the grid at its new height while Flip lifts the cards out of flow,
    // otherwise the section below would collapse for the length of the tween.
    if (animate && fromHeight !== null) {
      heightTween = gsap.fromTo(
        grid,
        { height: fromHeight },
        {
          height: toHeight,
          duration: 0.55,
          ease: "power3.inOut",
          onComplete: () => {
            if (!willFlip) gsap.set(grid, { clearProps: "height" });
          },
        }
      );
    }

    if (!state || !animate) return;

    // Refresh before the tween so later sections never recalculate mid-flight.
    ScrollTrigger.refresh();

    gsap.set(cards, { willChange: "transform" });

    const tl = Flip.from(state, {
      duration: 0.55,
      ease: "power3.inOut",
      absolute: true,
      force3D: true,
      stagger: 0.02,
      onEnter: (elements) =>
        gsap.fromTo(
          elements,
          { autoAlpha: 0, scale: 0.94, y: 16 },
          {
            autoAlpha: 1,
            scale: 1,
            y: 0,
            duration: 0.5,
            ease: "power3.out",
            stagger: 0.05,
            delay: 0.06,
            clearProps: "transform,opacity,visibility",
          }
        ),
      onComplete: () => {
        gsap.set(grid, { clearProps: "height" });
        gsap.set(cards, { clearProps: "willChange" });
      },
    });

    return () => {
      tl.kill();
      heightTween?.kill();
      gsap.set(grid, { clearProps: "height" });
      gsap.set(cards, { clearProps: "willChange" });
    };
  }, [visibleCount]);

  const handleCardEnter = (event: ReactPointerEvent<HTMLAnchorElement>) => {
    // Touch and pen have no hover: the bubble would appear on tap and stay.
    if (event.pointerType !== "mouse") return;
    if (hoverSuppressedRef.current || prefersReducedMotion()) return;

    const card = event.currentTarget;
    const bubble = card.querySelector<HTMLElement>("[data-bubble]");
    const ring = card.querySelector<HTMLElement>("[data-ring]");
    const rect = card.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    // overwrite keeps a fast enter/leave honest: without it the longer
    // entrance tween outlives the exit tween and restores the bubble.
    gsap.to(card, { y: -4, duration: 0.35, ease: "power2.out", overwrite: "auto" });

    if (bubble) {
      gsap.set(bubble, {
        x,
        y,
        xPercent: -50,
        yPercent: -50,
        scale: 0,
        autoAlpha: 0,
      });
      gsap.to(bubble, {
        scale: 1,
        autoAlpha: 1,
        duration: 0.6,
        ease: "power3.out",
        overwrite: "auto",
      });
    }

    // A slower ring behind the wash gives the entry a soft edge instead of the
    // hard pop a single scaling circle has.
    if (ring) {
      gsap.set(ring, {
        x,
        y,
        xPercent: -50,
        yPercent: -50,
        scale: 0.25,
        autoAlpha: 0,
      });
      gsap.to(ring, {
        scale: 1,
        autoAlpha: 1,
        duration: 0.75,
        ease: "power2.out",
        overwrite: "auto",
      });
    }
  };

  const handleCardLeave = (event: ReactPointerEvent<HTMLAnchorElement>) => {
    if (prefersReducedMotion()) return;

    const card = event.currentTarget;
    const bubble = card.querySelector<HTMLElement>("[data-bubble]");
    const ring = card.querySelector<HTMLElement>("[data-ring]");

    gsap.to(card, { y: 0, duration: 0.3, ease: "power2.out", overwrite: "auto" });
    if (bubble) {
      gsap.to(bubble, {
        scale: 0.6,
        autoAlpha: 0,
        duration: 0.3,
        ease: "power2.in",
        overwrite: "auto",
      });
    }
    if (ring) {
      gsap.to(ring, {
        scale: 1.12,
        autoAlpha: 0,
        duration: 0.35,
        ease: "power2.in",
        overwrite: "auto",
      });
    }
  };

  return (
    <div ref={sectionRef} className={SECTION}>
      <h1 ref={headingRef} className={SECTION_HEADING}>
        My <span className={HEADING_ACCENT}>GitHub Repository</span>
      </h1>

      {loading ? (
        <div aria-busy="true" className={GRID_REPOS}>
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-56 animate-pulse bg-custom-slate/70 dark:bg-gray-700/70"
            />
          ))}
          <span className="sr-only">Loading repositories</span>
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center gap-4">
          <p className="text-lg text-white" role="alert">
            {error}
          </p>
          <button
            type="button"
            onClick={fetchRepositories}
            className={BUTTON_PRIMARY}
          >
            Retry
          </button>
        </div>
      ) : repositories.length === 0 ? (
        <p className="mx-auto max-w-md text-center text-base text-white/90">
          This account has no public repositories yet.
        </p>
      ) : (
        <>
          <div ref={gridRef} className={GRID_REPOS}>
            {repositories.slice(0, visibleCount).map((repo) => (
              <a
                key={repo.id}
                data-repo-card
                href={repo.html_url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${repo.name} on GitHub (opens in a new tab)`}
                onPointerEnter={handleCardEnter}
                onPointerLeave={handleCardLeave}
                className={`${CARD_BASE} group flex h-full flex-col overflow-hidden p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-custom-blue dark:focus-visible:ring-offset-slate-800 sm:p-6`}
              >
                <span
                  aria-hidden="true"
                  data-bubble
                  className="pointer-events-none absolute left-0 top-0 h-[40rem] w-[40rem] scale-0 rounded-full bg-cyan-600/15 dark:bg-teal-400/15"
                />
                <span
                  aria-hidden="true"
                  data-ring
                  className="pointer-events-none absolute left-0 top-0 h-40 w-40 scale-0 rounded-full border-2 border-cyan-600/40 dark:border-teal-400/40"
                />

                <div className="relative z-10 flex h-full flex-col">
                  <div className="flex min-h-[3.25rem] items-start justify-between gap-3">
                    <h2 className="line-clamp-2 text-lg font-bold leading-snug text-slate-900 dark:text-white sm:text-xl">
                      {repo.name}
                    </h2>
                    <Github
                      aria-hidden="true"
                      className="mt-0.5 h-5 w-5 shrink-0 text-cyan-700 dark:text-teal-400"
                    />
                  </div>

                  <div
                    aria-hidden="true"
                    className="mt-3 h-[3px] w-full origin-left scale-x-[0.18] bg-cyan-700 transition-transform duration-500 ease-out group-hover:scale-x-100 motion-reduce:transition-none dark:bg-teal-400"
                  />

                  <p className="mt-3 line-clamp-3 min-h-[4.5rem] text-sm leading-relaxed text-slate-700 dark:text-slate-300 sm:min-h-[5rem] sm:text-base">
                    {repo.description || "No description available."}
                  </p>

                  <div className="mt-auto flex items-center justify-between gap-3 pt-5 text-sm">
                    {repo.language ? (
                      <span className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                        <span
                          className="h-3 w-3 rounded-full"
                          style={{
                            backgroundColor: getLanguageColor(repo.language),
                          }}
                          aria-hidden="true"
                        />
                        {repo.language}
                      </span>
                    ) : (
                      <span className="text-slate-700 dark:text-slate-300">
                        No language
                      </span>
                    )}

                    <span className="flex items-center gap-1 text-slate-700 dark:text-slate-300">
                      <Star
                        aria-hidden="true"
                        className="h-4 w-4 text-cyan-700 dark:text-teal-400"
                      />
                      {repo.stargazers_count}
                      <span className="sr-only"> stars</span>
                    </span>
                  </div>
                </div>
              </a>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            {canShowMore && (
              <button type="button" onClick={showMore} className={BUTTON_PRIMARY}>
                Show More
              </button>
            )}

            {canShowLess && (
              <button type="button" onClick={showLess} className={BUTTON_GHOST}>
                Show Less
              </button>
            )}

            <a
              href={`https://github.com/${GITHUB_USER}`}
              target="_blank"
              rel="noopener noreferrer"
              className={`${BUTTON_GHOST} group`}
            >
              <Github
                aria-hidden="true"
                className="h-5 w-5 transition-transform duration-200 group-hover:-rotate-6 group-hover:scale-110 motion-reduce:transition-none"
              />
              Visit my GitHub
            </a>
          </div>
        </>
      )}
    </div>
  );
}
