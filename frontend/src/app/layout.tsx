import React from "react";
import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Sidebar } from "@/components/Sidebar";
import "./globals.css";

export const metadata: Metadata = {
  title: "APKShield AI — Fraudulent APK Analysis & Risk Scoring Platform",
  description: "Advanced malware classification, OWASP MASVS audits, and static decompilation analyzer for Android mobile packages.",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <style>{`
          body {
            font-family: 'Outfit', sans-serif;
          }
          pre, code, .font-mono {
            font-family: 'JetBrains Mono', monospace;
          }
        `}</style>
      </head>
      <body className="min-h-screen bg-background text-foreground flex flex-col antialiased">
        <Navbar />
        <div className="flex flex-1 overflow-hidden">
          <Sidebar />
          <main className="flex-1 overflow-y-auto px-6 py-8 relative">
            <div className="max-w-7xl mx-auto w-full space-y-8">
              {children}
            </div>
          </main>
        </div>
      </body>
    </html>
  );
}
