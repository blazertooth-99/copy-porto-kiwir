"use client";

import { useEffect, useRef, useState } from "react";
import { PRELOADER_DOM_ID, PRELOADER_EXIT_EVENT } from "@/app/loading";

export default function WavingHand() {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [isInView, setIsInView] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (!document.getElementById(PRELOADER_DOM_ID)) {
      setIsReady(true);
      return;
    }

    const handleReady = () => setIsReady(true);
    window.addEventListener(PRELOADER_EXIT_EVENT, handleReady, { once: true });
    const fallbackId = window.setTimeout(handleReady, 6500);

    return () => {
      window.removeEventListener(PRELOADER_EXIT_EVENT, handleReady);
      window.clearTimeout(fallbackId);
    };
  }, []);

  useEffect(() => {
    const el = buttonRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(Boolean(entry?.isIntersecting));
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const isActive = isReady && isInView && !isPaused;

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={() => setIsPaused((prev) => !prev)}
      aria-pressed={isPaused}
      aria-label={
        isPaused
          ? "Jalankan kembali animasi lambaian tangan"
          : "Jeda animasi lambaian tangan"
      }
      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 dark:focus-visible:ring-teal-300"
    >
      <span
        aria-hidden="true"
        data-active={isActive ? "true" : "false"}
        className="hand-wave-glyph inline-block select-none text-2xl sm:text-3xl md:text-4xl lg:text-5xl"
      >
        👋
      </span>
    </button>
  );
}
