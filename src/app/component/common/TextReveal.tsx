"use client";

import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SplitType from "split-type";

gsap.registerPlugin(ScrollTrigger);

const TextReveal = () => {
  const content = useRef<HTMLHeadingElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const divTriggerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const contentEl = content.current;
    const textEl = textRef.current;
    const scopeEl = divTriggerRef.current;
    if (!contentEl || !textEl || !scopeEl) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let splitLines: SplitType | null = null;
    let splitChars: SplitType | null = null;

    const ctx = gsap.context(() => {
      splitLines = new SplitType(contentEl, {
        types: "lines",
        tagName: "span",
      });

      gsap.from(contentEl.querySelectorAll("span"), {
        opacity: 0.3,
        duration: 0.2,
        ease: "power1.inOut",
        stagger: 0.5,
        scrollTrigger: {
          trigger: contentEl,
          start: "top 80%",
          end: "bottom center",
          scrub: 0.5,
        },
      });

      splitChars = new SplitType(textEl, {
        types: "chars",
        tagName: "span",
      });

      gsap
        .timeline({
          duration: 1,
          scrollTrigger: {
            trigger: textEl,
            start: "top 60%",
            end: "center center",
            scrub: 0.2,
          },
        })
        .set(
          splitChars.chars,
          {
            color: "#0891B2",
            stagger: 2,
          },
          0.1
        );
    }, scopeEl);

    return () => {
      ctx.revert();
      splitLines?.revert();
      splitChars?.revert();
    };
  }, []);

  return (
    <div className="h-[300px] md:h-[400px] lg:h-[500px] w-full">
      <div className="flex h-full bg-custom-blue dark:bg-slate-800 w-full items-center justify-center p-6 sm:p-16 md:p-24">
        <div
          ref={divTriggerRef}
          className="flex flex-col items-center md:flex-row"
        >
          <h1
            ref={content}
            className="content text-3xl sm:text-4xl md:text-5xl font-semibold text-gray-100 text-center md:mr-4 whitespace-nowrap"
          >
            Interested in
          </h1>
          <span
            ref={textRef}
            className="text-3xl sm:text-4xl md:text-5xl text-white font-bold whitespace-nowrap"
          >
            Collaboration?
          </span>
        </div>
      </div>
    </div>
  );
};

export default TextReveal;
