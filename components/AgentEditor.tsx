"use client";

import { useEffect, useState } from "react";
import { getSupabaseClient } from "../lib/supabaseClient";
import { Agent } from "../lib/types";
import { Switch } from "./Switch";

type Props = {
  onlyId?: string;
};

export const AgentEditor = ({ onlyId }: Props) => {
  const supabase = getSupabaseClient();
  const [agents, setAgents] = useState<Agent[]>([]);
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const query = supabase.from("agents").select("*");
      const { data, error } = onlyId ? await query.eq("id", onlyId).maybeSingle() : await query;
      if (!error) {
        if (onlyId && data) setAgents([data as Agent]);
        else if (Array.isArray(data)) setAgents(data as Agent[]);
      }
      setLoading(false);
    };
    load();
  }, [supabase, onlyId]);

  const updateField = (id: string, field: keyof Agent, value: string | boolean) => {
    setAgents(prev => prev.map(a => (a.id === id ? { ...a, [field]: value } : a)));
  };

  const toggleEnabled = async (id: string, value: boolean) => {
    updateField(id, "is_enabled", value);
    const { error } = await supabase.from("agents").update({ is_enabled: value }).eq("id", id);
    if (error) {
      // revert on failure
      updateField(id, "is_enabled", !value);
      setStatus(error.message);
      return;
    }
    setStatus(value ? "Agent enabled" : "Agent disabled");
    setTimeout(() => setStatus(null), 1500);
  };

  const save = async () => {
    setStatus("Saving...");
    const payload = onlyId ? agents.filter(a => a.id === onlyId) : agents;
    const { error } = await supabase.from("agents").upsert(payload);
    if (error) {
      setStatus(error.message);
      return;
    }
    setStatus("Saved.");
    setTimeout(() => setStatus(null), 1500);
  };

  if (loading) {
    return <p className="text-sm text-slate-500">Loading agent...</p>;
  }

  if (agents.length === 0) {
    return <p className="text-sm text-slate-500">No agent found.</p>;
  }

  return (
    <div className="space-y-4">
      {agents.map(agent => (
        <div key={agent.id} className="border border-slate-200/80 dark:border-white/10 rounded-2xl p-4 bg-white dark:bg-white/5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-cyan-700 dark:text-cyan-200/70">{agent.kind}</p>
              <input
                value={agent.display_name}
                onChange={e => updateField(agent.id, "display_name", e.target.value)}
                className="text-xl font-semibold bg-transparent outline-none border-b border-slate-300 dark:border-white/10 focus:border-cyan-300 text-slate-900 dark:text-white"
              />
            </div>
            <Switch
              checked={agent.is_enabled}
              onChange={val => toggleEnabled(agent.id, val)}
              label={agent.is_enabled ? "Enabled" : "Disabled"}
            />
          </div>
          <textarea
            value={agent.prompt}
            onChange={e => updateField(agent.id, "prompt", e.target.value)}
            className="w-full mt-3 rounded-xl bg-slate-100 text-slate-900 dark:bg-slate-900/60 dark:text-slate-100 border border-slate-300 dark:border-white/10 px-3 py-3 text-sm outline-none focus:border-cyan-300"
            rows={4}
          />
          <div className="flex gap-3 mt-3">
            <button onClick={() => setStatus(`Preview (${agent.kind}): "${agent.prompt.slice(0, 60)}..."`)} className="px-3 py-2 rounded-xl border border-white/20 hover:border-cyan-200/60 text-sm">Preview</button>
            <button onClick={save} className="px-3 py-2 rounded-xl bg-cyan-400 text-slate-900 font-semibold hover:bg-cyan-300 text-sm">Save changes</button>
          </div>
        </div>
      ))}
      {status && <p className="text-sm text-cyan-700 dark:text-cyan-200">{status}</p>}
    </div>
  );
};
