"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent as ReactFocusEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { Pause, Play, X } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { techIcons, type TechIcon } from "../constant";
import {
  CARD_BASE,
  HEADING_ACCENT,
  SECTION,
  SECTION_HEADING,
} from "./section-theme";
import {
  Tooltip,
  TooltipArrow,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const HOVER_DELAY_MS = 200;

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function TechStack() {
  const [openTooltipId, setOpenTooltipId] = useState<number | null>(null);
  const [activeStack, setActiveStack] = useState<TechIcon | null>(null);
  const [isMotionPaused, setIsMotionPaused] = useState(false);
  const [isSectionVisible, setIsSectionVisible] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const gridRef = useRef<HTMLUListElement>(null);
  const modalScopeRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const revealCardRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  const enterTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const leaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isClosingRef = useRef(false);
  const suppressFocusTooltipRef = useRef(false);

  const clearTooltipTimers = useCallback(() => {
    if (enterTimerRef.current !== null) {
      clearTimeout(enterTimerRef.current);
      enterTimerRef.current = null;
    }
    if (leaveTimerRef.current !== null) {
      clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearTooltipTimers();
  }, [clearTooltipTimers]);

  // Pause floating card keyframes while off-screen so GPU compositing stays idle outside view.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsSectionVisible(Boolean(entry?.isIntersecting));
      },
      { rootMargin: "100px 0px" },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  const scheduleTooltipOpen = useCallback(
    (id: number) => {
      clearTooltipTimers();
      enterTimerRef.current = setTimeout(() => {
        enterTimerRef.current = null;
        setOpenTooltipId(id);
      }, HOVER_DELAY_MS);
    },
    [clearTooltipTimers],
  );

  const scheduleTooltipClose = useCallback(
    (id: number) => {
      clearTooltipTimers();
      leaveTimerRef.current = setTimeout(() => {
        leaveTimerRef.current = null;
        setOpenTooltipId((current) => (current === id ? null : current));
      }, HOVER_DELAY_MS);
    },
    [clearTooltipTimers],
  );

  const { contextSafe } = useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section || prefersReducedMotion()) return;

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

      const cards = gsap.utils.toArray<HTMLElement>(
        "[data-tech-card]",
        section,
      );
      if (cards.length > 0 && gridRef.current) {
        gsap.from(cards, {
          autoAlpha: 0,
          y: 20,
          duration: 0.45,
          stagger: 0.04,
          ease: "power2.out",
          clearProps: "opacity,visibility,transform",
          scrollTrigger: {
            trigger: gridRef.current,
            start: "top 85%",
            once: true,
          },
        });
      }
    },
    { scope: sectionRef },
  );

  useGSAP(
    () => {
      if (!activeStack) return;

      const overlay = overlayRef.current;
      const card = revealCardRef.current;
      if (!overlay || !card) return;

      const details = gsap.utils.toArray<HTMLElement>(
        "[data-reveal-detail]",
        card,
      );

      requestAnimationFrame(() => {
        closeBtnRef.current?.focus();
      });

      if (prefersReducedMotion()) {
        gsap.set(overlay, { autoAlpha: 1 });
        gsap.set(card, { autoAlpha: 1, scale: 1, y: 0, rotationY: 0 });
        gsap.set(details, { autoAlpha: 1, y: 0 });
        return;
      }

      gsap.set(card, {
        transformPerspective: 1100,
        transformOrigin: "50% 50%",
      });

      const tl = gsap.timeline();
      tl.fromTo(
        overlay,
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.22, ease: "power2.out" },
        0,
      )
        .fromTo(
          card,
          {
            autoAlpha: 0,
            scale: 0.72,
            y: 24,
            rotationY: 0,
          },
          {
            autoAlpha: 1,
            scale: 1,
            y: 0,
            rotationY: 360,
            duration: 0.72,
            ease: "back.out(1.2)",
          },
          0.03,
        )
        .fromTo(
          details,
          { autoAlpha: 0, y: 10 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.28,
            stagger: 0.05,
            ease: "power2.out",
          },
          0.4,
        );
    },
    { dependencies: [activeStack], scope: modalScopeRef },
  );

  const restoreTriggerFocus = useCallback(() => {
    const trigger = lastTriggerRef.current;
    if (!trigger) return;
    suppressFocusTooltipRef.current = true;
    requestAnimationFrame(() => {
      trigger.focus();
      setTimeout(() => {
        suppressFocusTooltipRef.current = false;
      }, 50);
    });
  }, []);

  const closeRevealCard = useCallback(() => {
    const runClose = contextSafe(() => {
      if (!activeStack || isClosingRef.current) return;

      const overlay = overlayRef.current;
      const card = revealCardRef.current;

      if (prefersReducedMotion() || !overlay || !card) {
        setActiveStack(null);
        restoreTriggerFocus();
        return;
      }

      isClosingRef.current = true;
      gsap
        .timeline({
          onComplete: () => {
            isClosingRef.current = false;
            setActiveStack(null);
            restoreTriggerFocus();
          },
        })
        .to(
          card,
          {
            autoAlpha: 0,
            scale: 0.88,
            y: 14,
            duration: 0.2,
            ease: "power2.in",
          },
          0,
        )
        .to(
          overlay,
          {
            autoAlpha: 0,
            duration: 0.2,
            ease: "power2.in",
          },
          0,
        );
    });
    runClose();
  }, [activeStack, contextSafe, restoreTriggerFocus]);

  useEffect(() => {
    if (!activeStack && openTooltipId === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (activeStack) {
          event.preventDefault();
          closeRevealCard();
        } else if (openTooltipId !== null) {
          clearTooltipTimers();
          setOpenTooltipId(null);
        }
        return;
      }

      if (event.key === "Tab" && activeStack) {
        event.preventDefault();
        closeBtnRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeStack, closeRevealCard, clearTooltipTimers, openTooltipId]);

  const handleCardPointerEnter = (
    event: ReactPointerEvent<HTMLButtonElement>,
    id: number,
  ) => {
    if (event.pointerType !== "mouse" || activeStack) return;
    if (openTooltipId === id) {
      clearTooltipTimers();
      return;
    }
    scheduleTooltipOpen(id);
  };

  const handleCardPointerLeave = (
    event: ReactPointerEvent<HTMLButtonElement>,
    id: number,
  ) => {
    if (event.pointerType !== "mouse") return;
    scheduleTooltipClose(id);
  };

  const handleCardFocus = (
    event: ReactFocusEvent<HTMLButtonElement>,
    id: number,
  ) => {
    if (suppressFocusTooltipRef.current || activeStack) return;
    if (!event.currentTarget.matches(":focus-visible")) return;
    scheduleTooltipOpen(id);
  };

  const handleCardBlur = (id: number) => {
    scheduleTooltipClose(id);
  };

  const handleCardClick = contextSafe(
    (item: TechIcon, buttonEl: HTMLButtonElement) => {
      clearTooltipTimers();
      setOpenTooltipId(null);
      lastTriggerRef.current = buttonEl;
      isClosingRef.current = false;

      if (!prefersReducedMotion()) {
        gsap.fromTo(
          buttonEl,
          { scale: 0.93 },
          {
            scale: 1,
            duration: 0.26,
            ease: "back.out(2)",
            overwrite: "auto",
          },
        );
      }

      setActiveStack(item);
    },
  );

  return (
    <section
      id="TECHSTACK"
      ref={sectionRef}
      aria-labelledby="techstack-heading"
      className={SECTION}
    >
      <div className="mx-auto max-w-5xl 3xl:max-w-6xl">
        <h2
          id="techstack-heading"
          ref={headingRef}
          className={`${SECTION_HEADING} !mb-4 md:!mb-5`}
        >
          Tech <span className={HEADING_ACCENT}>Stack</span>
        </h2>

        <div className="mb-10 flex flex-col items-center justify-center gap-3 sm:mb-14 sm:flex-row sm:gap-4">
          <p className="text-center text-sm text-gray-100/90 sm:text-base">
            Hover to preview a stack, or click any card to inspect it.
          </p>
          <button
            type="button"
            onClick={() => setIsMotionPaused((prev) => !prev)}
            aria-pressed={isMotionPaused}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border-2 border-white/45 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition-colors duration-200 hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-custom-blue motion-reduce:hidden dark:border-teal-400/55 dark:bg-slate-900/40 dark:hover:bg-teal-400/15 dark:focus-visible:ring-offset-slate-800 sm:text-sm"
          >
            {isMotionPaused ? (
              <>
                <Play
                  aria-hidden="true"
                  className="h-4 w-4 text-cyan-300 dark:text-teal-300"
                />
                Resume motion
              </>
            ) : (
              <>
                <Pause
                  aria-hidden="true"
                  className="h-4 w-4 text-cyan-300 dark:text-teal-300"
                />
                Pause motion
              </>
            )}
          </button>
        </div>

        <TooltipProvider delayDuration={HOVER_DELAY_MS} skipDelayDuration={0}>
          <ul
            ref={gridRef}
            className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 md:grid-cols-4 md:gap-6 lg:grid-cols-6"
          >
            {techIcons.map((item, index) => {
              const {
                id,
                Icon,
                label,
                category,
                description,
                color,
                duration,
              } = item;
              const floatStyle = {
                "--float-duration": `${duration}s`,
                "--float-delay": `${(index * -0.35).toFixed(2)}s`,
              } as CSSProperties;

              return (
                <li
                  key={id}
                  style={floatStyle}
                  data-paused={
                    isMotionPaused || !isSectionVisible || Boolean(activeStack)
                      ? "true"
                      : "false"
                  }
                  className="tech-float-item"
                >
                  <Tooltip open={openTooltipId === id}>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        data-tech-card
                        aria-haspopup="dialog"
                        aria-expanded={activeStack?.id === id}
                        onPointerEnter={(e) => handleCardPointerEnter(e, id)}
                        onPointerLeave={(e) => handleCardPointerLeave(e, id)}
                        onFocus={(e) => handleCardFocus(e, id)}
                        onBlur={() => handleCardBlur(id)}
                        onClick={(e) => handleCardClick(item, e.currentTarget)}
                        className={`${CARD_BASE} group flex min-h-[112px] w-full flex-col items-center justify-center gap-2.5 rounded-xl border-2 border-cyan-700/35 p-4 text-center transition-[transform,box-shadow,border-color] duration-200 ease-out hover:-translate-x-0.5 hover:-translate-y-1 hover:border-cyan-700 hover:shadow-[8px_8px_0_0_#0891b2] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[3px_3px_0_0_#0891b2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-custom-blue motion-reduce:transition-none dark:border-teal-400/35 dark:hover:border-teal-400 dark:hover:shadow-[8px_8px_0_0_#2dd4bf] dark:active:shadow-[3px_3px_0_0_#2dd4bf] dark:focus-visible:ring-offset-slate-800 sm:min-h-[126px] sm:p-5`}
                      >
                        <Icon
                          aria-hidden="true"
                          className={`text-4xl transition-transform duration-200 ease-out group-hover:scale-110 motion-reduce:transition-none sm:text-5xl ${color}`}
                        />
                        <span className="text-xs font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-sm">
                          {label}
                        </span>
                      </button>
                    </TooltipTrigger>

                    <TooltipContent
                      side="top"
                      align="center"
                      onPointerEnter={() => {
                        clearTooltipTimers();
                      }}
                      onPointerLeave={() => scheduleTooltipClose(id)}
                      className="w-64 max-w-[calc(100vw-2rem)]"
                    >
                      <div className="flex items-center gap-2">
                        <Icon
                          aria-hidden="true"
                          className={`h-4 w-4 shrink-0 ${color}`}
                        />
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          {label}
                        </span>
                        <span className="ml-auto rounded bg-cyan-700/10 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-800 dark:bg-teal-400/15 dark:text-teal-300">
                          {category}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                        {description}
                      </p>
                      <TooltipArrow
                        className="fill-cyan-700 dark:fill-teal-400"
                        width={12}
                        height={6}
                      />
                    </TooltipContent>
                  </Tooltip>
                </li>
              );
            })}
          </ul>
        </TooltipProvider>
      </div>

      <div ref={modalScopeRef}>
        {activeStack && (
          <div
            ref={overlayRef}
            data-lenis-prevent
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                closeRevealCard();
              }
            }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-[2px]"
          >
            <div
              ref={revealCardRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="tech-reveal-title"
              aria-describedby="tech-reveal-desc"
              className="relative w-full max-w-sm rounded-xl border-2 border-cyan-700 bg-custom-slate p-6 text-slate-900 shadow-[8px_8px_0_0_#0891b2] dark:border-teal-400 dark:bg-slate-800 dark:text-white dark:shadow-[8px_8px_0_0_#2dd4bf] sm:max-w-md sm:p-8"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="rounded bg-cyan-800/10 px-2.5 py-1 text-xs font-bold text-cyan-900 dark:bg-teal-400/15 dark:text-teal-300">
                  {activeStack.category}
                </span>
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={closeRevealCard}
                  aria-label={`Close ${activeStack.label} card`}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border-2 border-slate-900/20 bg-white/80 text-slate-900 transition-colors duration-150 hover:border-cyan-700 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600 dark:border-white/20 dark:bg-slate-900/80 dark:text-white dark:hover:border-teal-400 dark:hover:bg-slate-900 dark:focus-visible:ring-teal-400"
                >
                  <X aria-hidden="true" className="h-5 w-5" />
                </button>
              </div>

              <div
                data-reveal-detail
                className="mx-auto mt-4 flex h-24 w-24 items-center justify-center rounded-xl border-2 border-cyan-700/35 bg-white shadow-[4px_4px_0_0_#0891b2] dark:border-teal-400/40 dark:bg-slate-900 dark:shadow-[4px_4px_0_0_#2dd4bf] sm:h-28 sm:w-28"
              >
                <activeStack.Icon
                  aria-hidden="true"
                  className={`text-5xl sm:text-6xl ${activeStack.color}`}
                />
              </div>

              <div data-reveal-detail className="mt-5 text-center">
                <h3
                  id="tech-reveal-title"
                  className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl"
                >
                  {activeStack.label}
                </h3>
                <div
                  aria-hidden="true"
                  className="mx-auto mt-3 h-[3px] w-14 bg-cyan-700 dark:bg-teal-400"
                />
              </div>

              <p
                id="tech-reveal-desc"
                data-reveal-detail
                className="mt-4 text-center text-sm leading-relaxed text-slate-700 dark:text-slate-200 sm:text-base"
              >
                {activeStack.description}
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
