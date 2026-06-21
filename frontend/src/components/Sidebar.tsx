"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Upload, FileText, Settings, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const pathname = usePathname();

  const links = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/upload", label: "Analyze APK", icon: Upload },
    { href: "/architecture", label: "System Architecture", icon: FileText },
  ];

  return (
    <aside className="w-64 border-r border-border/40 bg-card/20 flex flex-col justify-between p-4 hidden md:flex">
      <div className="space-y-6">
        <div className="px-3 py-2">
          <h2 className="mb-2 px-4 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Navigation
          </h2>
          <div className="space-y-1">
            {links.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition-all",
                    isActive
                      ? "bg-primary/10 text-primary border border-primary/20 shadow-[0_0_12px_rgba(6,182,212,0.15)]"
                      : "text-muted-foreground hover:bg-card hover:text-foreground border border-transparent"
                  )}
                >
                  <Icon className="h-4.5 w-4.5" />
                  {link.label}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="px-3 py-2">
          <h2 className="mb-2 px-4 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Security Intelligence
          </h2>
          <div className="rounded-lg border border-border/40 bg-background/50 p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-primary">
              <ShieldAlert className="h-4 w-4" />
              OWASP MASVS v2
            </div>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              Validating applications against the OWASP Mobile Application Security Verification Standard across 7 categories.
            </p>
          </div>
        </div>
      </div>

      <div className="p-2 border-t border-border/40 text-[10px] font-mono text-muted-foreground text-center">
        v1.0.0 (MVP Phase 1)
      </div>
    </aside>
  );
}
export default Sidebar;
