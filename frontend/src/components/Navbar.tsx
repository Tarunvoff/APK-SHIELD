import React from "react";
import Link from "next/link";
import { Shield, Radio, Activity } from "lucide-react";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between px-6">
        <div className="flex items-center gap-2">
          <Link href="/" className="flex items-center gap-2.5 hover:opacity-90 transition-opacity">
            <Shield className="h-6 w-6 text-primary animate-pulse" />
            <span className="font-bold text-lg tracking-wider text-glow bg-clip-text text-transparent bg-gradient-to-r from-primary via-cyan-400 to-sky-500">
              APKSHIELD AI
            </span>
          </Link>
          <div className="ml-4 hidden md:flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-green-500/20 bg-green-500/5 text-[11px] font-semibold text-green-400">
            <Activity className="h-3 w-3 animate-pulse" />
            SOC PLATFORM ACTIVE
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono text-muted-foreground">
          <div className="flex items-center gap-1">
            <Radio className="h-3.5 w-3.5 text-primary" />
            <span>API: Connected</span>
          </div>
          <span className="hidden sm:inline">|</span>
          <span className="hidden sm:inline">2026-06-18 UTC</span>
        </div>
      </div>
    </header>
  );
}
