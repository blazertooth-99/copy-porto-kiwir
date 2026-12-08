"use client";

import HandWave from "./HandWave";
import TypingAnimation from "./TypingAnimation";

const TextWelcome = () => {
  const text = "I'm Christian Satrio";

  return (
    <div className="flex w-full flex-col items-center md:items-start">
      <h1 className="flex flex-wrap items-center justify-center gap-x-2 text-center text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl md:justify-start md:text-left md:text-4xl lg:text-5xl">
        <span className="text-cyan-700 dark:text-teal-400">Hi!</span>
        <span>there!</span>
        <HandWave />
      </h1>

      <p className="mt-1 text-center text-lg font-semibold text-slate-800 dark:text-slate-100 sm:text-xl md:text-left md:text-2xl lg:text-3xl">
        {text}
      </p>

      <TypingAnimation />
    </div>
  );
};

export default TextWelcome;
