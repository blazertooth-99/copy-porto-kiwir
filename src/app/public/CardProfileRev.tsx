"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { FaLinkedin, FaGithubSquare } from "react-icons/fa";
import { IoIosMail } from "react-icons/io";
import Image from "next/image";

import ProfilePhoto from "../assets/Profiletrans.png";
import OpenToWorkPhoto from "../assets/OpenToWork.png";
import SideProfilePhoto from "../assets/SatrioBGCover.webp";
import TextWelcome from "../component/common/TextWelcome";
import { useSectionNav } from "../component/home/useSectionNav";
import { PRELOADER_DOM_ID, PRELOADER_EXIT_EVENT } from "../loading";
import { SOCIAL_MEDIA } from "../constant";

gsap.registerPlugin(useGSAP);

const HOVER_GUARD_MS = 600;

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const isMobileViewportOrTouch = (pointerType?: string) => {
  if (pointerType && pointerType !== "mouse") return true;
  if (typeof window === "undefined") return false;
  return window.matchMedia("(max-width: 767px), (hover: none)").matches;
};

export default function CardProfileRev() {
  const [isFlipped, setIsFlipped] = useState(false);
  const { navigateToSection } = useSectionNav();

  const sectionRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const avatarStageRef = useRef<HTMLButtonElement>(null);
  const coinRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const leaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isFlippedRef = useRef(false);
  const isFlippingRef = useRef(false);

  const clearGuardTimers = useCallback(() => {
    if (hoverTimerRef.current !== null) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    if (leaveTimerRef.current !== null) {
      clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearGuardTimers();
  }, [clearGuardTimers]);

  const { contextSafe } = useGSAP(
    () => {
      const card = cardRef.current;
      const avatarStage = avatarStageRef.current;
      const content = contentRef.current;
      if (!card || !avatarStage || !content) return;

      if (prefersReducedMotion()) {
        gsap.set([card, avatarStage, content], {
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
        });
        return;
      }

      gsap.set(card, { opacity: 0.35, scale: 0.96, y: 18 });
      gsap.set(avatarStage, { opacity: 0, scale: 0.84, y: 10 });
      gsap.set(content, { opacity: 0, y: 14 });

      const tl = gsap.timeline({ paused: true });
      tl.to(card, {
        opacity: 1,
        scale: 1,
        y: 0,
        duration: 1.05,
        ease: "power2.out",
        clearProps: "transform",
      })
        .to(
          avatarStage,
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 0.85,
            ease: "back.out(1.25)",
          },
          "-=0.72",
        )
        .to(
          content,
          {
            opacity: 1,
            y: 0,
            duration: 0.85,
            ease: "power2.out",
          },
          "-=0.62",
        );

      if (!document.getElementById(PRELOADER_DOM_ID)) {
        tl.play();
        return;
      }

      let started = false;
      const startEntrance = () => {
        if (started) return;
        started = true;
        tl.play();
      };

      window.addEventListener(PRELOADER_EXIT_EVENT, startEntrance, {
        once: true,
      });
      const fallbackId = window.setTimeout(startEntrance, 6500);

      return () => {
        window.removeEventListener(PRELOADER_EXIT_EVENT, startEntrance);
        window.clearTimeout(fallbackId);
      };
    },
    { scope: sectionRef },
  );

  const runCoinFlip = useCallback(
    (targetFlipped: boolean) => {
      const animate = contextSafe(() => {
        const coin = coinRef.current;
        if (!coin || isFlippedRef.current === targetFlipped) return;

        isFlippedRef.current = targetFlipped;
        setIsFlipped(targetFlipped);

        // 540deg = 1 full spin (360deg) + 180deg flip so the back face lands upright.
        const targetRotation = targetFlipped ? 540 : 0;

        if (prefersReducedMotion()) {
          isFlippingRef.current = false;
          gsap.set(coin, {
            rotationY: targetFlipped ? 180 : 0,
            scale: 1,
            y: 0,
          });
          return;
        }

        isFlippingRef.current = true;
        gsap.killTweensOf(coin);

        const tl = gsap.timeline({
          onComplete: () => {
            isFlippingRef.current = false;
          },
        });

        tl.to(
          coin,
          {
            rotationY: targetRotation,
            duration: 0.85,
            ease: "power3.inOut",
          },
          0,
        )
          .to(
            coin,
            {
              scale: 1.08,
              y: -4,
              duration: 0.42,
              ease: "sine.out",
            },
            0,
          )
          .to(
            coin,
            {
              scale: 1,
              y: 0,
              duration: 0.43,
              ease: "sine.inOut",
            },
            0.42,
          );
      });

      animate();
    },
    [contextSafe],
  );

  const handlePointerEnter = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (isMobileViewportOrTouch(event.pointerType)) return;

    clearGuardTimers();
    if (isFlippedRef.current) return;

    hoverTimerRef.current = setTimeout(() => {
      hoverTimerRef.current = null;
      runCoinFlip(true);
    }, HOVER_GUARD_MS);
  };

  const handlePointerLeave = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (isMobileViewportOrTouch(event.pointerType)) return;

    clearGuardTimers();
    if (!isFlippedRef.current) return;

    leaveTimerRef.current = setTimeout(() => {
      leaveTimerRef.current = null;
      runCoinFlip(false);
    }, HOVER_GUARD_MS);
  };

  const handleAvatarClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
    const isKeyboardClick = event.detail === 0;
    if (!isKeyboardClick && !isMobileViewportOrTouch()) return;
    if (isFlippingRef.current) return;

    clearGuardTimers();
    runCoinFlip(!isFlippedRef.current);
  };

  const handleAvatarKeyDown = (
    event: ReactKeyboardEvent<HTMLButtonElement>,
  ) => {
    if (event.key === "Escape" && isFlippedRef.current) {
      clearGuardTimers();
      runCoinFlip(false);
    }
  };

  const ctaClassName =
    "relative z-10 inline-flex min-h-[48px] w-full items-center justify-center gap-x-2 overflow-hidden rounded-xl border-2 border-sky-800 bg-white/60 px-7 py-3.5 text-base font-semibold shadow-sm isolation-auto transition-colors duration-300 before:absolute before:-right-full before:-z-10 before:aspect-square before:w-full before:rounded-full before:bg-cyan-600 before:transition-all before:duration-700 hover:bg-gray-50 hover:text-white before:hover:right-0 before:hover:w-full before:hover:scale-150 before:hover:duration-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 motion-reduce:before:hidden dark:bg-slate-800/60 dark:text-teal-400 dark:before:bg-teal-400 dark:hover:text-black dark:focus-visible:ring-teal-300 md:w-auto md:px-10 md:py-4 md:text-lg";

  return (
    <div
      id="HOME"
      ref={sectionRef}
      className="flex min-h-[100dvh] items-center justify-center overflow-x-clip bg-custom-blue px-4 pb-12 pt-20 dark:bg-slate-800 sm:px-6 md:px-8 md:py-20"
    >
      <div
        ref={cardRef}
        className="relative mx-auto flex w-full max-w-6xl flex-col overflow-hidden rounded-2xl border-2 border-cyan-600 bg-custom-slate shadow-[0px_14px_60px_rgba(34,35,58,0.45)] dark:border-teal-400 dark:bg-gray-700 md:w-[95%] md:flex-row md:rounded-[25px]"
      >
        <div className="relative h-44 w-full shrink-0 border-b-2 border-cyan-600 dark:border-teal-400 sm:h-56 md:h-auto md:w-1/3 md:border-b-0 md:border-r-2">
          <Image
            src={SideProfilePhoto}
            alt="Image Banner"
            fill
            priority
            sizes="(max-width: 768px) 95vw, 33vw"
            className="pointer-events-none object-cover object-center"
          />
        </div>

        <div className="relative z-10 flex w-full flex-col px-5 pb-6 pt-0 sm:px-8 sm:pb-8 md:w-2/3 md:px-8 md:py-7 lg:px-10">
          <div className="flex flex-col items-center justify-center">
            <button
              ref={avatarStageRef}
              type="button"
              aria-pressed={isFlipped}
              aria-label={
                isFlipped
                  ? "Status Open to Work aktif. Ketuk atau tekan untuk kembali ke foto profil"
                  : "Foto profil Christian Satrio. Arahkan kursor atau ketuk untuk melihat status Open to Work"
              }
              onPointerEnter={handlePointerEnter}
              onPointerLeave={handlePointerLeave}
              onClick={handleAvatarClick}
              onKeyDown={handleAvatarKeyDown}
              style={{ perspective: "900px" }}
              className="relative -mt-12 flex h-24 w-24 items-center justify-center rounded-full ring-4 ring-custom-slate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 focus-visible:ring-offset-custom-slate dark:ring-gray-700 dark:focus-visible:ring-teal-300 dark:focus-visible:ring-offset-gray-700 sm:-mt-14 sm:h-28 sm:w-28 md:mt-0 md:ring-0 lg:h-32 lg:w-32"
            >
              <div
                ref={coinRef}
                style={{ transformStyle: "preserve-3d" }}
                className="relative h-full w-full rounded-full"
              >
                <span
                  style={{
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                  }}
                  className="absolute inset-0 overflow-hidden rounded-full border-2 border-cyan-600 bg-cyan-600 dark:border-teal-400 dark:bg-teal-400"
                >
                  <Image
                    src={ProfilePhoto}
                    alt="Foto profil Christian Satrio"
                    fill
                    sizes="(max-width: 768px) 96px, 128px"
                    priority
                    className="pointer-events-none rounded-full object-cover"
                  />
                </span>

                <span
                  style={{
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                    transform: "rotateY(180deg)",
                  }}
                  className="absolute inset-0 overflow-hidden rounded-full border-2 border-cyan-600 bg-cyan-600 dark:border-teal-400 dark:bg-teal-400"
                >
                  <Image
                    src={OpenToWorkPhoto}
                    alt="Badge Open to Work"
                    fill
                    sizes="(max-width: 768px) 96px, 128px"
                    loading="eager"
                    className="pointer-events-none rounded-full object-cover"
                  />
                </span>
              </div>
            </button>
          </div>

          <div ref={contentRef} className="mt-4 flex flex-col md:mt-5">
            <div className="flex flex-wrap items-center justify-center gap-2.5 md:gap-4">
              <a
                href={SOCIAL_MEDIA.Linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn Christian Satrio (opens in a new tab)"
                className="group relative inline-flex min-h-[44px] items-center justify-center gap-2 overflow-hidden rounded-lg bg-sky-700 px-3.5 py-2 text-xs font-bold text-neutral-50 transition-all duration-500 hover:bg-sky-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 dark:bg-slate-600 dark:hover:bg-slate-500 md:h-12 md:w-12 md:justify-start md:px-2.5 md:text-sm md:hover:w-44"
              >
                <FaLinkedin
                  aria-hidden="true"
                  className="h-5 w-5 shrink-0 fill-neutral-50 dark:fill-teal-400 md:h-7 md:w-7"
                />
                <span className="md:hidden">LinkedIn</span>
                <span className="hidden origin-left scale-x-0 whitespace-nowrap border-l-2 border-white/40 pl-2 opacity-0 transition-all duration-300 group-hover:scale-x-100 group-hover:opacity-100 dark:border-teal-400/40 dark:text-teal-300 md:inline-flex">
                  Christian Satrio
                </span>
              </a>

              <a
                href={SOCIAL_MEDIA.Github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub blazertooth-99 (opens in a new tab)"
                className="group relative inline-flex min-h-[44px] items-center justify-center gap-2 overflow-hidden rounded-lg bg-gray-900 px-3.5 py-2 text-xs font-bold text-neutral-50 transition-all duration-500 hover:bg-gray-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 dark:bg-slate-600 dark:hover:bg-slate-500 md:h-12 md:w-12 md:justify-start md:px-2.5 md:text-sm md:hover:w-44"
              >
                <FaGithubSquare
                  aria-hidden="true"
                  className="h-5 w-5 shrink-0 fill-neutral-50 dark:fill-teal-400 md:h-7 md:w-7"
                />
                <span className="md:hidden">GitHub</span>
                <span className="hidden origin-left scale-x-0 whitespace-nowrap border-l-2 border-white/40 pl-2 opacity-0 transition-all duration-300 group-hover:scale-x-100 group-hover:opacity-100 dark:border-teal-400/40 dark:text-teal-300 md:inline-flex">
                  blazertooth-99
                </span>
              </a>

              <a
                href={SOCIAL_MEDIA.Gmail}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Email christiansatrio30@gmail.com (opens in a new tab)"
                className="group relative inline-flex min-h-[44px] items-center justify-center gap-2 overflow-hidden rounded-lg bg-rose-800 px-3.5 py-2 text-xs font-bold text-neutral-50 transition-all duration-500 hover:bg-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 dark:bg-slate-600 dark:hover:bg-slate-500 md:h-12 md:w-12 md:justify-start md:px-2.5 md:text-sm md:hover:w-56"
              >
                <IoIosMail
                  aria-hidden="true"
                  className="h-5 w-5 shrink-0 fill-neutral-50 dark:fill-teal-400 md:h-7 md:w-7"
                />
                <span className="md:hidden">Email</span>
                <span className="hidden origin-left scale-x-0 whitespace-nowrap border-l-2 border-white/40 pl-2 opacity-0 transition-all duration-300 group-hover:scale-x-100 group-hover:opacity-100 dark:border-teal-400/40 dark:text-teal-300 md:inline-flex">
                  christiansatrio30@gmail.com
                </span>
              </a>
            </div>

            <div className="my-5 w-full border-b-2 border-cyan-600 dark:border-teal-300/70" />

            <div className="px-1 md:px-3">
              <TextWelcome />
            </div>

            <p className="mt-2 text-pretty px-1 text-center text-sm leading-relaxed text-slate-800 dark:text-slate-200 sm:text-base md:px-3 md:text-left md:text-lg">
              An enthusiastic person who likes to learnn new things, especially
              in the field of technology. Has approximately 3 years of working
              experience. Have worked with various roles such as System
              Engineer, Fullstack web developer, Freelancer, Design & Software
              quality assurance.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-3 px-1 sm:grid-cols-2 sm:gap-4 md:flex md:flex-row md:px-3">
              <a
                href="/CV_Christian_Satrio.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className={`${ctaClassName} text-slate-900 dark:border-slate-500`}
              >
                Resume
              </a>

              <a
                href="#CONTACT"
                onClick={(event) => navigateToSection("CONTACT", event)}
                className={`${ctaClassName} text-teal-900 dark:border-teal-400 dark:hover:border-white`}
              >
                Contact
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
