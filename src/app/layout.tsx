import type { Metadata } from "next";
import { Inter, Newsreader, Geist } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import QueryProvider from "@/lib/providers/QueryProvider";
import { Suspense } from "react";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "GSIhetu — Dr. Godswill Ihetu",
    template: "%s | GSIhetu",
  },
  description:
    "Official portfolio, biography, career milestones, and publications of Dr. Godswill Ihetu, former Managing Director of NNPC.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn(
        inter.variable,
        newsreader.variable,
        "font-sans",
        geist.variable,
      )}
    >
      <body className="min-h-screen bg-paper text-ink antialiased">
        <QueryProvider>
          {/* <Providers> */}
          <Suspense fallback={<div className="min-h-screen bg-paper" />}>
            {children}
          </Suspense>
          {/* </Providers> */}
        </QueryProvider>
      </body>
    </html>
  );
}
