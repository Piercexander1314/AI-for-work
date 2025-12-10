"use client";

import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { getSupabaseClient } from "../../../lib/supabaseClient";

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const form = e.currentTarget;
    const email = (form.elements.namedItem("email") as HTMLInputElement).value;
    const password = (form.elements.namedItem("password") as HTMLInputElement).value;

    const supabase = getSupabaseClient();

    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    const sessionUserId = signInData.session?.user.id;

    if (signInError || !sessionUserId) {
      setLoading(false);
      setError(signInError?.message ?? "Unable to sign in. Check credentials or email confirmation.");
      return;
    }

    // Ensure profile exists and is admin; do not auto-promote unless explicitly desired
    const { data: profile } = await supabase.from("users").select("role,status").eq("id", sessionUserId).maybeSingle();
    const isAdmin = profile?.role === "admin" && profile.status !== "deactivated" && profile.status !== "paused";
    if (!isAdmin) {
      await supabase.auth.signOut();
      setLoading(false);
      setError("This account is not marked as admin. Please use an admin account.");
      return;
    }

    localStorage.setItem("chat_agents_admin_authed", "true");
    setLoading(false);
    router.replace("/admin");
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <div className="card max-w-md w-full p-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-cyan-200/70">Admin Access</p>
            <h1 className="text-3xl font-bold">Log in as Admin</h1>
          </div>
          <Link href="/" className="text-sm text-cyan-200 hover:text-cyan-100 transition">← Back</Link>
        </div>
        {error && <p className="text-rose-300 text-sm">{error}</p>}
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-sm mb-1" htmlFor="email">Admin email</label>
            <input id="email" name="email" type="email" required className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 outline-none focus:border-cyan-300 transition" placeholder="admin@example.com" />
          </div>
          <div>
            <label className="block text-sm mb-1" htmlFor="password">Password</label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 pr-16 outline-none focus:border-cyan-300 transition"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword(v => !v)}
                className="absolute inset-y-1 right-2 px-3 rounded-lg text-xs text-cyan-100 bg-white/10 hover:bg-white/20 transition inline-flex items-center justify-center"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
          <button disabled={loading} className="w-full py-3 rounded-xl bg-cyan-400 text-slate-900 font-semibold hover:bg-cyan-300 transition disabled:opacity-60">
            {loading ? "Signing in..." : "Log in"}
          </button>
        </form>
        <p className="text-sm text-slate-300">Need an admin account? <Link href="/admin-signup" className="text-cyan-200 hover:text-cyan-100">Create one</Link>.</p>
        <p className="text-sm text-slate-300">Regular users should log in via the user login.</p>
      </div>
    </main>
  );
}
