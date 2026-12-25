import type { Metadata, Viewport } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Online Library — Discover Your Next Favourite Book",
  description:
    "Read stories, comics and more in one place at Online Library.",
};

export const viewport: Viewport = {
  themeColor: "#f2f6fc",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="min-h-dvh bg-[#f6f6f3] text-[#181c24] font-sans selection:bg-[#4b70d0]/20 selection:text-[#181c24]">
        {children}
      </body>
    </html>
  );
}
