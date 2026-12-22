"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { ArrowUpRight, GitFork, Github, Star } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { REPO_DESCRIPTION_FALLBACKS } from "../constant";
import { useLenis } from "../utils/lenis";
import { getLanguageColor } from "../utils/languageColors";
import {
  BUTTON_GHOST,
  BUTTON_PRIMARY,
  CARD_BASE,
  GRID_REPOS,
  HEADING_ACCENT,
  SECTION,
  SECTION_HEADING,
} from "./section-theme";

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface Repository {
  id: number;
  name: string;
  description: string | null;
  stargazers_count: number;
  forks_count: number;
  html_url: string;
  language: string | null;
  updated_at: string;
}

const GITHUB_USER = "blazertooth-99";
const INITIAL_COUNT = 6;
const STEP = 6;

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const measureNaturalShellHeight = (shell: HTMLElement, grid: HTMLElement) => {
  const styles = window.getComputedStyle(shell);
  const padTop = parseFloat(styles.paddingTop) || 0;
  const padBottom = parseFloat(styles.paddingBottom) || 0;
  return grid.getBoundingClientRect().height + padTop + padBottom;
};

const getRepoDescription = (repo: Repository) => {
  const raw = repo.description?.trim();
  if (raw) return raw;
  return (
    REPO_DESCRIPTION_FALLBACKS[repo.name] ||
    "Public software repository by Christian Satrio."
  );
};

