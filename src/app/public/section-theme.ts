// Shared surface language for Experience, Project Work and GitHub Repository.
// The three sections stack on the same deep blue field, so they use one card
// plate (pale slate) and one gesture: a hard cyan offset that doubles on hover.
// Keeping the strings here stops the three sections from drifting apart.

export const SECTION =
  "w-full overflow-x-clip bg-custom-blue px-4 py-16 dark:bg-slate-800 sm:px-6 md:py-24 lg:px-8";

export const SECTION_HEADING =
  "mb-10 text-center text-3xl font-bold text-white md:mb-14 md:text-4xl lg:text-5xl";

export const HEADING_ACCENT = "text-cyan-500 dark:text-teal-400";

// Grid scale: one column on phones, two on tablets, three from laptop up.
// 4xl (2K) adds a fourth column only for the repository grid, where the count
// is open ended; the five project cards stay in neat rows of three.
export const GRID_PROJECTS =
  "mx-auto grid max-w-6xl grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-8 lg:grid-cols-3 lg:gap-10 3xl:max-w-7xl";

export const GRID_REPOS =
  "mx-auto grid max-w-6xl grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-8 lg:grid-cols-3 lg:gap-10 3xl:max-w-7xl 4xl:max-w-[100rem] 4xl:grid-cols-4";

export const CARD_BASE =
  "relative bg-custom-slate shadow-[5px_5px_0_0_#0891b2] dark:bg-gray-700 dark:shadow-[5px_5px_0_0_#2dd4bf]";

// Hover is the same four pixels of travel and the same doubled offset as the
// Experience card, so a pointer anywhere on the page gets one answer.
export const CARD_HOVER =
  "transition-[transform,box-shadow] duration-300 ease-out hover:-translate-x-1 hover:-translate-y-1 hover:shadow-[10px_10px_0_0_#0891b2] motion-reduce:transition-none motion-reduce:hover:translate-x-0 motion-reduce:hover:translate-y-0 dark:hover:shadow-[10px_10px_0_0_#2dd4bf]";

export const BUTTON_PRIMARY =
  "inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 bg-custom-slate px-7 py-3 text-base font-semibold text-slate-900 shadow-[5px_5px_0_0_#0891b2] transition-[transform,box-shadow] duration-200 ease-out hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[8px_8px_0_0_#0891b2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-custom-blue motion-reduce:transition-none motion-reduce:hover:translate-x-0 motion-reduce:hover:translate-y-0 dark:bg-teal-400 dark:text-black dark:shadow-[5px_5px_0_0_#0f766e] dark:hover:shadow-[8px_8px_0_0_#0f766e] dark:focus-visible:ring-offset-slate-800";

export const BUTTON_GHOST =
  "inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 border-2 border-white/50 px-7 py-3 text-base font-semibold text-white transition-colors duration-200 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-custom-blue dark:border-teal-400/60 dark:hover:bg-teal-400/15 dark:focus-visible:ring-offset-slate-800";
