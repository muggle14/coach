import { NavLink } from "react-router-dom";
import { Activity, Compass, Flame, Radio, FileText, Lightbulb } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { path: "/pulse", label: "Pulse", icon: Activity },
  { path: "/onboarding", label: "Onboarding", icon: Compass },
  { path: "/warmup", label: "Warm-up", icon: Flame },
  { path: "/live", label: "Live", icon: Radio },
  { path: "/debrief", label: "Debrief", icon: FileText },
  { path: "/themes", label: "Themes", icon: Lightbulb },
];

export function GlobalNav() {
  return (
    <nav className="border-b border-border bg-card">
      <div className="flex h-14 items-center px-6 gap-1">
        <div className="flex items-center gap-6 flex-1">
          {NAV_LINKS.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-accent"
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon className="h-4 w-4" />
                    <span>{link.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
        
        {/* Optional: Add user menu or settings here */}
      </div>
    </nav>
  );
}
