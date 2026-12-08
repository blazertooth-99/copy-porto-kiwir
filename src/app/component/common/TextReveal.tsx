"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const COLLAB_WORD = "Collaboration?";
const COLLAB_CHARS = Array.from(COLLAB_WORD);
// Light theme (#484b6a): #38bdf8 holds >= 3.94:1 contrast. Dark theme (#1e293b): #2dd4bf holds >= 7.85:1.
const REVEAL_BLUE = "#38bdf8";
const REVEAL_TEAL = "#2dd4bf";

const TextReveal = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [isDark, setIsDark] = useState(false);

  // dark-mode-switcher toggles class="dark" directly on <html> without a React context provider.
  useEffect(() => {
    const root = document.documentElement;
    const syncTheme = () => {
      setIsDark(root.classList.contains("dark"));
    };

    syncTheme();

    const observer = new MutationObserver(syncTheme);
    observer.observe(root, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const revealColor = isDark ? REVEAL_TEAL : REVEAL_BLUE;
      const mm = gsap.matchMedia();

      mm.add(
        {
          reduceMotion: "(prefers-reduced-motion: reduce)",
          canAnimate: "(prefers-reduced-motion: no-preference)",
        },
        (context) => {
          const reduceMotion = Boolean(context.conditions?.reduceMotion);
          const lead = section.querySelector<HTMLElement>("[data-lead]");
          const chars = gsap.utils.toArray<HTMLElement>("[data-char]", section);

          if (reduceMotion) {
            if (lead) gsap.set(lead, { autoAlpha: 1, y: 0 });
            gsap.set(chars, { color: revealColor, y: 0 });
            return;
          }

          // clamp() keeps start and end inside reachable scroll bounds near the footer.
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: "clamp(top 82%)",
              end: "clamp(top 32%)",
              scrub: 0.35,
              invalidateOnRefresh: true,
            },
          });

          if (lead) {
            tl.fromTo(
              lead,
              { autoAlpha: 0.35, y: 14 },
              { autoAlpha: 1, y: 0, duration: 0.35, ease: "power2.out" },
              0
            );
          }

          tl.fromTo(
            chars,
            { color: "#ffffff", y: 6 },
            {
              color: revealColor,
              y: 0,
              duration: 0.45,
              stagger: 0.06,
              ease: "none",
            },
            0.08
          );

          ScrollTrigger.refresh();
        }
      );

      return () => mm.revert();
    },
    { dependencies: [isDark], scope: sectionRef, revertOnUpdate: true }
  );

  // Upstream sections (GitHub repos, async plugins, fonts) change document height after mount.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observedRoot = section.parentElement ?? document.body;
    let rafId: number | null = null;
    let lastHeight = observedRoot.getBoundingClientRect().height;

    const scheduleRefresh = () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        rafId = null;
        ScrollTrigger.refresh();
      });
    };

    const observer = new ResizeObserver((entries) => {
      const nextHeight =
        entries[0]?.contentRect.height ??
        observedRoot.getBoundingClientRect().height;
      if (Math.abs(nextHeight - lastHeight) > 1) {
        lastHeight = nextHeight;
        scheduleRefresh();
      }
    });

    observer.observe(observedRoot);
    document.fonts?.ready.then(scheduleRefresh);

    return () => {
      observer.disconnect();
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Collaboration callout"
      className="flex min-h-[260px] w-full items-center justify-center overflow-x-clip bg-custom-blue px-4 py-20 dark:bg-slate-800 sm:min-h-[320px] sm:px-6 md:min-h-[400px] md:py-28 lg:min-h-[460px] lg:px-8"
    >
      <h2 className="flex flex-col items-center justify-center gap-2 text-center text-3xl font-semibold leading-tight sm:text-4xl md:flex-row md:gap-4 md:text-5xl lg:text-6xl">
        <span data-lead className="text-gray-100">
          Interested in
        </span>
        <span
          aria-label={COLLAB_WORD}
          className="inline-flex flex-nowrap font-bold text-white"
        >
          {COLLAB_CHARS.map((char, index) => (
            <span
              key={index}
              data-char
              aria-hidden="true"
              className="inline-block"
            >
              {char}
            </span>
          ))}
        </span>
      </h2>
    </section>
  );
};

export default TextReveal;
