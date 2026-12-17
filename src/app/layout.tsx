import type { Metadata } from "next";
import Link from "next/link";
import { Andika, Noto_Sans } from "next/font/google";
import "./globals.css";

const heading = Andika({
  weight: "700",
  subsets: ["latin", "latin-ext"],
  variable: "--font-heading",
});
const body = Noto_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--font-body",
});

export const metadata: Metadata = {
  title: "Ako Whakautu",
  description: "Register, pay fees and get answers from the academy.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${heading.variable} ${body.variable}`}>
      <body className="min-h-screen antialiased">
        <header className="border-b-4 border-gold bg-teal-800 text-white">
          <nav className="mx-auto flex max-w-3xl items-center justify-between p-4">
            <Link href="/" className="font-display text-xl font-bold">
              Ako Whakautu
            </Link>
            <div className="flex gap-4">
              <Link href="/ask" className="underline underline-offset-4">
                Ask us
              </Link>
              <Link href="/register" className="underline underline-offset-4">
                Register
              </Link>
            </div>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}
