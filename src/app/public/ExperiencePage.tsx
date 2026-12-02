"use client";

import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { EXPERIENCE } from "../constant";

export default function ExperiencePage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const orbRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;
    let ctx: ReturnType<typeof gsap.context> | undefined;

    const setup = async () => {
      try {
        const [{ ScrollTrigger }, { MotionPathPlugin }] = await Promise.all([
          import("gsap/ScrollTrigger"),
          import("gsap/MotionPathPlugin"),
        ]);

        if (cancelled) return;
        gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

        ctx = gsap.context(() => {
          const reduceMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
          ).matches;

          const rail = railRef.current;
          const progress = progressRef.current;
          const path = pathRef.current;
          const orb = orbRef.current;
          const items = gsap.utils.toArray<HTMLElement>(".exp-item", container);

          if (reduceMotion) {
            if (progress) gsap.set(progress, { scaleY: 1 });
            if (orb) gsap.set(orb, { autoAlpha: 0 });
            gsap.set(items, { autoAlpha: 1, y: 0 });
            return;
          }

          if (headingRef.current) {
            gsap.from(headingRef.current, {
              y: 28,
              autoAlpha: 0,
              duration: 0.8,
              ease: "power2.out",
              scrollTrigger: {
                trigger: headingRef.current,
                start: "top 85%",
                once: true,
              },
            });
          }

          // One rail timeline: the accent line fills and the orb follows the
          // same path, so scroll position always matches visual progress.
          if (rail && progress && path && orb) {
            const railTl = gsap.timeline({
              scrollTrigger: {
                trigger: rail,
                start: "top 80%",
                end: "bottom 70%",
                scrub: 0.6,
              },
            });

            railTl
              .to(progress, { scaleY: 1, ease: "none", duration: 1 }, 0)
              .to(
                orb,
                {
                  motionPath: {
                    path,
                    align: path,
                    alignOrigin: [0.5, 0.5],
                  },
                  ease: "none",
                  duration: 1,
                },
                0
              );
          }

          // Each entry reveals in reading order: year, title, company, then
          // description. The scrub keeps the reveal tied to the card's position.
          items.forEach((item) => {
            const year = item.querySelector(".exp-year");
            const title = item.querySelector(".exp-title");
            const company = item.querySelector(".exp-company");
            const descs = item.querySelectorAll(".exp-desc");
            const tags = item.querySelectorAll(".exp-tag");
            const dot = item.querySelector(".exp-dot");
            const connector = item.querySelector(".exp-connector");

            const tl = gsap.timeline({
              scrollTrigger: {
                trigger: item,
                start: "top 88%",
                end: "top 45%",
                scrub: 0.5,
              },
            });

            tl.fromTo(
              item,
              { autoAlpha: 0, y: 56 },
              { autoAlpha: 1, y: 0, duration: 1, ease: "power2.out" },
              0
            )
              .fromTo(
                dot,
                { scale: 0 },
                { scale: 1, duration: 0.35, ease: "back.out(2)" },
                0.1
              )
              .fromTo(
                connector,
                { scaleX: 0 },
                { scaleX: 1, duration: 0.4, ease: "power2.out" },
                0.1
              )
              .fromTo(
                year,
                { y: 28, autoAlpha: 0 },
                { y: 0, autoAlpha: 1, duration: 0.5, ease: "power3.out" },
                0.12
              )
              .fromTo(
                title,
                { y: 22, autoAlpha: 0 },
                { y: 0, autoAlpha: 1, duration: 0.45, ease: "power3.out" },
                0.22
              )
              .fromTo(
                company,
                { y: 18, autoAlpha: 0 },
                { y: 0, autoAlpha: 1, duration: 0.45, ease: "power3.out" },
                0.3
              )
              .fromTo(
                descs,
                { y: 14, autoAlpha: 0 },
                {
                  y: 0,
                  autoAlpha: 1,
                  duration: 0.4,
                  stagger: 0.06,
                  ease: "power2.out",
                },
                0.38
              )
              .fromTo(
                tags,
                { y: 10, autoAlpha: 0 },
                {
                  y: 0,
                  autoAlpha: 1,
                  duration: 0.35,
                  stagger: 0.04,
                  ease: "power2.out",
                },
                0.5
              );
          });

          ScrollTrigger.refresh();
          document.fonts?.ready.then(() => {
            if (!cancelled) ScrollTrigger.refresh();
          });
        }, container);
      } catch (error) {
        console.error("Failed to load GSAP plugins:", error);
      }
    };

    setup();

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, []);

  return (
    <section
      id="EXPERIENCE"
      ref={containerRef}
      className="w-full overflow-x-clip bg-custom-blue py-14 dark:bg-slate-800 sm:py-16 md:py-24"
    >
      <h1
        ref={headingRef}
        className="mb-10 text-center text-3xl font-bold text-white md:mb-14 md:text-4xl lg:text-5xl"
      >
        My <span className="text-cyan-500 dark:text-teal-400">Experience</span>
      </h1>

      <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {EXPERIENCE.length === 0 ? (
          <p className="text-center text-base text-white/80">
            No experience entries to show yet.
          </p>
        ) : (
          <div ref={railRef} className="relative">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-3 -ml-px w-0.5 bg-white/25 sm:left-5 md:left-8"
            />
            <div
              ref={progressRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-3 -ml-px w-0.5 origin-top scale-y-0 bg-cyan-600 sm:left-5 md:left-8 dark:bg-teal-400"
            />

            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-3 -ml-px w-0.5 opacity-0 sm:left-5 md:left-8"
              viewBox="0 0 2 1000"
              preserveAspectRatio="none"
            >
              <path ref={pathRef} d="M1 0v1000" fill="none" />
            </svg>

            <svg
              ref={orbRef}
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-0 z-20 h-4 w-4 fill-cyan-600 dark:fill-teal-400"
              width="16"
              height="16"
              viewBox="0 0 24 24"
            >
              <circle cx="12" cy="12" r="10" />
              <circle
                cx="12"
                cy="12"
                r="6"
                className="fill-custom-blue dark:fill-slate-800"
              />
              <circle cx="12" cy="12" r="3" />
            </svg>

            <ol className="relative space-y-10 sm:space-y-12 md:space-y-16">
              {EXPERIENCE.map((exp, index) => (
                <li
                  key={index}
                  className="exp-item relative pl-10 sm:pl-14 md:pl-20"
                >
                  <span
                    aria-hidden="true"
                    className="exp-dot absolute left-3 top-7 -ml-2 h-4 w-4 rounded-full bg-cyan-600 ring-4 ring-custom-blue sm:left-5 md:left-8 dark:bg-teal-400 dark:ring-slate-800"
                  />
                  <span
                    aria-hidden="true"
                    className="exp-connector absolute left-3 top-9 -ml-px h-0.5 w-5 origin-left bg-cyan-600/60 sm:left-5 sm:w-8 md:left-8 dark:bg-teal-400/60"
                  />

                  <article className="relative bg-custom-slate p-5 shadow-[5px_5px_0_0_#0891b2] transition-[transform,box-shadow] duration-300 ease-out hover:-translate-x-1 hover:-translate-y-1 hover:shadow-[10px_10px_0_0_#0891b2] motion-reduce:transition-none motion-reduce:hover:translate-x-0 motion-reduce:hover:translate-y-0 dark:bg-gray-700 dark:shadow-[5px_5px_0_0_#2dd4bf] dark:hover:shadow-[10px_10px_0_0_#2dd4bf] sm:p-6 md:p-8">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                      <span className="exp-year text-2xl font-black leading-none tracking-tight text-black sm:text-3xl md:text-4xl dark:text-white">
                        {exp.year}
                      </span>
                      <span
                        aria-hidden="true"
                        className="h-1 w-8 bg-cyan-700 dark:bg-teal-400"
                      />
                    </div>

                    <h3 className="exp-title mt-3 text-lg font-bold leading-snug text-slate-900 sm:text-xl md:text-2xl dark:text-white">
                      {exp.title}
                    </h3>

                    <p className="exp-company mt-1 text-xs font-bold uppercase tracking-[0.14em] text-cyan-800 sm:text-sm dark:text-teal-400">
                      {exp.company}
                    </p>

                    <ul className="mt-4 space-y-2">
                      {exp.Jobdesc.map((jobdesc, descIndex) => (
                        <li
                          key={descIndex}
                          className="exp-desc text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-300"
                        >
                          {jobdesc}
                        </li>
                      ))}
                    </ul>

                    <div className="mt-5 flex flex-wrap gap-2">
                      {exp.Tag.map((tags, tagIndex) => (
                        <span
                          key={tagIndex}
                          className="exp-tag inline-flex items-center rounded bg-sky-950 px-2.5 py-1 text-xs font-medium text-white dark:bg-teal-400 dark:text-black sm:text-sm"
                        >
                          {tags}
                        </span>
                      ))}
                    </div>
                  </article>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </section>
  );
}
