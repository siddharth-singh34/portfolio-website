import type { Metadata } from "next";
import { Inter, Geist_Mono } from "next/font/google";
import "./globals.css";
import Nav from "./components/Nav";
import Footer from "./components/Footer";
import StarsBackground from "./components/StarsBackground";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const title = "Siddharth Singh | Computer Science at HKU";
const description = "Software projects by Siddharth Singh, a Computer Science undergraduate at the University of Hong Kong. Explore football analytics, game-save tooling, and graph search.";

export const metadata: Metadata = {
  metadataBase: new URL("https://portfolio-website.siddharth-singh341710.workers.dev"),
  title: { default: title, template: "%s | Siddharth Singh" },
  description,
  openGraph: { type: "website", siteName: "Siddharth Singh", title, description, images: [{ url: "/portfolio-social.jpg", width: 1200, height: 630, alt: "Siddharth Singh, Computer Science at HKU" }] },
  twitter: { card: "summary_large_image", title, description, images: ["/portfolio-social.jpg"] },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Runs before paint so the saved theme is applied with no flash.
  // Defaults to dark when nothing is stored.
  const themeInit = `(function(){try{var t=localStorage.getItem('theme');document.documentElement.classList.toggle('dark', t? t==='dark' : true);}catch(e){document.documentElement.classList.add('dark');}})();`;

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-transparent text-fg">
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
        <StarsBackground />
        <a href="#site-content" className="sr-only z-50 focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:rounded focus:bg-surface focus:p-3">Skip to content</a>
        <Nav />
        <div id="site-content" tabIndex={-1} className="flex-1">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
