import type { Metadata } from "next";
import {
  Playfair_Display,
  Plus_Jakarta_Sans,
  Caveat,
} from "next/font/google";
import "./globals.css";
import { WorldProvider } from "@/context/WorldContext";
import { AppShell } from "@/components/layout/AppShell";
import { BirthdayCelebration } from "@/components/ui/BirthdayCelebration";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Her Little World — A Personalized Digital Diary & Sanctuary",
  description:
    "A dreamy, pastel-themed personal planner, habit tracker, study room, diary, memory gallery, wishlist, calendar, and birthday surprise.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${jakarta.variable} ${caveat.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full">
        <WorldProvider>
          <AppShell>{children}</AppShell>
          <BirthdayCelebration />
        </WorldProvider>
      </body>
    </html>
  );
}
