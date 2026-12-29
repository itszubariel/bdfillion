import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { SITE } from "@/lib/game";
import "./globals.css";

const jersey = localFont({
  src: "./jersey.woff2",
  weight: "400",
  variable: "--font-jersey",
});

const title = "BDFillion, the BDFD trivia game";
const description =
  "Name BDFD functions nobody else would think of. The rarer your answer, the deeper into the code it falls.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: {
    title,
    description,
    url: "/",
    siteName: "BDFillion",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#5865f2",
  interactiveWidget: "resizes-content",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={jersey.variable} suppressHydrationWarning>
      <body
        className="min-h-dvh overflow-x-clip font-sans text-xl/6 text-foam antialiased"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
