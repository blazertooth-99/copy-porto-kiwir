"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import { Github, Star } from "lucide-react";
import { gsap } from "gsap";
import { Flip } from "gsap/Flip";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getLanguageColor } from "../utils/languageColors";

interface Repository {
  id: number;
  name: string;
  description: string | null;
  stargazers_count: number;
  html_url: string;
  language: string | null;
}

const INITIAL_COUNT = 6;
const STEP = 6;
const MAX_COLUMNS = 4;

const columnClass: Record<number, string> = {
  1: "sm:grid-cols-1 lg:grid-cols-1",
  2: "sm:grid-cols-2 lg:grid-cols-2",
  3: "sm:grid-cols-2 lg:grid-cols-3",
  4: "sm:grid-cols-2 lg:grid-cols-4",
};

const controlClass =
  "inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-white/40 bg-transparent px-7 py-3 text-base font-semibold text-white transition-colors duration-300 hover:border-cyan-300 hover:bg-cyan-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-custom-blue dark:border-teal-400/60 dark:hover:border-teal-300 dark:hover:bg-teal-400 dark:hover:text-black dark:focus-visible:ring-offset-slate-800";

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
  const controlsRef = useRef<HTMLDivElement>(null);
  const githubIconRef = useRef<SVGSVGElement>(null);
  const flipStateRef = useRef<ReturnType<typeof Flip.getState> | null>(null);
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
        "https://api.github.com/users/blazertooth-99/repos?per_page=100"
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

  const displayedRepos = repositories.slice(0, visibleCount);
  const columns = Math.min(
    MAX_COLUMNS,
    Math.max(1, Math.ceil(displayedRepos.length / 3))
  );
  const allShown = repositories.length > 0 && visibleCount >= repositories.length;

  // Clear hover state and freeze hover detection so the grid reflow under a
  // stationary cursor cannot trigger a bubble on a card the user never entered.
  const captureGrid = () => {
    hoverSuppressedRef.current = true;
    window.addEventListener("pointermove", releaseHoverSuppression, {
      once: true,
      passive: true,
    });

    const grid = gridRef.current;
    if (!grid) return;

    gsap.set(grid.querySelectorAll("[data-bubble]"), { scale: 0 });
    gsap.set(grid.querySelectorAll("[data-repo-card]"), { y: 0 });

    if (!prefersReducedMotion()) {
      flipStateRef.current = Flip.getState(
        grid.querySelectorAll("[data-repo-card]")
      );
    }
  };

  const showMore = () => {
    captureGrid();
    setVisibleCount((count) => Math.min(count + STEP, repositories.length));
  };

  const showLess = () => {
    captureGrid();
    setVisibleCount(INITIAL_COUNT);
  };

  useIsomorphicLayoutEffect(() => {
    const state = flipStateRef.current;
    flipStateRef.current = null;

    const grid = gridRef.current;
    if (!state || !grid || prefersReducedMotion()) return;

    const cards = grid.querySelectorAll("[data-repo-card]");
    gsap.set(cards, { willChange: "transform" });

    // Lock the final height while Flip takes cards out of flow, so the section
    // below never collapses upward mid-animation.
    const lockedHeight = grid.offsetHeight;
    grid.style.height = `${lockedHeight}px`;

    // Refresh before the tween so later sections never recalculate mid-animation.
    ScrollTrigger.refresh();

    const tl = Flip.from(state, {
      duration: 0.55,
      ease: "power2.inOut",
      absolute: true,
      force3D: true,
      onEnter: (elements) =>
        gsap.fromTo(
          elements,
          { opacity: 0 },
          {
            opacity: 1,
            duration: 0.35,
            stagger: 0.03,
            ease: "power1.out",
          }
        ),
      onLeave: (elements) =>
        gsap.to(elements, {
          opacity: 0,
          duration: 0.25,
          ease: "power1.in",
        }),
      onComplete: () => {
        grid.style.height = "";
        gsap.set(cards, { clearProps: "willChange" });
      },
    });

    return () => {
      tl.kill();
      grid.style.height = "";
      gsap.set(cards, { clearProps: "willChange" });
    };
  }, [visibleCount]);

  useEffect(() => {
    if (!allShown || !controlsRef.current || prefersReducedMotion()) return;

    gsap.from(controlsRef.current.querySelectorAll("[data-control]"), {
      y: 10,
      autoAlpha: 0,
      duration: 0.35,
      stagger: 0.08,
      ease: "power2.out",
      clearProps: "all",
    });
  }, [allShown]);

  const handleCardEnter = (event: MouseEvent<HTMLAnchorElement>) => {
    if (hoverSuppressedRef.current || prefersReducedMotion()) return;
    const card = event.currentTarget;
    const bubble = card.querySelector<HTMLElement>("[data-bubble]");
    const rule = card.querySelector<HTMLElement>("[data-rule]");
    const rect = card.getBoundingClientRect();

    gsap.to(card, { y: -4, duration: 0.3, ease: "power2.out" });

    if (bubble) {
      gsap.set(bubble, {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
        xPercent: -50,
        yPercent: -50,
        scale: 0,
      });
      gsap.to(bubble, { scale: 1, duration: 0.6, ease: "power2.out" });
    }

    if (rule) {
      gsap.to(rule, { scaleX: 1, duration: 0.35, ease: "power2.out" });
    }
  };

  const handleCardLeave = (event: MouseEvent<HTMLAnchorElement>) => {
    if (prefersReducedMotion()) return;
    const card = event.currentTarget;
    const bubble = card.querySelector<HTMLElement>("[data-bubble]");
    const rule = card.querySelector<HTMLElement>("[data-rule]");

    gsap.to(card, { y: 0, duration: 0.3, ease: "power2.out" });
    if (bubble) {
      gsap.to(bubble, { scale: 0, duration: 0.4, ease: "power2.in" });
    }
    if (rule) {
      gsap.to(rule, { scaleX: 0, duration: 0.3, ease: "power2.in" });
    }
  };

  const handleControlEnter = (event: MouseEvent<HTMLElement>) => {
    if (prefersReducedMotion()) return;
    gsap.to(event.currentTarget, {
      y: -2,
      scale: 1.04,
      duration: 0.25,
      ease: "power2.out",
    });
  };

  const handleControlLeave = (event: MouseEvent<HTMLElement>) => {
    if (prefersReducedMotion()) return;
    gsap.to(event.currentTarget, {
      y: 0,
      scale: 1,
      duration: 0.3,
      ease: "power2.out",
    });
  };

  const handleGithubEnter = () => {
    if (prefersReducedMotion()) return;
    gsap.to(githubIconRef.current, {
      scale: 1.2,
      rotate: -8,
      duration: 0.3,
      ease: "back.out(2)",
    });
  };

  const handleGithubLeave = () => {
    if (prefersReducedMotion()) return;
    gsap.to(githubIconRef.current, {
      scale: 1,
      rotate: 0,
      duration: 0.3,
      ease: "power2.out",
    });
  };

  return (
    <div
      ref={sectionRef}
      className="w-full overflow-x-clip bg-custom-blue px-4 py-16 dark:bg-slate-800 sm:px-6 md:py-24 lg:px-8"
    >
      <h1
        ref={headingRef}
        className="mb-10 text-center text-3xl font-bold text-white md:mb-14 md:text-4xl lg:text-5xl"
      >
        My{" "}
        <span className="text-cyan-500 dark:text-teal-400">
          GitHub Repository
        </span>
      </h1>

      {loading ? (
        <div
          aria-busy="true"
          className="mx-auto grid max-w-6xl grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5"
        >
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-56 animate-pulse rounded-xl border border-white/10 bg-white/10"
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
            className={controlClass}
            onMouseEnter={handleControlEnter}
            onMouseLeave={handleControlLeave}
          >
            Retry
          </button>
        </div>
      ) : repositories.length === 0 ? (
        <p className="text-center text-base text-white/80">
          No public repositories to show yet.
        </p>
      ) : (
        <>
          <div className="mx-auto max-w-6xl overflow-hidden p-1">
            <div
              ref={gridRef}
              className={`grid grid-cols-1 gap-4 sm:gap-5 ${columnClass[columns]}`}
            >
              {displayedRepos.map((repo) => (
              <a
                key={repo.id}
                data-repo-card
                href={repo.html_url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${repo.name} on GitHub`}
                onMouseEnter={handleCardEnter}
                onMouseLeave={handleCardLeave}
                className="relative flex h-full flex-col overflow-hidden rounded-xl border border-cyan-800/40 bg-custom-slate p-5 transition-colors duration-300 hover:border-cyan-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-custom-blue dark:border-teal-400/40 dark:bg-gray-700 dark:hover:border-teal-400 dark:focus-visible:ring-offset-slate-800"
              >
                <span
                  aria-hidden="true"
                  data-bubble
                  className="pointer-events-none absolute left-0 top-0 h-[40rem] w-[40rem] scale-0 rounded-full bg-cyan-600/10 dark:bg-teal-400/10"
                />

                <div className="relative z-10 flex h-full flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="text-lg font-semibold text-black dark:text-teal-400 md:text-xl">
                      {repo.name}
                    </h2>
                    <Github
                      aria-hidden="true"
                      className="h-5 w-5 shrink-0 text-cyan-800 dark:text-teal-400"
                    />
                  </div>

                  <div
                    aria-hidden="true"
                    data-rule
                    className="mt-3 h-0.5 w-full origin-left scale-x-0 bg-cyan-600 dark:bg-teal-400"
                  />

                  <p className="mt-3 line-clamp-3 text-sm text-gray-950 dark:text-gray-200 md:text-base">
                    {repo.description || "No description available."}
                  </p>

                  <div className="mt-auto flex items-center justify-between gap-3 pt-6 text-sm">
                    {repo.language ? (
                      <span className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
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
                      <span className="text-gray-700 dark:text-gray-300">
                        No language
                      </span>
                    )}

                    <span
                      className="flex items-center gap-1 text-gray-700 dark:text-gray-300"
                      aria-label={`${repo.stargazers_count} stars`}
                    >
                      <Star
                        aria-hidden="true"
                        className="h-4 w-4 text-cyan-800 dark:text-teal-400"
                      />
                      {repo.stargazers_count}
                    </span>
                  </div>
                </div>
              </a>
            ))}
            </div>
          </div>

          <div
            ref={controlsRef}
            className="mt-10 flex flex-wrap items-center justify-center gap-4"
          >
            {!allShown && (
              <button
                type="button"
                data-control
                onClick={showMore}
                onMouseEnter={handleControlEnter}
                onMouseLeave={handleControlLeave}
                className={controlClass}
              >
                Show More
              </button>
            )}

            {allShown && (
              <a
                data-control
                href="https://github.com/blazertooth-99"
                target="_blank"
                rel="noopener noreferrer"
                onMouseEnter={(event) => {
                  handleControlEnter(event);
                  handleGithubEnter();
                }}
                onMouseLeave={(event) => {
                  handleControlLeave(event);
                  handleGithubLeave();
                }}
                className={controlClass}
              >
                <Github
                  ref={githubIconRef}
                  aria-hidden="true"
                  className="h-5 w-5"
                />
                Visit my GitHub
              </a>
            )}

            {allShown && visibleCount > INITIAL_COUNT && (
              <button
                type="button"
                data-control
                onClick={showLess}
                onMouseEnter={handleControlEnter}
                onMouseLeave={handleControlLeave}
                className={controlClass}
              >
                Show Less
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
