# Developer Portfolio

Source code for my personal portfolio site, built with Next.js 14 (App Router) and TypeScript.

## Stack

- Next.js 14, React 18, TypeScript
- Tailwind CSS and `next-themes` for light/dark mode
- GSAP (ScrollTrigger) and Lenis for scroll motion
- Radix UI primitives, Lucide, and React Icons

## Structure & Decisions

- `src/app/page.tsx` composes the single-page layout from modular sections under `src/app/public/` (profile, tech stack, experience, work projects, GitHub repositories, and closing text reveal).
- `src/app/constant.ts` holds all portfolio entries so updating projects, experience, or stack data does not require touching layout components.
- `next.config.mjs` enables AVIF/WebP image optimization, removes `X-Powered-By`, and configures CSP, HSTS, `X-Frame-Options`, `Referrer-Policy`, and `Permissions-Policy` headers.
- Interactive animations respect `prefers-reduced-motion`.

## Local Setup

```bash
npm install
npm run dev
```

Then open `http://localhost:3000`.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Create an optimized production build |
| `npm run start` | Serve the production build locally |
| `npm run lint` | Run ESLint |