export default function GithubRepository() {
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [visibleCount, setVisibleCount] = useState(INITIAL_COUNT);
  const [renderedCount, setRenderedCount] = useState(INITIAL_COUNT);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const lenis = useLenis();
  const sectionRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const gridShellRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const hoverSuppressedRef = useRef(false);
  const transitionTlRef = useRef<gsap.core.Timeline | null>(null);
  const pendingExpandRef = useRef<{
    fromCount: number;
    fromHeight: number;
  } | null>(null);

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
        `https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=updated&direction=desc`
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
    fetchRepositories();
  }, []);

  // Release any locked shell height if the viewport resizes mid-transition
  useEffect(() => {
    const handleResize = () => {
      const shell = gridShellRef.current;
      if (!shell) return;
      if (transitionTlRef.current) {
        transitionTlRef.current.kill();
        transitionTlRef.current = null;
      }
      pendingExpandRef.current = null;
      gsap.set(shell, { clearProps: "height,overflow" });
      if (visibleCount !== renderedCount) {
        setRenderedCount(visibleCount);
      }
      lenis?.resize();
      ScrollTrigger.refresh();
    };

    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [lenis, renderedCount, visibleCount]);

  const { contextSafe } = useGSAP(
    () => {
      if (loading || error || repositories.length === 0 || !gridRef.current) {
        return;
      }

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (headingRef.current) {
          gsap.from(headingRef.current, {
            y: 24,
            autoAlpha: 0,
            duration: 0.7,
            ease: "power2.out",
            clearProps: "transform,opacity,visibility",
            scrollTrigger: {
              trigger: headingRef.current,
              start: "top 85%",
              once: true,
            },
          });
        }

        const initialCards =
          gridRef.current?.querySelectorAll<HTMLElement>("[data-repo-card]");
        if (initialCards && initialCards.length > 0) {
          gsap.from(initialCards, {
            y: 26,
            autoAlpha: 0,
            duration: 0.55,
            stagger: 0.07,
            ease: "power2.out",
            clearProps: "transform,opacity,visibility",
            scrollTrigger: {
              trigger: gridRef.current,
              start: "top 85%",
              once: true,
            },
          });
        }
      });
    },
    { scope: sectionRef, dependencies: [loading, error, repositories.length] }
  );

  const canShowMore = visibleCount < repositories.length;
  const canShowLess = visibleCount > INITIAL_COUNT;

  // Suppress hover while the grid height animates so a stationary cursor
  // does not trigger a ripple on a card passing underneath it.
  const freezeHover = () => {
    hoverSuppressedRef.current = true;
    window.addEventListener("pointermove", releaseHoverSuppression, {
      once: true,
      passive: true,
    });

    const grid = gridRef.current;
    if (!grid) return;

    // Kill bubble tweens before resetting so a half-finished hover entrance
    // cannot keep painting over the reset values.
    const bubbles = grid.querySelectorAll("[data-bubble], [data-ring]");
    gsap.killTweensOf(bubbles);
    gsap.set(bubbles, { scale: 0, autoAlpha: 0 });

    const cards = Array.from(
      grid.querySelectorAll<HTMLElement>("[data-repo-card]")
    );
    const hoveredCards = cards.filter(
      (card) => Number(gsap.getProperty(card, "y")) < 0
    );
    if (hoveredCards.length > 0) {
      gsap.killTweensOf(hoveredCards, "y");
      gsap.set(hoveredCards, { y: 0 });
    }
  };

  const showMore = contextSafe(() => {
    const shell = gridShellRef.current;
    const grid = gridRef.current;
    if (!shell || !grid) return;

    const nextCount = Math.min(visibleCount + STEP, repositories.length);
    if (nextCount === visibleCount) return;

    freezeHover();

    if (prefersReducedMotion()) {
      transitionTlRef.current?.kill();
      transitionTlRef.current = null;
      pendingExpandRef.current = null;
      gsap.set(shell, { clearProps: "height,overflow" });
      setVisibleCount(nextCount);
      setRenderedCount(nextCount);
      return;
    }

    const currentShellHeight = shell.getBoundingClientRect().height;
    const prevVisible = visibleCount;
    transitionTlRef.current?.kill();
    transitionTlRef.current = null;

    // Reversing an active Show Less before its extra cards unmount:
    // animate the already-mounted cards back in without remounting.
    if (nextCount <= renderedCount) {
      setVisibleCount(nextCount);

      const allCards = Array.from(
        grid.querySelectorAll<HTMLElement>("[data-repo-card]")
      );
      const activeCards = allCards.slice(0, nextCount);
      const revivable = allCards.slice(prevVisible, nextCount);
      const extraMounted = allCards.slice(nextCount);

      gsap.set(activeCards, { clearProps: "pointerEvents" });

      const shellTop = shell.getBoundingClientRect().top;
      const padBottom =
        parseFloat(window.getComputedStyle(shell).paddingBottom) || 0;
      const activeBottom = Math.max(
        ...activeCards.map(
          (card) =>
            card.getBoundingClientRect().bottom -
            Number(gsap.getProperty(card, "y")) -
            shellTop
        )
      );
      const targetHeight = Math.max(0, activeBottom + padBottom);

      gsap.set(shell, { height: currentShellHeight, overflow: "hidden" });

      const tl = gsap.timeline({
        onComplete: () => {
          transitionTlRef.current = null;
          if (extraMounted.length > 0) {
            setRenderedCount(nextCount);
          } else {
            gsap.set(shell, { clearProps: "height,overflow" });
            lenis?.resize();
            ScrollTrigger.refresh();
          }
        },
      });

      tl.to(
        shell,
        {
          height: targetHeight,
          duration: 0.46,
          ease: "power3.inOut",
        },
        0
      );

      if (revivable.length > 0) {
        tl.to(
          revivable,
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.4,
            stagger: { amount: Math.min(0.2, revivable.length * 0.04) },
            ease: "power3.out",
            clearProps: "transform,opacity,visibility",
          },
          0.04
        );
      }

      transitionTlRef.current = tl;
      return;
    }

    gsap.set(shell, { height: currentShellHeight, overflow: "hidden" });
    pendingExpandRef.current = {
      fromCount: renderedCount,
      fromHeight: currentShellHeight,
    };
    setVisibleCount(nextCount);
    setRenderedCount(nextCount);
  });

  const showLess = contextSafe(() => {
    const shell = gridShellRef.current;
    const grid = gridRef.current;
    if (!shell || !grid) return;

    freezeHover();

    if (prefersReducedMotion()) {
      transitionTlRef.current?.kill();
      transitionTlRef.current = null;
      pendingExpandRef.current = null;
      gsap.set(shell, { clearProps: "height,overflow" });
      setVisibleCount(INITIAL_COUNT);
      setRenderedCount(INITIAL_COUNT);
      return;
    }

    const currentShellHeight = shell.getBoundingClientRect().height;
    transitionTlRef.current?.kill();
    transitionTlRef.current = null;
    pendingExpandRef.current = null;

    const allCards = Array.from(
      grid.querySelectorAll<HTMLElement>("[data-repo-card]")
    );
    const keep = allCards.slice(0, INITIAL_COUNT);
    const leaving = allCards.slice(INITIAL_COUNT);

    setVisibleCount(INITIAL_COUNT);

    if (leaving.length === 0 || keep.length === 0) {
      gsap.set(shell, { clearProps: "height,overflow" });
      setRenderedCount(INITIAL_COUNT);
      return;
    }

    // Measure the resting height of the kept rows while all cards stay in grid flow,
    // so CSS Grid never stretches row tracks during the collapse.
    const shellTop = shell.getBoundingClientRect().top;
    const padBottom =
      parseFloat(window.getComputedStyle(shell).paddingBottom) || 0;
    const keepBottom = Math.max(
      ...keep.map(
        (card) =>
          card.getBoundingClientRect().bottom -
          Number(gsap.getProperty(card, "y")) -
          shellTop
      )
    );
    const targetHeight = Math.max(0, keepBottom + padBottom);
    const heightDelta = Math.max(0, currentShellHeight - targetHeight);

    gsap.set(shell, { height: currentShellHeight, overflow: "hidden" });
    gsap.set(leaving, { pointerEvents: "none" });

    const collapseDuration = Math.min(0.62, 0.42 + leaving.length * 0.01);

    // Scroll smoothly with the closing drawer when the kept rows are above the viewport.
    const startScrollY = window.scrollY;
    let targetScrollY = startScrollY;
    const actionsEl = actionsRef.current;
    const sectionEl = sectionRef.current;
    if (actionsEl && sectionEl && heightDelta > 0) {
      const actionsBottom = actionsEl.getBoundingClientRect().bottom;
      const projectedActionsBottom = actionsBottom - heightDelta;
      const minComfortableBottom = Math.min(window.innerHeight * 0.5, 380);
      if (projectedActionsBottom < minComfortableBottom) {
        const sectionTopDocY =
          startScrollY + sectionEl.getBoundingClientRect().top;
        const desiredScrollY = startScrollY - heightDelta;
        targetScrollY = Math.max(
          0,
          Math.min(startScrollY, Math.max(sectionTopDocY - 72, desiredScrollY))
        );
      }
    }

    if (Math.abs(targetScrollY - startScrollY) > 2) {
      const scrollEase = gsap.parseEase("power3.inOut");
      if (lenis) {
        lenis.scrollTo(targetScrollY, {
          duration: collapseDuration,
          easing: scrollEase,
          force: true,
        });
      } else {
        window.scrollTo({ top: targetScrollY, behavior: "smooth" });
      }
    }

    const tl = gsap.timeline({
      onComplete: () => {
        transitionTlRef.current = null;
        setRenderedCount(INITIAL_COUNT);
      },
    });

    tl.to(
      leaving,
      {
        autoAlpha: 0,
        y: -14,
        duration: 0.26,
        stagger: {
          amount: Math.min(0.22, leaving.length * 0.025),
          from: "end",
        },
        ease: "power2.in",
      },
      0
    ).to(
      shell,
      {
        height: targetHeight,
        duration: collapseDuration,
        ease: "power3.inOut",
      },
      0.05
    );

    transitionTlRef.current = tl;
  });

  useIsomorphicLayoutEffect(() => {
    const shell = gridShellRef.current;
    const grid = gridRef.current;
    if (!shell || !grid) return;

    const pending = pendingExpandRef.current;
    if (!pending) {
      if (!transitionTlRef.current) {
        gsap.set(shell, { clearProps: "height,overflow" });
        lenis?.resize();
        ScrollTrigger.refresh();
      }
      return;
    }

    pendingExpandRef.current = null;

    const runExpand = contextSafe(() => {
      const allCards = Array.from(
        grid.querySelectorAll<HTMLElement>("[data-repo-card]")
      );
      const interruptedCards = allCards
        .slice(INITIAL_COUNT, pending.fromCount)
        .filter(
          (card) =>
            Number(gsap.getProperty(card, "opacity")) < 1 ||
            Number(gsap.getProperty(card, "y")) !== 0
        );
      const enteringCards = allCards.slice(pending.fromCount);
      const targetHeight = measureNaturalShellHeight(shell, grid);

      // Lock the shell to its previous height and hide new cards before first paint.
      gsap.set(shell, { height: pending.fromHeight, overflow: "hidden" });
      gsap.set(allCards, { clearProps: "pointerEvents" });

      if (enteringCards.length > 0) {
        gsap.set(enteringCards, { autoAlpha: 0, y: 22 });
      }

      const tl = gsap.timeline({
        onComplete: () => {
          transitionTlRef.current = null;
          gsap.set(shell, { clearProps: "height,overflow" });
          lenis?.resize();
          ScrollTrigger.refresh();
        },
      });

      tl.to(
        shell,
        {
          height: targetHeight,
          duration: 0.52,
          ease: "power3.inOut",
        },
        0
      );

      if (interruptedCards.length > 0) {
        tl.to(
          interruptedCards,
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.3,
            ease: "power2.out",
            clearProps: "transform,opacity,visibility",
          },
          0
        );
      }

      if (enteringCards.length > 0) {
        tl.to(
          enteringCards,
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.44,
            stagger: { amount: Math.min(0.24, enteringCards.length * 0.045) },
            ease: "power3.out",
            clearProps: "transform,opacity,visibility",
          },
          0.06
        );
      }

      transitionTlRef.current = tl;
    });

    runExpand();
  }, [renderedCount, contextSafe, lenis]);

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
    <section ref={sectionRef} className={SECTION}>
      <h1 ref={headingRef} className={SECTION_HEADING}>
        My <span className={HEADING_ACCENT}>GitHub Repository</span>
      </h1>

      {loading ? (
        <div aria-busy="true" className={GRID_REPOS}>
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-60 animate-pulse bg-custom-slate/70 dark:bg-gray-700/70"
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
          <div
            ref={gridShellRef}
            className="relative -mx-2 -mb-3 -mt-2 px-2 pb-3 pt-2 [overflow-anchor:none]"
          >
            <div ref={gridRef} className={GRID_REPOS}>
              {repositories.slice(0, renderedCount).map((repo) => {
                const updatedYear = repo.updated_at
                  ? new Date(repo.updated_at).getFullYear()
                  : null;
                const descriptionText = getRepoDescription(repo);

                return (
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
                      <div className="flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-1.5 rounded-sm bg-slate-900/10 px-2.5 py-1 text-xs font-semibold text-slate-900 dark:bg-slate-900/40 dark:text-slate-100">
                          <span
                            className="h-2.5 w-2.5 rounded-full ring-1 ring-black/15 dark:ring-white/20"
                            style={{
                              backgroundColor: repo.language
                                ? getLanguageColor(repo.language)
                                : "#0891b2",
                            }}
                            aria-hidden="true"
                          />
                          {repo.language || "Docs & Config"}
                        </span>

                        <div className="flex items-center gap-2 text-xs font-semibold tabular-nums text-slate-700 dark:text-slate-300">
                          {updatedYear && <span>{updatedYear}</span>}
                          <Github
                            aria-hidden="true"
                            className="h-4 w-4 shrink-0 text-cyan-700 dark:text-teal-400"
                          />
                        </div>
                      </div>

                      <h2 className="mt-3 line-clamp-2 break-words text-lg font-bold leading-snug text-slate-900 dark:text-white sm:text-xl">
                        {repo.name}
                      </h2>

                      <div
                        aria-hidden="true"
                        className="mt-3 h-[3px] w-full origin-left scale-x-[0.18] bg-cyan-700 transition-transform duration-500 ease-out group-hover:scale-x-100 motion-reduce:transition-none dark:bg-teal-400"
                      />

                      <p className="mt-3 line-clamp-3 min-h-[4.25rem] text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                        {descriptionText}
                      </p>

                      <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-900/10 pt-3.5 text-xs font-medium text-slate-700 dark:border-white/10 dark:text-slate-200">
                        <div className="flex items-center gap-3">
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Star
                              aria-hidden="true"
                              className="h-4 w-4 text-cyan-700 dark:text-teal-400"
                            />
                            {repo.stargazers_count}
                            <span className="sr-only"> stars</span>
                          </span>
                          {repo.forks_count > 0 && (
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <GitFork
                                aria-hidden="true"
                                className="h-4 w-4 text-cyan-700 dark:text-teal-400"
                              />
                              {repo.forks_count}
                              <span className="sr-only"> forks</span>
                            </span>
                          )}
                        </div>

                        <span className="inline-flex items-center gap-1 font-semibold text-cyan-800 dark:text-teal-300">
                          Open repo
                          <ArrowUpRight
                            aria-hidden="true"
                            className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none"
                          />
                        </span>
                      </div>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>

          <div
            ref={actionsRef}
            className="mt-10 flex flex-wrap items-center justify-center gap-4"
          >
            {canShowMore && (
              <button
                type="button"
                onClick={showMore}
                aria-expanded={visibleCount > INITIAL_COUNT}
                className={BUTTON_PRIMARY}
              >
                Show More ({repositories.length - visibleCount} left)
              </button>
            )}

            {canShowLess && (
              <button
                type="button"
                onClick={showLess}
                aria-expanded={visibleCount > INITIAL_COUNT}
                className={BUTTON_GHOST}
              >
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
    </section>
  );
}
