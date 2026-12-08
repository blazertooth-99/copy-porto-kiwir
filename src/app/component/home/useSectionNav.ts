"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from "react";
import { useLenis } from "../../utils/lenis";

export type SectionId = "HOME" | "EXPERIENCE" | "PROJECT" | "CONTACT";

export interface NavItem {
  id: SectionId;
  label: string;
  href: `#${SectionId}`;
}

export const NAV_ITEMS: ReadonlyArray<NavItem> = [
  { id: "HOME", label: "Home", href: "#HOME" },
  { id: "EXPERIENCE", label: "Experience", href: "#EXPERIENCE" },
  { id: "PROJECT", label: "Project", href: "#PROJECT" },
  { id: "CONTACT", label: "Contact", href: "#CONTACT" },
];

const NAV_SYNC_EVENT = "porto:section-nav";
const HEADER_OFFSET = -84;

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function useSectionNav() {
  const [activeSection, setActiveSection] = useState<SectionId>("HOME");
  const lockUntilRef = useRef(0);
  const lenis = useLenis();

  // Strip any initial hash on mount after scrolling so the address bar stays clean.
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.location.hash) {
      const rawId = window.location.hash.slice(1).toUpperCase();
      const matched = NAV_ITEMS.find((item) => item.id === rawId);
      if (matched) {
        setActiveSection(matched.id);
      }
      window.history.replaceState(
        null,
        "",
        window.location.pathname + window.location.search
      );
    }
  }, []);

  // Keep desktop and mobile navigation instances synchronized on click.
  useEffect(() => {
    const handleSync = (event: Event) => {
      const custom = event as CustomEvent<{ id: SectionId; lockMs: number }>;
      if (!custom.detail) return;
      lockUntilRef.current = performance.now() + custom.detail.lockMs;
      setActiveSection(custom.detail.id);
    };

    window.addEventListener(NAV_SYNC_EVENT, handleSync);
    return () => window.removeEventListener(NAV_SYNC_EVENT, handleSync);
  }, []);

  // Update activeSection while the user scrolls manually across sections.
  useEffect(() => {
    let rafId: number | null = null;

    const detectActiveSection = () => {
      rafId = null;
      if (performance.now() < lockUntilRef.current) return;

      const scrollBottom = window.innerHeight + window.scrollY;
      const docHeight = document.documentElement.scrollHeight;
      if (docHeight - scrollBottom <= 48) {
        setActiveSection("CONTACT");
        return;
      }

      const threshold = window.innerHeight * 0.38;
      let current: SectionId = "HOME";

      for (const item of NAV_ITEMS) {
        const element = document.getElementById(item.id);
        if (!element) continue;
        const rect = element.getBoundingClientRect();
        if (rect.top <= threshold) {
          current = item.id;
        }
      }

      setActiveSection(current);
    };

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(detectActiveSection);
    };

    detectActiveSection();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  const navigateToSection = useCallback(
    (id: SectionId, event?: ReactMouseEvent<HTMLAnchorElement>) => {
      event?.preventDefault();

      if (typeof window === "undefined") return;

      if (window.location.hash) {
        window.history.replaceState(
          null,
          "",
          window.location.pathname + window.location.search
        );
      }

      const target = document.getElementById(id);
      const reduceMotion = prefersReducedMotion();
      const durationSeconds = reduceMotion ? 0 : 1.05;
      const lockMs = reduceMotion ? 80 : 1150;

      lockUntilRef.current = performance.now() + lockMs;
      setActiveSection(id);
      window.dispatchEvent(
        new CustomEvent(NAV_SYNC_EVENT, { detail: { id, lockMs } })
      );

      if (!target) {
        if (id === "HOME") {
          if (lenis) {
            lenis.scrollTo(0, { immediate: reduceMotion, duration: durationSeconds });
          } else {
            window.scrollTo({
              top: 0,
              behavior: reduceMotion ? "auto" : "smooth",
            });
          }
        }
        return;
      }

      const offset = id === "HOME" ? 0 : HEADER_OFFSET;

      if (lenis) {
        lenis.scrollTo(target, {
          offset,
          immediate: reduceMotion,
          duration: durationSeconds,
          easing: (t: number) => 1 - Math.pow(1 - t, 4),
          onComplete: () => {
            lockUntilRef.current = 0;
          },
        });
        return;
      }

      const top =
        id === "HOME"
          ? 0
          : Math.max(
              0,
              target.getBoundingClientRect().top + window.scrollY + offset
            );

      window.scrollTo({
        top,
        behavior: reduceMotion ? "auto" : "smooth",
      });
    },
    [lenis]
  );

  return {
    activeSection,
    navigateToSection,
  };
}
