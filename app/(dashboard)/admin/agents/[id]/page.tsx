"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname, useParams } from "next/navigation";
import Link from "next/link";
import { AdminUserMenu } from "../../../../../components/AdminUserMenu";
import { AgentEditor } from "../../../../../components/AgentEditor";
import { getSupabaseClient } from "../../../../../lib/supabaseClient";

export default function AdminAgentDetailPage() {
  const supabase = getSupabaseClient();
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const agentId = Array.isArray(params?.id) ? params.id[0] : params?.id;

  const [checkingAuth, setCheckingAuth] = useState(true);

  const adminSignOut = async () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("chat_agents_admin_authed");
    }
    await supabase.auth.signOut();
    router.replace("/admin-login");
  };

  useEffect(() => {
    const verify = async () => {
      const hasFlag = typeof window !== "undefined" && localStorage.getItem("chat_agents_admin_authed") === "true";
      const { data: sessionData } = await supabase.auth.getSession();
      const userId = sessionData.session?.user.id;
      if (!hasFlag || !userId) {
        router.replace("/admin-login");
        setCheckingAuth(false);
        return;
      }
      const { data: profile } = await supabase.from("users").select("role,status").eq("id", userId).maybeSingle();
      const isAdmin = profile?.role === "admin" && profile.status !== "deactivated" && profile.status !== "paused";
      if (!isAdmin) {
        await supabase.auth.signOut();
        localStorage.removeItem("chat_agents_admin_authed");
        router.replace("/admin-login");
        setCheckingAuth(false);
        return;
      }
      setCheckingAuth(false);
    };
    verify();
  }, [supabase, router]);

  if (checkingAuth) return null;

  return (
    <main className="max-w-6xl mx-auto px-6 py-10">
      <div className="flex gap-6">
        <aside className="w-60 shrink-0 border border-slate-200 dark:border-white/10 rounded-2xl bg-white dark:bg-white/5 p-4 h-fit sticky top-6 text-slate-900 dark:text-white">
          <p className="text-xs uppercase tracking-[0.3em] text-cyan-700 dark:text-cyan-200/70 mb-3">Admin</p>
          <nav className="space-y-2 text-sm">
            <Link
              href="/admin"
              className={`block px-3 py-2 rounded-lg ${pathname === "/admin" ? "bg-cyan-400/20 text-slate-900 dark:text-white" : "hover:bg-slate-100 dark:hover:bg-white/10"}`}
            >
              Control Center
            </Link>
            <Link
              href="/admin/agents"
              className={`block px-3 py-2 rounded-lg ${pathname?.startsWith("/admin/agents") ? "bg-cyan-400/20 text-slate-900 dark:text-white" : "hover:bg-slate-100 dark:hover:bg-white/10"}`}
            >
              Manage Agents
            </Link>
          </nav>
          <div className="mt-4 space-y-2">
            <button onClick={adminSignOut} className="w-full px-3 py-2 rounded-xl border border-white/20 hover:border-cyan-200/60 transition text-sm">Sign out</button>
            <a href="/dashboard" className="block text-center px-3 py-2 rounded-xl border border-white/20 hover:border-cyan-200/60 transition text-sm">User view</a>
          </div>
        </aside>

        <div className="flex-1 space-y-6">
          <header className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-cyan-700 dark:text-cyan-200/70">Manage Agents</p>
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Edit Agent</h1>
            </div>
            <div className="flex items-center gap-3">
              <AdminUserMenu onSignOut={adminSignOut} />
              <Link href="/admin/agents" className="text-sm text-slate-700 dark:text-cyan-100 hover:underline">← Back to list</Link>
            </div>
          </header>
          <section className="card p-6">
            {agentId ? <AgentEditor onlyId={agentId as string} /> : <p className="text-sm text-slate-300">Select an agent to edit.</p>}
          </section>
        </div>
      </div>
    </main>
  );
}
