"use client";

import { useState, useRef, useEffect } from "react";
import { ThemeToggle } from "./ThemeToggle";
import Link from "next/link";

type Props = {
  onSignOut?: () => void;
};

export const AdminUserMenu = ({ onSignOut }: Props) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(o => !o)}
        className="h-10 w-10 rounded-full bg-cyan-500 text-slate-900 font-semibold grid place-items-center shadow hover:bg-cyan-400 transition"
        aria-label="Open admin menu"
      >
        A
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-52 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 shadow-lg p-3 space-y-2 z-10">
          <div className="text-sm font-semibold text-slate-900 dark:text-white">Admin</div>
          <ThemeToggle />
          <Link href="/admin/profile" className="block text-sm text-slate-700 dark:text-slate-200 hover:text-cyan-500">Profile</Link>
          <Link href="/admin/settings" className="block text-sm text-slate-700 dark:text-slate-200 hover:text-cyan-500">Settings</Link>
          <button
            onClick={onSignOut}
            className="w-full text-left text-sm text-rose-600 hover:text-rose-500"
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  );
};
