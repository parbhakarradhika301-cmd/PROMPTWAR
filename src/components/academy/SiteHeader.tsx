import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  BookOpen,
  Brain,
  ListChecks,
  PencilLine,
  MoreHorizontal,
  BarChart3,
  Layers,
  Play,
  Moon,
  Sun,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";

const NAV = [
  { to: "/learn", label: "Learn & animations", icon: BookOpen },
  { to: "/tutor", label: "Ask the tutor", icon: Brain },
  { to: "/questions", label: "Question bank", icon: ListChecks },
  { to: "/practice", label: "Practice", icon: PencilLine },
] as const;

export function Logo() {
  return (
    <span className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md border border-primary/25 bg-primary/10 ">
      <svg viewBox="0 0 40 40" className="size-8" aria-hidden>
        <path d="M5 10h12v20H5z" className="fill-muted-foreground/20" />
        <path d="M23 10h12v20H23z" className="fill-primary/25" />
        <path
          d="M8 25l6-6M8 19l6 6"
          className="stroke-muted-foreground/60"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="29" cy="20" r="4" className="fill-primary" />
        <path d="M20 6v28" className="stroke-primary/50" strokeWidth="1" strokeDasharray="2 3" />
      </svg>
    </span>
  );
}

export function SiteHeader() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    let saved = false;
    try {
      saved = localStorage.getItem("academy-appearance") === "dark";
    } catch {
      /* Storage can be disabled. */
    }
    setDark(saved);
    document.documentElement.classList.toggle("dark", saved);
  }, []);
  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("academy-appearance", next ? "dark" : "light");
    } catch {
      /* Keep the theme usable without storage. */
    }
  };
  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link
            to="/"
            className="flex min-w-0 items-center gap-2.5"
            aria-label="Binary Search Academy home"
          >
            <Logo />
            <span className="font-display text-lg font-medium">Binary Search Academy</span>
          </Link>
          <div className="flex shrink-0 items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
              title={dark ? "Light theme" : "Dark theme"}
            >
              {dark ? <Sun /> : <Moon />}
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="More learning tools"
                  title="Progress, patterns and custom animations"
                >
                  <MoreHorizontal />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link to="/analytics">
                    <BarChart3 /> My progress
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/visualizer">
                    <Play /> Custom animation
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/patterns">
                    <Layers /> Pattern library
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        <nav className="grid grid-cols-2 gap-1 pb-3 sm:grid-cols-4" aria-label="Main navigation">
          {NAV.map((item) => (
            <Button
              key={item.to}
              asChild
              variant="ghost"
              className="h-10 justify-start px-2 text-xs sm:justify-center sm:text-sm"
            >
              <Link to={item.to} activeProps={{ className: "bg-accent text-primary" }}>
                <item.icon />
                {item.label}
              </Link>
            </Button>
          ))}
        </nav>
      </div>
    </header>
  );
}
