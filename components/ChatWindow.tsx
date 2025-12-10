"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { getSupabaseClient } from "../lib/supabaseClient";
import { AgentKind, Message } from "../lib/types";

type Props = {
  agent: AgentKind;
  chatId: string | null;
  onNewChat: (chatId: string) => void;
};

export const ChatWindow = ({ agent, chatId, onNewChat }: Props) => {
  const supabase = getSupabaseClient();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  // Load messages for current chat
  useEffect(() => {
    const load = async () => {
      const { data: userData } = await supabase.auth.getUser();
      setUserId(userData.user?.id ?? null);
      if (!chatId) return;
      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .eq("chat_id", chatId)
        .order("created_at", { ascending: true });
      if (!error && data) {
        setMessages(data as Message[]);
      }
    };
    load();
  }, [chatId, supabase]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const addMessage = (role: "user" | "agent", content: string) => {
    setMessages(prev => [
      ...prev,
      {
        id: crypto.randomUUID(),
        chat_id: chatId || "pending",
        role,
        content,
        created_at: new Date().toISOString()
      }
    ]);
  };

  const sendMessage = async (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !userId) return;
    setLoading(true);
    const text = input.trim();
    setInput("");

    // Ensure chat exists
    let activeChatId = chatId;
    if (!activeChatId) {
      const { data, error } = await supabase
        .from("chats")
        .insert({ agent_kind: agent, user_id: userId })
        .select("id")
        .single();
      if (error || !data) {
        setLoading(false);
        return;
      }
      activeChatId = data.id;
      onNewChat(activeChatId);
    }

    // Persist user message
    addMessage("user", text);
    await supabase.from("messages").insert({ chat_id: activeChatId, user_id: userId, role: "user", content: text });

    // Mock agent reply
    const reply = `(${agent.toUpperCase()} AGENT) Mock reply for: ${text}`;
    addMessage("agent", reply);
    await supabase.from("messages").insert({ chat_id: activeChatId, user_id: userId, role: "agent", content: reply });
    setLoading(false);
  };

  return (
    <div className="flex flex-col h-full bg-white text-slate-900 dark:bg-[#0f1014] dark:text-white rounded-2xl border border-slate-200 dark:border-white/5 shadow">
      <div className="flex-1 overflow-y-auto space-y-4 p-4 bg-slate-100 text-slate-900 dark:bg-[#13151b] dark:text-white rounded-t-2xl">
        {messages.map(m => (
          <div
            key={m.id}
            className={`max-w-3xl rounded-2xl px-4 py-3 ${
              m.role === "user"
                ? "bg-cyan-100 text-slate-900 border border-cyan-200 dark:bg-cyan-500/10 dark:text-white dark:border-cyan-400/40 ml-auto"
                : "bg-white text-slate-900 border border-slate-200 dark:bg-[#1b1d24] dark:text-white dark:border-white/10"
            }`}
          >
            <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-300 mb-1">
              {m.role === "user" ? "You" : "Agent"}
            </p>
            <p className="whitespace-pre-wrap">{m.content}</p>
          </div>
        ))}
        <div ref={endRef} />
      </div>
      <form onSubmit={sendMessage} className="border-t border-slate-200 dark:border-white/5 bg-white dark:bg-[#0f1014] p-3 flex gap-3 rounded-b-2xl">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Ask anything..."
          className="flex-1 rounded-xl bg-white border border-slate-200 dark:bg-[#1b1d24] dark:border-white/10 px-4 py-3 outline-none focus:border-cyan-300 transition text-slate-900 dark:text-white placeholder:text-slate-500"
        />
        <button type="submit" disabled={loading} className="px-5 py-3 rounded-xl bg-cyan-500 text-slate-900 font-semibold hover:bg-cyan-400 transition disabled:opacity-60">
          Send
        </button>
      </form>
    </div>
  );
};
