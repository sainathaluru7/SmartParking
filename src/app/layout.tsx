import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { Navbar } from "@/components/layout/navbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Smart Parking System",
  description: "An intelligent solution for modern malls.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased relative min-h-screen`}
      >
        {/* Professional Dynamic Background Elements */}
        <div className="fixed inset-0 -z-50 bg-slate-50 dark:bg-zinc-950 overflow-hidden pointer-events-none">
          {/* Abstract glowing blobs */}
          <div className="absolute top-0 -left-4 w-96 h-96 bg-emerald-400 dark:bg-emerald-900 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-[128px] opacity-30 dark:opacity-20 animate-blob"></div>
          <div className="absolute top-0 -right-4 w-96 h-96 bg-teal-400 dark:bg-teal-900 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-[128px] opacity-30 dark:opacity-20 animate-blob animation-delay-2000"></div>
          <div className="absolute -bottom-8 left-20 w-96 h-96 bg-blue-400 dark:bg-blue-900 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-[128px] opacity-30 dark:opacity-20 animate-blob animation-delay-4000"></div>

          {/* Grid Pattern overlay */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
        </div>

        <AuthProvider>
          <Navbar />
          <div className="relative z-0">
            {children}
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
