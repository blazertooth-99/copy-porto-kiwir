"use client";

import {
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { Menu, X } from "lucide-react";
import DarkMode from "./dark-mode-switcher";
import { NAV_ITEMS, type SectionId, useSectionNav } from "./useSectionNav";

gsap.registerPlugin(useGSAP);

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function BurgerMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const { activeSection, navigateToSection } = useSectionNav();

  const rootRef = useRef<HTMLDivElement>(null);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const iconRef = useRef<HTMLDivElement>(null);
  const darkModeSwitcherRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const menuElement = menuRef.current;
      const iconElement = iconRef.current;
      const darkSwitcherElement = darkModeSwitcherRef.current;
      if (!menuElement || !iconElement || !darkSwitcherElement) return;

      const items = gsap.utils.toArray<HTMLElement>(
        "[data-mobile-nav-item]",
        menuElement
      );
      const reduceMotion = prefersReducedMotion();

      if (isOpen) {
        if (reduceMotion) {
          gsap.set(menuElement, { autoAlpha: 1 });
          gsap.set(items, { autoAlpha: 1, y: 0 });
          gsap.set(iconElement, { rotation: 0 });
          gsap.set(darkSwitcherElement, { autoAlpha: 1, scale: 1, x: 0 });
          return;
        }

        gsap.to(menuElement, {
          autoAlpha: 1,
          duration: 0.26,
          ease: "power2.out",
          overwrite: "auto",
        });

        gsap.fromTo(
          items,
          { y: 28, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.38,
            stagger: 0.06,
            ease: "power3.out",
            overwrite: "auto",
          }
        );

        gsap.to(iconElement, {
          rotation: 180,
          duration: 0.28,
          ease: "power2.inOut",
          overwrite: "auto",
        });

        gsap.fromTo(
          darkSwitcherElement,
          { autoAlpha: 0, scale: 0.6, x: 12 },
          {
            autoAlpha: 1,
            scale: 1,
            x: 0,
            duration: 0.36,
            ease: "back.out(1.6)",
            overwrite: "auto",
          }
        );
      } else {
        if (reduceMotion) {
          gsap.set(menuElement, { autoAlpha: 0 });
          gsap.set(iconElement, { rotation: 0 });
          gsap.set(darkSwitcherElement, { autoAlpha: 0, scale: 1, x: 0 });
          return;
        }

        gsap.to(menuElement, {
          autoAlpha: 0,
          duration: 0.22,
          ease: "power2.in",
          overwrite: "auto",
        });

        gsap.to(iconElement, {
          rotation: 0,
          duration: 0.26,
          ease: "power2.inOut",
          overwrite: "auto",
        });

        gsap.to(darkSwitcherElement, {
          autoAlpha: 0,
          scale: 0.6,
          x: 24,
          duration: 0.22,
          ease: "power2.in",
          overwrite: "auto",
        });
      }
    },
    { dependencies: [isOpen], scope: rootRef }
  );

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setIsOpen(false);
        requestAnimationFrame(() => toggleBtnRef.current?.focus());
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const handleMobileSelect = (
    id: SectionId,
    event: ReactMouseEvent<HTMLAnchorElement>
  ) => {
    event.preventDefault();
    setIsOpen(false);
    navigateToSection(id, event);
  };

  return (
    <div ref={rootRef} className="md:hidden">
      <button
        ref={toggleBtnRef}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-controls="mobile-nav-drawer"
        aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
        className="fixed right-4 top-4 z-50 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border-2 border-cyan-700 bg-white/90 p-2.5 text-cyan-800 shadow-[3px_3px_0_0_#0891b2] backdrop-blur-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 dark:border-teal-400 dark:bg-slate-900/90 dark:text-teal-300 dark:shadow-[3px_3px_0_0_#2dd4bf]"
      >
        <div ref={iconRef} className="relative h-6 w-6">
          <Menu
            aria-hidden="true"
            className={`absolute inset-0 transition-opacity duration-200 ${
              isOpen ? "opacity-0" : "opacity-100"
            }`}
            size={24}
          />
          <X
            aria-hidden="true"
            className={`absolute inset-0 transition-opacity duration-200 ${
              isOpen ? "opacity-100" : "opacity-0"
            }`}
            size={24}
          />
        </div>
      </button>

      <div
        ref={darkModeSwitcherRef}
        className="invisible fixed right-20 top-4 z-50 opacity-0"
      >
        <DarkMode />
      </div>

      <div
        id="mobile-nav-drawer"
        ref={menuRef}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        data-lenis-prevent
        onClick={() => setIsOpen(false)}
        className={`invisible fixed inset-0 z-40 flex items-center justify-center bg-slate-950/80 px-6 opacity-0 backdrop-blur-md ${
          isOpen ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        <nav
          aria-label="Mobile sections"
          onClick={(event) => event.stopPropagation()}
          className="w-full max-w-xs"
        >
          <ul className="flex flex-col gap-3">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;

              return (
                <li key={item.id} data-mobile-nav-item>
                  <a
                    href={item.href}
                    aria-current={isActive ? "true" : undefined}
                    onClick={(event) => handleMobileSelect(item.id, event)}
                    className={`flex min-h-[54px] w-full items-center justify-between rounded-xl border-2 px-5 py-3 text-2xl font-bold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 ${
                      isActive
                        ? "border-cyan-400 bg-white text-slate-900 shadow-[5px_5px_0_0_#0891b2] dark:border-teal-400 dark:bg-slate-800 dark:text-teal-300 dark:shadow-[5px_5px_0_0_#2dd4bf]"
                        : "border-white/15 bg-slate-900/50 text-white hover:border-cyan-400/60 hover:text-cyan-300 dark:hover:border-teal-400/60 dark:hover:text-teal-300"
                    }`}
                  >
                    <span>{item.label}</span>
                    <span
                      aria-hidden="true"
                      className={`h-2.5 w-2.5 rounded-sm transition-transform duration-200 ${
                        isActive
                          ? "scale-100 bg-cyan-700 dark:bg-teal-400"
                          : "scale-0 bg-transparent"
                      }`}
                    />
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </div>
  );
}
