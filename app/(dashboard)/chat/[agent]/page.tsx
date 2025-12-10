"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ChatWindow } from "../../../../components/ChatWindow";
import { SidebarHistory } from "../../../../components/SidebarHistory";
import { AgentKind } from "../../../../lib/types";
import { getSupabaseClient } from "../../../../lib/supabaseClient";
import Link from "next/link";
import { Plus, MessageSquare } from "lucide-react";

export default function ChatPage({ params }: { params: { agent: AgentKind } }) {
  const search = useSearchParams();
  const router = useRouter();
  const supabase = getSupabaseClient();
  const [chatId, setChatId] = useState<string | null>(search.get("chat"));
  const [allowed, setAllowed] = useState<boolean>(true);
  const agent = params.agent;

  useEffect(() => {
    if (!["research", "code", "seo"].includes(agent)) {
      router.push("/dashboard");
    }
  }, [agent, router]);

  useEffect(() => {
    const checkAgent = async () => {
      const { data, error } = await supabase.from("agents").select("is_enabled").eq("kind", agent).maybeSingle();
      if (error) return;
      if (data && data.is_enabled === false) {
        setAllowed(false);
        router.replace("/dashboard");
      } else {
        setAllowed(true);
      }
    };
    checkAgent();
  }, [agent, supabase, router]);

  const handleNewChat = (id: string) => {
    setChatId(id);
    const query = new URLSearchParams(search.toString());
    query.set("chat", id);
    router.replace(`?${query.toString()}`);
  };

  return (
    <main className="min-h-screen bg-white text-slate-900 dark:bg-[#0f1116] dark:text-white">
      <div className="flex h-screen">
        <aside className="w-64 bg-white text-slate-900 dark:bg-[#0c0e13] dark:text-white border-r border-slate-200 dark:border-white/5 p-4 flex flex-col">
          <div className="flex items-center gap-2 text-lg font-semibold mb-6">
            <MessageSquare size={18} />
            <span>Chat Agents</span>
          </div>
          <Link
            href="/dashboard"
            className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 transition text-sm text-slate-700 dark:text-slate-200"
          >
            <Plus size={16} />
            New chat
          </Link>
          <div className="mt-4 flex-1">
            <SidebarHistory currentChatId={chatId} />
          </div>
        </aside>

        <div className="flex-1 flex flex-col">
          <header className="px-8 py-6 flex items-center justify-between border-b border-slate-200 dark:border-white/5">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-cyan-700 dark:text-cyan-200/70">Chatting with</p>
              <h1 className="text-2xl font-bold capitalize text-slate-900 dark:text-white">{agent} agent</h1>
            </div>
            <Link href="/dashboard" className="text-sm text-cyan-600 dark:text-cyan-200 hover:underline">← Back</Link>
          </header>

          <div className="flex-1 overflow-y-auto px-8 py-6">
            {allowed ? (
              <ChatWindow agent={agent} chatId={chatId} onNewChat={handleNewChat} />
            ) : (
              <p className="text-sm text-rose-300">This agent is currently disabled.</p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
