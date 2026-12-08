"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { TextPlugin } from "gsap/TextPlugin";
import { TYPED_STR } from "@/app/constant";
import { PRELOADER_DOM_ID, PRELOADER_EXIT_EVENT } from "@/app/loading";

gsap.registerPlugin(TextPlugin);

export default function TypingAnimation() {
  const textRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const text = textRef.current;
    if (!text) return;

    const tl = gsap.timeline({ paused: true, repeat: -1, repeatDelay: -0.1 });

    TYPED_STR.forEach((phrase) => {
      tl.to(text, {
        duration: 5,
        text: phrase,
        ease: "back.out",
        stagger: 0.5,
        delay: -0.2,
      }).to(text, {
        duration: 3,
        text: "",
        ease: "back.in",
        stagger: 0.5,
        delay: 0,
      });
    });

    if (!document.getElementById(PRELOADER_DOM_ID)) {
      tl.play();
      return () => {
        tl.kill();
      };
    }

    let started = false;
    const startTyping = () => {
      if (started) return;
      started = true;
      tl.play();
    };

    window.addEventListener(PRELOADER_EXIT_EVENT, startTyping, { once: true });
    const fallbackId = window.setTimeout(startTyping, 6500);

    return () => {
      window.removeEventListener(PRELOADER_EXIT_EVENT, startTyping);
      window.clearTimeout(fallbackId);
      tl.kill();
    };
  }, []);

  return (
    <div className="mt-1 flex min-h-[3.25rem] w-full items-center justify-center py-1 text-center sm:min-h-[2.5rem] md:justify-start md:text-left">
      <p
        ref={textRef}
        className="text-base font-semibold leading-snug text-cyan-700 dark:text-teal-400 sm:text-lg md:text-xl lg:text-2xl"
        aria-live="polite"
      />
    </div>
  );
}
