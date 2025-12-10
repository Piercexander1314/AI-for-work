"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSupabaseClient } from "../lib/supabaseClient";
import { Chat } from "../lib/types";

type Props = {
  currentChatId: string | null;
};

export const SidebarHistory = ({ currentChatId }: Props) => {
  const supabase = getSupabaseClient();
  const [chats, setChats] = useState<Chat[]>([]);

  useEffect(() => {
    const load = async () => {
      const { data, error } = await supabase.from("chats").select("*").order("created_at", { ascending: false });
      if (!error && data) {
        setChats(data as Chat[]);
      }
    };
    load();
  }, [supabase]);

  return (
    <aside className="space-y-2 text-slate-900 dark:text-slate-200">
      <h3 className="text-sm font-semibold px-2">Recent chats</h3>
      <div className="space-y-2">
        {chats.map(chat => (
          <Link
            key={chat.id}
            href={`/chat/${chat.agent_kind}?chat=${chat.id}`}
            className={`block rounded-lg px-3 py-2 text-sm transition ${
              currentChatId === chat.id
                ? "bg-slate-200 text-slate-900 dark:bg-white/10 dark:text-white"
                : "hover:bg-slate-100 dark:hover:bg-white/5"
            }`}
          >
            <p className="font-semibold capitalize">{chat.agent_kind} agent</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{chat.title || "Untitled chat"}</p>
          </Link>
        ))}
        {chats.length === 0 && <p className="text-xs text-slate-500 px-2">No chats yet.</p>}
      </div>
    </aside>
  );
}
