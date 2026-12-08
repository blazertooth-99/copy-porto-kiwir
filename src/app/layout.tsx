import type { Metadata } from "next";
import { Montserrat, Nunito_Sans, Silkscreen } from "next/font/google";
import "./globals.css";
import Navigation from "./component/home/Navigation";
import Footer from "./component/home/Footer";
import { InitialLoadingGate } from "./loading";
import { ReactLenis } from "./utils/lenis";

const montserrat = Montserrat({
  subsets: ["latin"],
  display: "swap",
  adjustFontFallback: false,
});

const nunito_sans = Nunito_Sans({
  subsets: ["latin"],
  display: "swap",
  adjustFontFallback: false,
});

// Pixel typeface reserved specifically for the preloader percentage counter.
const silkscreen = Silkscreen({
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-pixel",
});

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('theme');var d=t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d);}catch(e){}})();`;

export const metadata: Metadata = {
  title: "Lancea Porto",
  description: "Welcome to my Website!",
  icons: {
    icon: [
      {
        media: "(prefers-color-scheme: light)",
        url: "/icon2.png",
        href: "/icon2.png",
      },
      {
        media: "(prefers-color-scheme: dark)",
        url: "/icon1.png",
        href: "/icon1.png",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={silkscreen.variable}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <ReactLenis root>
        <body className={montserrat.className}>
          <InitialLoadingGate />
          <div className={nunito_sans.className}>
            <Navigation />
          </div>
          <div className={montserrat.className}>{children}</div>
          <div>
            <Footer />
          </div>
        </body>
      </ReactLenis>
    </html>
  );
}
