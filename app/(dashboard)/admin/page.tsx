"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { Area, AreaChart, CartesianGrid, Tooltip, XAxis } from "recharts";
import { AdminUsersTable } from "../../../components/AdminUsersTable";
import { AdminUserMenu } from "../../../components/AdminUserMenu";
import { getSupabaseClient } from "../../../lib/supabaseClient";

type Stat = { label: string; value: number; delta: string };

export default function AdminPage() {
  const supabase = getSupabaseClient();
  const router = useRouter();
  const pathname = usePathname();

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [stats, setStats] = useState<Stat[]>([
    { label: "Total users", value: 0, delta: "+0%" },
    { label: "Active sessions", value: 0, delta: "+0%" },
    { label: "Chats today", value: 0, delta: "+0%" }
  ]);
  const [chartData, setChartData] = useState<{ day: string; chats: number }[]>([]);

  const adminSignOut = async () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("chat_agents_admin_authed");
    }
    await supabase.auth.signOut();
    router.replace("/admin-login");
  };

  useEffect(() => {
    const verifyAndLoad = async () => {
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

      const { count: userCount } = await supabase.from("users").select("*", { count: "exact", head: true });
      const { count: chatCount } = await supabase.from("chats").select("*", { count: "exact", head: true });
      setStats([
        { label: "Total users", value: userCount ?? 0, delta: "+4%" },
        { label: "Active sessions", value: Math.max(1, Math.floor((userCount ?? 1) / 2)), delta: "+2%" },
        { label: "Chats today", value: chatCount ?? 0, delta: "+6%" }
      ]);
      setChartData([
        { day: "Mon", chats: (chatCount ?? 12) * 0.4 },
        { day: "Tue", chats: (chatCount ?? 12) * 0.6 },
        { day: "Wed", chats: (chatCount ?? 12) * 0.7 },
        { day: "Thu", chats: (chatCount ?? 12) * 0.9 },
        { day: "Fri", chats: chatCount ?? 12 }
      ]);
      setCheckingAuth(false);
    };
    verifyAndLoad();
  }, [supabase, router]);

  if (checkingAuth) {
    return null;
  }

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
            <button onClick={adminSignOut} className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-white/20 hover:border-cyan-200/60 transition text-sm">Sign out</button>
            <a href="/dashboard" className="block text-center px-3 py-2 rounded-xl border border-slate-300 dark:border-white/20 hover:border-cyan-200/60 transition text-sm">User view</a>
          </div>
        </aside>

        <div className="flex-1 space-y-8">
          <header className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-cyan-200/70">Control Center</p>
              <h1 className="text-3xl font-bold">Analytics & Users</h1>
            </div>
            <AdminUserMenu onSignOut={adminSignOut} />
          </header>

          <section className="grid md:grid-cols-3 gap-4">
            {stats.map(stat => (
              <div key={stat.label} className="card p-5">
                <p className="text-sm text-slate-300">{stat.label}</p>
                <p className="text-3xl font-bold">{stat.value}</p>
                <p className="text-xs text-emerald-300 mt-1">{stat.delta} vs last week</p>
              </div>
            ))}
          </section>

          <section className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-cyan-200/70">Analytics</p>
                <h2 className="text-xl font-semibold">Chats per day</h2>
              </div>
            </div>
            <div className="w-full overflow-x-auto">
              <AreaChart width={900} height={240} data={chartData}>
                <defs>
                  <linearGradient id="colorChats" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#22d3ee" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis dataKey="day" stroke="#cbd5e1" />
                <Tooltip />
                <Area type="monotone" dataKey="chats" stroke="#22d3ee" fillOpacity={1} fill="url(#colorChats)" />
              </AreaChart>
            </div>
          </section>

          <section className="card p-6">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-cyan-200/70">Users</p>
                <h2 className="text-xl font-semibold">Accounts & usage</h2>
              </div>
            </div>
            <AdminUsersTable />
          </section>
        </div>
      </div>
    </main>
  );
}
