
import type { Metadata } from "next";
import { Montserrat, Playfair_Display } from "next/font/google";
import "../globals.css";

import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const montserrat = Montserrat({
  variable: "--font-sans",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-heading",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.aakarshala.in"),

  title: {
    default: "Aakarshala | Architecture & Interior Design",
    template: "%s | Aakarshala",
  },

  description:
    "Aakarshala is an architecture and interior design studio creating timeless spaces through innovative architecture, elegant interiors, and exceptional craftsmanship.",

  applicationName: "Aakarshala",

  alternates: {
    canonical: "/",
  },

  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      {
        url: "/favicon-96x96.png",
        sizes: "96x96",
        type: "image/png",
      },
    ],
    apple: [
      {
        url: "/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },

  openGraph: {
    title: "Aakarshala | Architecture & Interior Design",
    description:
      "Explore exceptional architecture and interior design projects by Aakarshala. We craft timeless spaces with creativity and precision.",
    url: "https://www.aakarshala.in",
    siteName: "Aakarshala",
    locale: "en_IN",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "Aakarshala | Architecture & Interior Design",
    description:
      "Discover innovative architecture and elegant interior design by Aakarshala.",
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
};

export default function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${montserrat.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-background text-foreground flex flex-col font-sans">
        <Navbar />

        <main className="flex-1">
          {children}
        </main>

        <Footer />
      </body>
    </html>
  );
}
