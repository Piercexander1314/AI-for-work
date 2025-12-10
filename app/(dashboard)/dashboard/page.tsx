"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AgentCard } from "../../../components/AgentCard";
import { ThemeToggle } from "../../../components/ThemeToggle";
import { getSupabaseClient } from "../../../lib/supabaseClient";
import { useRouter } from "next/navigation";
import { Agent } from "../../../lib/types";

export default function UserDashboard() {
  const supabase = getSupabaseClient();
  const router = useRouter();
  const [email, setEmail] = useState<string | null>(null);
  const [agents, setAgents] = useState<Agent[]>([]);

  useEffect(() => {
    const checkSession = async () => {
      const { data } = await supabase.auth.getSession();
      const userEmail = data.session?.user.email ?? null;
      setEmail(userEmail);
      if (!userEmail) {
        router.replace("/login");
      }
    };
    checkSession();

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session?.user) {
        router.replace("/login");
      }
    });

    return () => {
      listener?.subscription.unsubscribe();
    };
  }, [supabase, router]);

  useEffect(() => {
    const loadAgents = async () => {
      const { data, error } = await supabase.from("agents").select("*").eq("is_enabled", true).order("kind");
      if (!error && data && data.length > 0) {
        setAgents(data as Agent[]);
      } else {
        setAgents([
          { id: "research", kind: "research", display_name: "Research Agent", prompt: "", is_enabled: true },
          { id: "code", kind: "code", display_name: "Code Agent", prompt: "", is_enabled: true },
          { id: "seo", kind: "seo", display_name: "SEO Agent", prompt: "", is_enabled: true }
        ]);
      }
    };
    loadAgents();
  }, [supabase]);

  const signOut = async () => {
    await supabase.auth.signOut();
    if (typeof window !== "undefined") {
      localStorage.removeItem("chat_agents_admin_authed");
    }
    window.location.href = "/login";
  };

  return (
    <main className="max-w-5xl mx-auto px-6 py-10 space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-cyan-200/70">User dashboard</p>
          <h1 className="text-3xl font-bold">Choose an agent and start chatting.</h1>
          {email && <p className="text-sm text-slate-300 mt-1">Signed in as {email}</p>}
        </div>
        <div className="flex gap-3">
          <ThemeToggle />
          <button onClick={signOut} className="px-3 py-2 rounded-xl border border-white/20 hover:border-cyan-200/60 transition text-sm">Sign out</button>
        </div>
      </header>
      <section className="grid md:grid-cols-3 gap-4">
        {agents.map(agent => (
          <AgentCard
            key={agent.id}
            kind={agent.kind}
            name={agent.display_name}
            disabled={!agent.is_enabled}
          />
        ))}
      </section>
    </main>
  );
}
