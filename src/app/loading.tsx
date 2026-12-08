"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { useLenis } from "./utils/lenis";

gsap.registerPlugin(useGSAP);

export const PRELOADER_EXIT_EVENT = "porto:preloader-exit";
export const PRELOADER_DOM_ID = "porto-initial-loader";

const LOADING_CHARS = Array.from("Loading");

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

interface LoadingSurfaceProps {
  id?: string;
  isInitialGate?: boolean;
  onFinished?: () => void;
}

function LoadingSurface({
  id,
  isInitialGate = false,
  onFinished,
}: LoadingSurfaceProps) {
  const [srStatus, setSrStatus] = useState("Loading website");
  const lenis = useLenis();
  const lenisRef = useRef(lenis);
  lenisRef.current = lenis;

  const rootRef = useRef<HTMLDivElement>(null);
  const topCurtainRef = useRef<HTMLDivElement>(null);
  const bottomCurtainRef = useRef<HTMLDivElement>(null);
  const pageSeamRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const convergeRowRef = useRef<HTMLDivElement>(null);
  const leftWordRef = useRef<HTMLSpanElement>(null);
  const rightWordRef = useRef<HTMLSpanElement>(null);
  const percentNumRef = useRef<HTMLSpanElement>(null);
  const barWrapRef = useRef<HTMLDivElement>(null);
  const barFillRef = useRef<HTMLDivElement>(null);
  const sliceStageRef = useRef<HTMLDivElement>(null);
  const sliceLineRef = useRef<HTMLDivElement>(null);

  // Pause Lenis scroll ticker while preloader covers the viewport so only one rAF loop runs.
  useEffect(() => {
    if (!isInitialGate) return;
    const html = document.documentElement;
    html.style.overflow = "hidden";
    lenis?.stop();

    return () => {
      html.style.overflow = "";
      lenis?.start();
    };
  }, [isInitialGate, lenis]);

  useGSAP(
    () => {
      const root = rootRef.current;
      const topCurtain = topCurtainRef.current;
      const bottomCurtain = bottomCurtainRef.current;
      const pageSeam = pageSeamRef.current;
      const stage = stageRef.current;
      const convergeRow = convergeRowRef.current;
      const leftWord = leftWordRef.current;
      const rightWord = rightWordRef.current;
      const percentNum = percentNumRef.current;
      const barWrap = barWrapRef.current;
      const barFill = barFillRef.current;
      const sliceStage = sliceStageRef.current;
      const sliceLine = sliceLineRef.current;

      if (
        !root ||
        !topCurtain ||
        !bottomCurtain ||
        !pageSeam ||
        !stage ||
        !convergeRow ||
        !leftWord ||
        !rightWord ||
        !percentNum ||
        !barWrap ||
        !barFill ||
        !sliceStage ||
        !sliceLine
      ) {
        return;
      }

      let exitSignaled = false;
      const signalHeroStart = () => {
        if (exitSignaled || !isInitialGate) return;
        exitSignaled = true;
        root.style.pointerEvents = "none";
        document.documentElement.style.overflow = "";
        lenisRef.current?.start();
        window.dispatchEvent(new CustomEvent(PRELOADER_EXIT_EVENT));
      };

      if (prefersReducedMotion()) {
        gsap.set(convergeRow, { autoAlpha: 0 });
        gsap.set(sliceStage, { autoAlpha: 1 });
        gsap.set("[data-loading-slice]", { autoAlpha: 0 });
        gsap.set("[data-welcome-slice]", { autoAlpha: 1, x: 0, y: 0 });
        setSrStatus("Welcome");

        if (!isInitialGate) return;

        const reducedTl = gsap.timeline({
          onComplete: () => onFinished?.(),
        });
        reducedTl
          .call(signalHeroStart, [], 0.25)
          .to(root, { autoAlpha: 0, duration: 0.3, ease: "sine.out" }, 0.25);
        return;
      }

      // Batch all layout reads upfront before writing styles to avoid synchronous layout thrashing.
      const computedStage = window.getComputedStyle(stage);
      const padLeft = parseFloat(computedStage.paddingLeft) || 0;
      const padRight = parseFloat(computedStage.paddingRight) || 0;
      const stageClientWidth = stage.clientWidth;
      const viewportHeight = window.innerHeight;
      const leftRect = leftWord.getBoundingClientRect();
      const rightRect = rightWord.getBoundingClientRect();
      const pairRect = convergeRow.getBoundingClientRect();

      const innerWidth = Math.max(0, stageClientWidth - padLeft - padRight);
      const leftWidth = leftRect.width;
      const fullRightWidth = rightRect.width;
      const pairWidth = pairRect.width;
      const centerGap = Math.max(8, pairWidth - leftWidth - fullRightWidth);
      const travel = Math.max(0, (innerWidth - pairWidth) / 2);

      const barSideMargin = innerWidth < 420 ? 10 : 18;
      const initialBarWidth = Math.max(
        24,
        2 * travel + centerGap - barSideMargin * 2
      );
      const barCenterOffsetX = (leftWidth - fullRightWidth) / 2;
      const halfViewport = Math.ceil(viewportHeight / 2) + 4;

      // Batch all initial GSAP writes together after reads complete.
      gsap.set(leftWord, { x: -travel, force3D: true });
      gsap.set(rightWord, { x: travel, force3D: true });
      gsap.set(barWrap, {
        width: initialBarWidth,
        xPercent: -50,
        yPercent: -50,
        x: barCenterOffsetX,
        scaleX: 1,
        scaleY: 1,
        autoAlpha: 0,
        force3D: true,
      });
      gsap.set(barFill, { scaleX: 0, force3D: true });
      gsap.set(sliceLine, {
        xPercent: -50,
        yPercent: -50,
        scaleX: 0,
        autoAlpha: 0,
        force3D: true,
      });
      gsap.set(pageSeam, {
        yPercent: -50,
        scaleX: 0,
        autoAlpha: 0,
        force3D: true,
      });

      const leftChars = gsap.utils.toArray<HTMLElement>(
        "[data-split-left]",
        leftWord
      );
      const rightChars = gsap.utils.toArray<HTMLElement>(
        "[data-split-right]",
        rightWord
      );
      const curtainEdges = gsap.utils.toArray<HTMLElement>(
        "[data-curtain-edge]",
        root
      );
      const loadingTop = sliceStage.querySelector<HTMLElement>(
        '[data-loading-slice="top"]'
      );
      const loadingBottom = sliceStage.querySelector<HTMLElement>(
        '[data-loading-slice="bottom"]'
      );
      const welcomeTop = sliceStage.querySelector<HTMLElement>(
        '[data-welcome-slice="top"]'
      );
      const welcomeBottom = sliceStage.querySelector<HTMLElement>(
        '[data-welcome-slice="bottom"]'
      );

      const counter = { value: 0 };
      let lastDisplayed = 0;

      const tl = gsap.timeline({
        onComplete: () => {
          if (isInitialGate) {
            onFinished?.();
          }
        },
      });

      // Phase 1: Split-text entrance for "Loading" and "0%", plus fade-in for the progress bar.
      tl.fromTo(
        leftChars,
        { yPercent: 115, autoAlpha: 0 },
        {
          yPercent: 0,
          autoAlpha: 1,
          duration: 0.4,
          stagger: 0.032,
          ease: "power3.out",
          force3D: true,
        },
        0
      )
        .fromTo(
          rightChars,
          { yPercent: 115, autoAlpha: 0 },
          {
            yPercent: 0,
            autoAlpha: 1,
            duration: 0.36,
            stagger: 0.055,
            ease: "power3.out",
            force3D: true,
          },
          0.08
        )
        .to(
          barWrap,
          {
            autoAlpha: 1,
            duration: 0.36,
            ease: "power2.out",
          },
          0.12
        );

      // Phase 2: Count 0->100 while shrinking bar and converging words via pure GPU transforms.
      tl.addLabel("startCount", ">0.06")
        .to(
          counter,
          {
            value: 100,
            duration: 1.4,
            ease: "power2.inOut",
            onUpdate: () => {
              const rounded = Math.round(counter.value);
              if (rounded !== lastDisplayed) {
                lastDisplayed = rounded;
                percentNum.textContent = String(rounded);
              }
            },
          },
          "startCount"
        )
        .to(
          leftWord,
          {
            x: 0,
            duration: 1.4,
            ease: "power2.inOut",
            force3D: true,
          },
          "startCount"
        )
        .to(
          rightWord,
          {
            x: 0,
            duration: 1.4,
            ease: "power2.inOut",
            force3D: true,
          },
          "startCount"
        )
        .to(
          barWrap,
          {
            scaleX: 0.02,
            duration: 1.4,
            ease: "power2.inOut",
            force3D: true,
          },
          "startCount"
        )
        .to(
          barFill,
          {
            scaleX: 1,
            duration: 1.4,
            ease: "power2.inOut",
            force3D: true,
          },
          "startCount"
        )
        .to(
          barWrap,
          {
            autoAlpha: 0,
            scaleY: 0.3,
            duration: 0.2,
            ease: "power2.in",
          },
          "startCount+=1.2"
        );

      // Phase 3: Hardware-clipped overflow slicing from "Loading 100%" to "Welcome :)".
      tl.addLabel("sliceSwap", ">0.1")
        .set(convergeRow, { autoAlpha: 0 }, "sliceSwap")
        .set(sliceStage, { autoAlpha: 1 }, "sliceSwap")
        .fromTo(
          sliceLine,
          { scaleX: 0, autoAlpha: 0 },
          {
            scaleX: 1,
            autoAlpha: 1,
            duration: 0.16,
            ease: "power3.out",
          },
          "sliceSwap"
        );

      if (loadingTop && loadingBottom) {
        tl.to(
          loadingTop,
          {
            x: 48,
            autoAlpha: 0,
            duration: 0.28,
            ease: "power3.in",
            force3D: true,
          },
          "sliceSwap+=0.05"
        ).to(
          loadingBottom,
          {
            x: -48,
            autoAlpha: 0,
            duration: 0.28,
            ease: "power3.in",
            force3D: true,
          },
          "sliceSwap+=0.05"
        );
      }

      if (welcomeTop && welcomeBottom) {
        tl.call(() => setSrStatus("Welcome"), [], "sliceSwap+=0.25")
          .fromTo(
            welcomeTop,
            { x: -42, autoAlpha: 0 },
            {
              x: 0,
              autoAlpha: 1,
              duration: 0.36,
              ease: "power3.out",
              force3D: true,
            },
            "sliceSwap+=0.25"
          )
          .fromTo(
            welcomeBottom,
            { x: 42, autoAlpha: 0 },
            {
              x: 0,
              autoAlpha: 1,
              duration: 0.36,
              ease: "power3.out",
              force3D: true,
            },
            "sliceSwap+=0.25"
          )
          .to(
            sliceLine,
            {
              scaleX: 0,
              autoAlpha: 0,
              duration: 0.22,
              ease: "power2.in",
            },
            "sliceSwap+=0.42"
          );
      }

      // Phase 4: Promote only the two curtains right before parting softly up and down.
      if (isInitialGate) {
        tl.addLabel("pageSliceSeam", ">0.48")
          .set(
            [topCurtain, bottomCurtain],
            { willChange: "transform" },
            "pageSliceSeam"
          )
          .to(
            pageSeam,
            {
              scaleX: 1,
              autoAlpha: 1,
              duration: 0.32,
              ease: "sine.inOut",
            },
            "pageSliceSeam"
          )
          .addLabel("curtainOpen", ">-0.05")
          .set(curtainEdges, { autoAlpha: 1 }, "curtainOpen")
          .to(
            pageSeam,
            {
              autoAlpha: 0,
              duration: 0.25,
              ease: "sine.out",
            },
            "curtainOpen"
          )
          .call(signalHeroStart, [], "curtainOpen+=0.12")
          .to(
            topCurtain,
            {
              y: () => -(Math.ceil(window.innerHeight / 2) + 4),
              duration: 1.08,
              ease: "power3.inOut",
              force3D: true,
            },
            "curtainOpen"
          )
          .to(
            bottomCurtain,
            {
              y: () => Math.ceil(window.innerHeight / 2) + 4,
              duration: 1.08,
              ease: "power3.inOut",
              force3D: true,
            },
            "curtainOpen"
          );

        if (welcomeTop && welcomeBottom) {
          tl.to(
            welcomeTop,
            {
              y: () => -(Math.ceil(window.innerHeight / 2) + 4),
              autoAlpha: 0.25,
              duration: 1.08,
              ease: "power3.inOut",
              force3D: true,
            },
            "curtainOpen"
          ).to(
            welcomeBottom,
            {
              y: () => Math.ceil(window.innerHeight / 2) + 4,
              autoAlpha: 0.25,
              duration: 1.08,
              ease: "power3.inOut",
              force3D: true,
            },
            "curtainOpen"
          );
        }
      }
    },
    { scope: rootRef }
  );

  return (
    <div
      id={id}
      ref={rootRef}
      data-lenis-prevent
      aria-label="Loading screen"
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden text-white"
    >
      <div
        ref={topCurtainRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[calc(50%+1px)] bg-custom-blue dark:bg-slate-800"
      >
        <span
          data-curtain-edge
          className="absolute inset-x-0 bottom-0 h-[1.5px] bg-sky-300/45 opacity-0 dark:bg-teal-400/45"
        />
      </div>

      <div
        ref={bottomCurtainRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[calc(50%+1px)] bg-custom-blue dark:bg-slate-800"
      >
        <span
          data-curtain-edge
          className="absolute inset-x-0 top-0 h-[1.5px] bg-sky-300/45 opacity-0 dark:bg-teal-400/45"
        />
      </div>

      <div
        ref={pageSeamRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 z-20 h-[2px] origin-center scale-x-0 bg-sky-300 opacity-0 dark:bg-teal-400"
      />

      <span className="sr-only" role="status" aria-live="polite">
        {srStatus}
      </span>

      <div
        ref={stageRef}
        className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-center px-5 sm:px-12 md:px-20 lg:px-28"
      >
        <div
          ref={convergeRowRef}
          className="relative flex items-center justify-center gap-3 sm:gap-4"
        >
          <span
            ref={leftWordRef}
            aria-hidden="true"
            className="inline-flex overflow-hidden py-1 text-lg font-bold tracking-tight text-white sm:text-2xl md:text-3xl lg:text-4xl"
          >
            {LOADING_CHARS.map((char, index) => (
              <span
                key={index}
                data-split-left
                className="inline-block opacity-0"
              >
                {char}
              </span>
            ))}
          </span>

          <span
            ref={rightWordRef}
            aria-hidden="true"
            className="inline-flex w-[4.1ch] items-center justify-end overflow-hidden py-1 font-pixel text-lg font-bold leading-none tabular-nums text-sky-300 dark:text-teal-400 sm:text-2xl md:text-3xl lg:text-4xl"
          >
            <span
              ref={percentNumRef}
              data-split-right
              className="inline-block opacity-0"
            >
              0
            </span>
            <span data-split-right className="inline-block opacity-0">
              %
            </span>
          </span>
        </div>

        <div
          ref={barWrapRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-2.5 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full border border-white/35 bg-slate-950/35 opacity-0 shadow-[2px_2px_0_0_#0891b2] dark:border-teal-400/40 dark:bg-slate-950/55 dark:shadow-[2px_2px_0_0_#2dd4bf] sm:h-3"
        >
          <div
            ref={barFillRef}
            className="h-full w-full origin-left scale-x-0 bg-sky-300 dark:bg-teal-400"
          />
        </div>

        <div
          ref={sliceStageRef}
          aria-hidden="true"
          className="pointer-events-none invisible absolute inset-0 flex items-center justify-center opacity-0"
        >
          {/* Hardware-clipped 50% boxes avoid expensive software clip-path mask repaints */}
          <div className="relative flex h-12 items-center justify-center sm:h-14 md:h-16">
            <div
              data-loading-slice="top"
              className="pointer-events-none absolute inset-x-0 top-0 h-1/2 overflow-hidden"
            >
              <div className="flex h-12 items-center justify-center gap-3 whitespace-nowrap sm:h-14 sm:gap-4 md:h-16">
                <span className="text-lg font-bold tracking-tight text-white sm:text-2xl md:text-3xl lg:text-4xl">
                  Loading
                </span>
                <span className="inline-flex w-[4.1ch] items-center justify-end font-pixel text-lg font-bold leading-none tabular-nums text-sky-300 dark:text-teal-400 sm:text-2xl md:text-3xl lg:text-4xl">
                  100%
                </span>
              </div>
            </div>

            <div
              data-loading-slice="bottom"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 overflow-hidden"
            >
              <div className="flex h-12 -translate-y-1/2 items-center justify-center gap-3 whitespace-nowrap sm:h-14 sm:gap-4 md:h-16">
                <span className="text-lg font-bold tracking-tight text-white sm:text-2xl md:text-3xl lg:text-4xl">
                  Loading
                </span>
                <span className="inline-flex w-[4.1ch] items-center justify-end font-pixel text-lg font-bold leading-none tabular-nums text-sky-300 dark:text-teal-400 sm:text-2xl md:text-3xl lg:text-4xl">
                  100%
                </span>
              </div>
            </div>

            <div
              data-welcome-slice="top"
              className="pointer-events-none absolute inset-x-0 top-0 h-1/2 overflow-hidden opacity-0"
            >
              <div className="flex h-12 items-center justify-center gap-2.5 whitespace-nowrap sm:h-14 sm:gap-3.5 md:h-16">
                <span className="text-2xl font-bold tracking-tight text-white sm:text-3xl md:text-4xl lg:text-5xl">
                  Welcome
                </span>
                <span className="font-pixel text-2xl font-bold leading-none text-sky-300 dark:text-teal-400 sm:text-3xl md:text-4xl lg:text-5xl">
                  :)
                </span>
              </div>
            </div>

            <div
              data-welcome-slice="bottom"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 overflow-hidden opacity-0"
            >
              <div className="flex h-12 -translate-y-1/2 items-center justify-center gap-2.5 whitespace-nowrap sm:h-14 sm:gap-3.5 md:h-16">
                <span className="text-2xl font-bold tracking-tight text-white sm:text-3xl md:text-4xl lg:text-5xl">
                  Welcome
                </span>
                <span className="font-pixel text-2xl font-bold leading-none text-sky-300 dark:text-teal-400 sm:text-3xl md:text-4xl lg:text-5xl">
                  :)
                </span>
              </div>
            </div>

            <span className="invisible flex items-center gap-3 px-16 text-2xl font-bold sm:text-4xl lg:text-5xl">
              Welcome :) 100%
            </span>
          </div>

          <div
            ref={sliceLineRef}
            className="pointer-events-none absolute left-1/2 top-1/2 h-[2px] w-56 -translate-x-1/2 -translate-y-1/2 scale-x-0 bg-sky-300 opacity-0 dark:bg-teal-400 sm:w-80 md:w-96"
          />
        </div>
      </div>
    </div>
  );
}

export function InitialLoadingGate() {
  const [isRemoved, setIsRemoved] = useState(false);

  if (isRemoved) return null;

  return (
    <LoadingSurface
      id={PRELOADER_DOM_ID}
      isInitialGate
      onFinished={() => setIsRemoved(true)}
    />
  );
}

export default function Loading() {
  const [skipForInitialGate, setSkipForInitialGate] = useState(false);

  useEffect(() => {
    if (document.getElementById(PRELOADER_DOM_ID)) {
      setSkipForInitialGate(true);
    }
  }, []);

  if (skipForInitialGate) return null;

  return <LoadingSurface />;
}
