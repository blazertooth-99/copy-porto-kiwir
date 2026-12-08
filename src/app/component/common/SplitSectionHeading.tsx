"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { HEADING_ACCENT, SECTION_HEADING } from "@/app/public/section-theme";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface SplitSectionHeadingProps {
  id?: string;
  lead: string;
  accent: string;
  className?: string;
}

function renderSplitWords(text: string, wordClassName?: string) {
  const words = text.trim().split(/\s+/);

  return words.map((word, wordIdx) => (
    <span
      key={`${word}-${wordIdx}`}
      className={`inline-flex overflow-hidden pb-[0.18em] pt-[0.06em] -mb-[0.18em] align-bottom ${
        wordClassName ?? ""
      }`}
    >
      {Array.from(word).map((char, charIdx) => (
        <span
          key={charIdx}
          data-split-char
          className="inline-block"
        >
          {char}
        </span>
      ))}
    </span>
  ));
}

export default function SplitSectionHeading({
  id,
  lead,
  accent,
  className = "",
}: SplitSectionHeadingProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const fullText = `${lead} ${accent}`;

  useGSAP(
    () => {
      const heading = headingRef.current;
      if (!heading) return;

      const mm = gsap.matchMedia();

      mm.add(
        {
          reduceMotion: "(prefers-reduced-motion: reduce)",
          canAnimate: "(prefers-reduced-motion: no-preference)",
        },
        (context) => {
          const reduceMotion = Boolean(context.conditions?.reduceMotion);
          const chars = gsap.utils.toArray<HTMLElement>(
            "[data-split-char]",
            heading
          );
          if (chars.length === 0) return;

          if (reduceMotion) {
            gsap.set(chars, { yPercent: 0, autoAlpha: 1 });
            return;
          }

          gsap.fromTo(
            chars,
            {
              yPercent: 115,
              autoAlpha: 0,
            },
            {
              yPercent: 0,
              autoAlpha: 1,
              duration: 0.65,
              stagger: 0.028,
              ease: "power3.out",
              force3D: true,
              clearProps: "transform,opacity,visibility",
              scrollTrigger: {
                trigger: heading,
                start: "top 86%",
                once: true,
              },
            }
          );
        }
      );

      return () => mm.revert();
    },
    { scope: headingRef }
  );

  return (
    <h2
      id={id}
      ref={headingRef}
      aria-label={fullText}
      className={`${SECTION_HEADING} ${className}`.trim()}
    >
      <span className="sr-only">{fullText}</span>
      <span
        aria-hidden="true"
        className="inline-flex flex-wrap items-baseline justify-center gap-x-[0.28em] gap-y-1"
      >
        {renderSplitWords(lead)}
        {renderSplitWords(accent, HEADING_ACCENT)}
      </span>
    </h2>
  );
}
