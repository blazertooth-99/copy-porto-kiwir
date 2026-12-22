"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLenis } from "../utils/lenis";
import { projectList } from "../constant";
import {
  BUTTON_GHOST,
  BUTTON_PRIMARY,
  CARD_BASE,
  CARD_HOVER,
  GRID_PROJECTS,
  HEADING_ACCENT,
  SECTION,
  SECTION_HEADING,
} from "./section-theme";

gsap.registerPlugin(useGSAP, ScrollTrigger);

type QuickTo = ReturnType<typeof gsap.quickTo>;

const INITIAL_COUNT = 6;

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

// Two-tone label. Alternating it card by card gives the pointer a second
// signal that it is over a different project, not the same one again.
// Amber (#b45309) is the second tone: the page is deep blue and pale slate,
// so one warm offset shadow stays legible on both themes without adding a
// third hue to the palette.
const BUBBLE_TONE = {
  cyan: "bg-white text-slate-900 shadow-[3px_3px_0_0_#0891b2] dark:bg-teal-400 dark:text-black dark:shadow-[3px_3px_0_0_#0f766e]",
  amber:
    "bg-amber-50 text-amber-950 shadow-[3px_3px_0_0_#b45309] dark:bg-amber-300 dark:text-black dark:shadow-[3px_3px_0_0_#b45309]",
} as const;

type BubbleTone = keyof typeof BUBBLE_TONE;

