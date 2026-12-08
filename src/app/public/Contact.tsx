"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ContactIcon } from "../constant";

const activeContacts = ContactIcon.filter(
  (item) => Boolean(item.link) && item.link !== "#",
);

const Contact = () => {
  const text = "Let's talk";
  return (
    <div
      id="CONTACT"
      className="m-auto flex h-full w-full items-center justify-center p-2"
    >
      <div className="z-10 flex h-full flex-col items-center justify-end space-y-8 py-10 md:space-y-10">
        <h2 className="text-center text-2xl font-bold tracking-tighter text-white sm:text-4xl md:text-3xl">
          <span className="text-cyan-500 dark:text-teal-400">Connect</span> with
          me on social media.
        </h2>
        <div className="flex flex-wrap justify-center gap-4">
          {activeContacts.map(({ id, title, Icon, link }) => (
            <Link
              key={id}
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${title} (opens in a new tab)`}
              className="relative flex min-h-[48px] min-w-[48px] items-center justify-center rounded-full bg-cyan-600/70 p-3 text-white transition-transform duration-300 hover:scale-110 hover:bg-cyan-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 dark:bg-white/10 dark:text-teal-400 dark:hover:bg-white/20"
            >
              <Icon
                aria-hidden="true"
                className="text-xl md:text-3xl lg:text-4xl"
              />
              <span className="sr-only">{title}</span>
            </Link>
          ))}
        </div>
        <div className="flex flex-wrap justify-center gap-4">
          <Link
            href="/CV_Christian_Satrio.pdf"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button
              variant="outline"
              className="relative z-10 inline-flex items-center justify-center gap-x-2 overflow-hidden rounded-lg border-2 border-sky-800 bg-white/50 px-10 py-6 text-base font-semibold text-black shadow-sm isolation-auto before:absolute before:-right-full before:-z-10 before:aspect-square before:w-full before:rounded-full before:bg-cyan-600 before:transition-all before:duration-700 hover:bg-gray-50 hover:text-white before:hover:right-0 before:hover:w-full before:hover:scale-150 before:hover:duration-700 disabled:pointer-events-none disabled:opacity-50 dark:border-slate-600 dark:bg-slate-800/50 dark:text-teal-400 dark:before:bg-teal-400 dark:hover:text-black md:text-lg"
            >
              Resume
            </Button>
          </Link>
          <Link
            href="https://wa.me/+6285851816241"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button
              variant="outline"
              className="relative z-10 inline-flex items-center justify-center gap-x-2 overflow-hidden rounded-lg border-2 border-sky-800 bg-white/50 px-10 py-6 text-base font-semibold text-teal-800 shadow-sm isolation-auto before:absolute before:-right-full before:-z-10 before:aspect-square before:w-full before:rounded-full before:bg-cyan-600 before:transition-all before:duration-700 hover:bg-gray-50 hover:text-white before:hover:right-0 before:hover:w-full before:hover:scale-150 before:hover:duration-700 disabled:pointer-events-none disabled:opacity-50 dark:border-teal-400 dark:bg-slate-800/50 dark:text-teal-400 dark:before:bg-teal-400 dark:hover:border-white dark:hover:text-black md:text-lg"
            >
              {text}
            </Button>
          </Link>
        </div>

        <div className="bottom-5 flex w-full items-center justify-center">
          <p className="text-center text-sm text-white/75 md:text-base">
            Created using Next Js and Developed{" "}
            <span className="text-red-400 dark:text-teal-400">&#10084;</span> by
            C Satrio
          </p>
        </div>
      </div>
    </div>
  );
};
export default Contact;
