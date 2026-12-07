"use client";

import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { projectList } from "../constant";
import {
  CARD_BASE,
  CARD_HOVER,
  GRID_PROJECTS,
  HEADING_ACCENT,
  SECTION,
  SECTION_HEADING,
} from "./section-theme";

type QuickTo = ReturnType<typeof gsap.quickTo>;

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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
  const sectionRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const followRef = useRef<{ x: QuickTo; y: QuickTo } | null>(null);
  const reduceRef = useRef(false);
  const [bubbleTone, setBubbleTone] = useState<BubbleTone>("cyan");

  useEffect(() => {
    reduceRef.current = prefersReducedMotion();
    if (reduceRef.current) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      // Reveal only fades: the cards own a CSS transform transition for hover,
      // and a GSAP y-tween would fight it frame by frame.
      const cards = gsap.utils.toArray<HTMLElement>("[data-project-card]");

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

      gsap.from(cards, {
        autoAlpha: 0,
        duration: 0.5,
        stagger: 0.09,
        ease: "power1.out",
        clearProps: "opacity,visibility",
        scrollTrigger: {
          trigger: gridRef.current,
          start: "top 85%",
          once: true,
        },
      });

      ScrollTrigger.refresh();
    }, sectionRef);

    return () => {
      ctx.revert();
      followRef.current = null;
    };
  }, []);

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
    <div id="PROJECT" ref={sectionRef} className={SECTION}>
      <h1 ref={headingRef} className={SECTION_HEADING}>
        Work <span className={HEADING_ACCENT}>Project</span>
      </h1>

      <div
        ref={gridRef}
        className={`${GRID_PROJECTS} relative cursor-none motion-reduce:cursor-auto`}
        onPointerEnter={handleGridEnter}
        onPointerMove={handleGridMove}
        onPointerLeave={handleGridLeave}
      >
        {projectList.map((project, index) => (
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
                className="object-contain p-4 sm:p-5"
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
  );
}