export default function ProjectWork() {
  const [visibleCount, setVisibleCount] = useState(INITIAL_COUNT);
  const [renderedCount, setRenderedCount] = useState(INITIAL_COUNT);
  const [bubbleTone, setBubbleTone] = useState<BubbleTone>("cyan");

  const lenis = useLenis();
  const sectionRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const gridShellRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const followRef = useRef<{ x: QuickTo; y: QuickTo } | null>(null);
  const reduceRef = useRef(false);
  const transitionTlRef = useRef<gsap.core.Timeline | null>(null);
  const pendingExpandRef = useRef<{
    fromCount: number;
    fromHeight: number;
  } | null>(null);

  const { contextSafe } = useGSAP(
    () => {
      reduceRef.current = prefersReducedMotion();
      if (reduceRef.current) return;

      // Reveal only fades: the cards own a CSS transform transition for hover,
      // and a GSAP y-tween would fight it frame by frame.
      const cards = gsap.utils.toArray<HTMLElement>("[data-project-card]");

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

      if (cards.length > 0 && gridRef.current) {
        gsap.from(cards, {
          autoAlpha: 0,
          duration: 0.5,
          stagger: 0.08,
          ease: "power1.out",
          clearProps: "opacity,visibility",
          scrollTrigger: {
            trigger: gridRef.current,
            start: "top 85%",
            once: true,
          },
        });
      }

      ScrollTrigger.refresh();
    },
    { scope: sectionRef }
  );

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
      followRef.current = null;
    };
  }, [lenis, renderedCount, visibleCount]);

  const canShowMore = visibleCount < projectList.length;
  const canShowLess = visibleCount > INITIAL_COUNT;

  const hideCursorBubble = () => {
    if (!bubbleRef.current) return;
    gsap.killTweensOf(bubbleRef.current, "autoAlpha,scale");
    gsap.set(bubbleRef.current, { autoAlpha: 0, scale: 0.6 });
  };

  const showMore = contextSafe(() => {
    const shell = gridShellRef.current;
    const grid = gridRef.current;
    if (!shell || !grid) return;

    const nextCount = projectList.length;
    if (nextCount === visibleCount) return;

    hideCursorBubble();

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

    if (nextCount <= renderedCount) {
      setVisibleCount(nextCount);

      const allCards = Array.from(
        grid.querySelectorAll<HTMLElement>("[data-project-card]")
      );
      const activeCards = allCards.slice(0, nextCount);
      const revivable = allCards.slice(prevVisible, nextCount);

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
          gsap.set(shell, { clearProps: "height,overflow" });
          lenis?.resize();
          ScrollTrigger.refresh();
        },
      });

      tl.to(
        shell,
        {
          height: targetHeight,
          duration: 0.48,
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
          0.05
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

    hideCursorBubble();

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
      grid.querySelectorAll<HTMLElement>("[data-project-card]")
    );
    const keep = allCards.slice(0, INITIAL_COUNT);
    const leaving = allCards.slice(INITIAL_COUNT);

    setVisibleCount(INITIAL_COUNT);

    if (leaving.length === 0 || keep.length === 0) {
      gsap.set(shell, { clearProps: "height,overflow" });
      setRenderedCount(INITIAL_COUNT);
      return;
    }

    // Measure the resting height of the first 6 cards while all cards stay in grid flow,
    // so CSS Grid never stretches row tracks during collapse.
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

    const collapseDuration = 0.5;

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
          amount: Math.min(0.2, leaving.length * 0.03),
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
        grid.querySelectorAll<HTMLElement>("[data-project-card]")
      );
      const enteringCards = allCards.slice(pending.fromCount);
      const targetHeight = measureNaturalShellHeight(shell, grid);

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
          duration: 0.5,
          ease: "power3.inOut",
        },
        0
      );

      if (enteringCards.length > 0) {
        tl.to(
          enteringCards,
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.42,
            stagger: { amount: Math.min(0.22, enteringCards.length * 0.045) },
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

  // The label follows the pointer across the whole grid, so the custom cursor
  // never flickers when it crosses from one card into the next.
  const handleGridEnter = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || reduceRef.current) return;
    const bubble = bubbleRef.current;
    const grid = gridRef.current;
    if (!bubble || !grid) return;

    const rect = grid.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    // Rebuild the follow tweens from the entry point, otherwise the first move
    // would slide the label in from wherever it was last seen.
    gsap.killTweensOf(bubble, "x,y");
    gsap.set(bubble, { x, y, xPercent: -50, yPercent: -50 });
    followRef.current = {
      x: gsap.quickTo(bubble, "x", { duration: 0.32, ease: "power3" }),
      y: gsap.quickTo(bubble, "y", { duration: 0.32, ease: "power3" }),
    };

    gsap.fromTo(
      bubble,
      { autoAlpha: 0, scale: 0.6 },
      { autoAlpha: 1, scale: 1, duration: 0.3, ease: "back.out(1.6)" }
    );
  };

  const handleGridMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || reduceRef.current) return;
    const grid = gridRef.current;
    const follow = followRef.current;
    if (!grid || !follow) return;

    const rect = grid.getBoundingClientRect();
    follow.x(event.clientX - rect.left);
    follow.y(event.clientY - rect.top);
  };

  const handleGridLeave = () => {
    if (reduceRef.current || !bubbleRef.current) return;
    gsap.to(bubbleRef.current, {
      autoAlpha: 0,
      scale: 0.6,
      duration: 0.2,
      ease: "power2.in",
    });
  };

  return (
    <section id="PROJECT" ref={sectionRef} className={SECTION}>
      <h1 ref={headingRef} className={SECTION_HEADING}>
        Work <span className={HEADING_ACCENT}>Project</span>
      </h1>

      <div
        ref={gridShellRef}
        className="relative -mx-2 -mb-3 -mt-2 px-2 pb-3 pt-2 [overflow-anchor:none]"
      >
        <div
          ref={gridRef}
          className={`${GRID_PROJECTS} relative cursor-none motion-reduce:cursor-auto`}
          onPointerEnter={handleGridEnter}
          onPointerMove={handleGridMove}
          onPointerLeave={handleGridLeave}
        >
          {projectList.slice(0, renderedCount).map((project, index) => (
            <Link
              key={project.id}
              data-project-card
              href={project.projectLink}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${project.projectTitle} (opens in a new tab)`}
              onPointerEnter={() => setBubbleTone(index % 2 === 0 ? "cyan" : "amber")}
              className={`${CARD_BASE} ${CARD_HOVER} group flex h-full cursor-none flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-custom-blue motion-reduce:cursor-pointer dark:focus-visible:ring-offset-slate-800`}
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden border-b-2 border-cyan-700/25 bg-slate-900/5 dark:border-teal-400/25 dark:bg-slate-900/30">
                <Image
                  src={project.projectImg}
                  alt={project.altImg}
                  fill
                  sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, (max-width: 2560px) 31vw, 24vw"
                  className={
                    project.imageFit === "cover"
                      ? "object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
                      : "object-contain p-4 sm:p-5"
                  }
                />
              </div>

              <div className="flex flex-1 flex-col p-5 sm:p-6 2xl:p-7">
                <div className="flex min-h-[3.25rem] items-start justify-between gap-3 sm:min-h-[3.5rem]">
                  <h2 className="text-lg font-bold leading-snug text-slate-900 dark:text-white sm:text-xl 2xl:text-2xl">
                    {project.projectTitle}
                  </h2>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="mt-1 h-5 w-5 shrink-0 text-cyan-700 dark:text-teal-400"
                  />
                </div>

                <p className="mb-5 mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300 sm:text-base">
                  {project.projectSubtitle}
                </p>

                <span
                  aria-hidden="true"
                  className="mt-auto block h-[3px] w-full origin-left scale-x-[0.2] bg-cyan-700 transition-transform duration-500 ease-out group-hover:scale-x-100 motion-reduce:transition-none dark:bg-teal-400"
                />
              </div>
            </Link>
          ))}

          <div
            ref={bubbleRef}
            aria-hidden="true"
            className={`pointer-events-none absolute left-0 top-0 z-20 flex items-center gap-2 px-4 py-2 text-sm font-semibold opacity-0 transition-[background-color,color,box-shadow] duration-300 ease-out motion-reduce:transition-none ${BUBBLE_TONE[bubbleTone]}`}
          >
            View project
            <ArrowUpRight className="h-4 w-4" />
          </div>
        </div>
      </div>

      {(canShowMore || canShowLess) && (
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
              Show More ({projectList.length - visibleCount} more)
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
        </div>
      )}
    </section>
  );
}
