import type { Metadata } from "next";
import { Inter, Newsreader, Geist } from "next/font/google";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import "./globals.css";
import { cn } from "@/lib/utils";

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
      <body className="flex min-h-screen flex-col bg-paper text-ink antialiased">
        <Navbar />
        <main className="w-full flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
