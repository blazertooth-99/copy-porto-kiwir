"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import logoCS from "../../assets/logoCS.png";
import logoCSDark from "../../assets/logoCSoutline.png";
import DarkMode from "./dark-mode-switcher";
import BurgerMenu from "./BurgerMenu";
import { NAV_ITEMS, type SectionId, useSectionNav } from "./useSectionNav";

const Navbar = () => {
  const { activeSection, navigateToSection } = useSectionNav();
  const [hoveredId, setHoveredId] = useState<SectionId | null>(null);
  const [pill, setPill] = useState({ left: 0, width: 0, ready: false });

  const listRef = useRef<HTMLUListElement>(null);
  const itemRefs = useRef<Partial<Record<SectionId, HTMLLIElement | null>>>({});

  const targetId = hoveredId ?? activeSection;

  const syncPill = useCallback(() => {
    const targetEl = itemRefs.current[targetId];
    if (!targetEl) return;
    setPill({
      left: targetEl.offsetLeft,
      width: targetEl.offsetWidth,
      ready: true,
    });
  }, [targetId]);

  useEffect(() => {
    syncPill();
  }, [syncPill]);

  useEffect(() => {
    const listEl = listRef.current;
    if (!listEl) return;

    const observer = new ResizeObserver(() => syncPill());
    observer.observe(listEl);
    document.fonts?.ready.then(syncPill);

    return () => observer.disconnect();
  }, [syncPill]);

  return (
    <header>
      <div className="pointer-events-none fixed inset-x-0 top-0 z-50 mt-3 hidden justify-center px-4 md:flex">
        <nav
          aria-label="Primary navigation"
          className="pointer-events-auto flex w-fit items-center gap-3 rounded-full border-2 border-cyan-700 bg-white/90 px-3 py-1.5 shadow-[4px_4px_0_0_#0891b2] backdrop-blur-md dark:border-teal-400 dark:bg-slate-900/90 dark:shadow-[4px_4px_0_0_#2dd4bf] lg:gap-5 lg:px-4"
        >
          <a
            href="#HOME"
            onClick={(event) => navigateToSection("HOME", event)}
            aria-label="Go to Home section"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full px-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600 dark:focus-visible:ring-teal-300"
          >
            <Image
              src={logoCS}
              alt="Logo Portofolio Lancea"
              width={44}
              height={44}
              className="hidden h-auto w-[44px] dark:block"
            />
            <Image
              src={logoCSDark}
              alt="Logo Portofolio Lancea"
              width={44}
              height={44}
              className="block h-auto w-[44px] dark:hidden"
            />
          </a>

          <ul
            ref={listRef}
            onMouseLeave={() => setHoveredId(null)}
            className="relative flex items-center gap-1"
          >
            <li
              aria-hidden="true"
              style={{
                transform: `translate3d(${pill.left}px, 0, 0)`,
                width: `${pill.width}px`,
                opacity: pill.ready ? 1 : 0,
              }}
              className="pointer-events-none absolute inset-y-0.5 left-0 z-0 rounded-full bg-cyan-700/15 transition-[transform,width,opacity] duration-300 ease-out motion-reduce:transition-none dark:bg-teal-400/20"
            />

            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;

              return (
                <li
                  key={item.id}
                  ref={(el) => {
                    itemRefs.current[item.id] = el;
                  }}
                  onMouseEnter={() => setHoveredId(item.id)}
                  className="relative z-10"
                >
                  <a
                    href={item.href}
                    aria-current={isActive ? "true" : undefined}
                    onClick={(event) => navigateToSection(item.id, event)}
                    onFocus={() => setHoveredId(item.id)}
                    onBlur={() => setHoveredId(null)}
                    className={`relative flex min-h-[44px] items-center justify-center rounded-full px-4 py-2 text-sm font-bold uppercase tracking-wide transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600 dark:focus-visible:ring-teal-300 lg:px-5 lg:text-base ${
                      isActive
                        ? "text-cyan-800 dark:text-teal-300"
                        : "text-slate-800 hover:text-cyan-700 dark:text-slate-100 dark:hover:text-teal-300"
                    }`}
                  >
                    <span>{item.label}</span>
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute bottom-1.5 left-1/2 h-[2.5px] w-5 -translate-x-1/2 rounded-full bg-cyan-700 transition-transform duration-200 ease-out motion-reduce:transition-none dark:bg-teal-300 ${
                        isActive ? "scale-x-100" : "scale-x-0"
                      }`}
                    />
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center">
            <DarkMode />
          </div>
        </nav>
      </div>

      <BurgerMenu />
    </header>
  );
};

export default Navbar;
