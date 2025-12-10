"use client";

import { useEffect, useState } from "react";
import { getSupabaseClient } from "../lib/supabaseClient";

type UserRow = {
  id: string;
  email: string;
  role: string;
  status: "active" | "paused" | "deactivated";
  last_sign_in_at: string | null;
  usage_count?: number;
};

export const AdminUsersTable = () => {
  const supabase = getSupabaseClient();
  const [users, setUsers] = useState<UserRow[]>([]);
  const [saving, setSaving] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      const { data, error } = await supabase.from("users").select("id,email,role,status,last_sign_in_at,usage_count");
      if (!error && data) {
        setUsers(data as UserRow[]);
      }
    };
    load();
  }, [supabase]);

  const setStatus = async (id: string, status: UserRow["status"]) => {
    setSaving(id);
    await supabase.from("users").update({ status }).eq("id", id);
    setUsers(prev => prev.map(u => (u.id === id ? { ...u, status } : u)));
    setSaving(null);
  };

  return (
    <div className="border border-white/10 rounded-2xl overflow-hidden">
      <table className="w-full text-left text-sm">
        <thead className="bg-white/5">
          <tr>
            <th className="px-4 py-3">Email</th>
            <th className="px-4 py-3">Role</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Last sign-in</th>
            <th className="px-4 py-3">Usage</th>
            <th className="px-4 py-3">Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map(user => (
            <tr key={user.id} className="border-t border-white/5">
              <td className="px-4 py-3">{user.email}</td>
              <td className="px-4 py-3 capitalize">{user.role}</td>
              <td className="px-4 py-3 capitalize">{user.status}</td>
              <td className="px-4 py-3 text-slate-300">{user.last_sign_in_at ? new Date(user.last_sign_in_at).toLocaleString() : "—"}</td>
              <td className="px-4 py-3">{user.usage_count ?? 0}</td>
              <td className="px-4 py-3">
                <div className="flex gap-2">
                  <button
                    onClick={() => setStatus(user.id, "active")}
                    disabled={saving === user.id}
                    className="px-2 py-1 text-xs rounded-lg bg-emerald-500/20 border border-emerald-400/50 hover:bg-emerald-500/30"
                  >
                    Activate
                  </button>
                  <button
                    onClick={() => setStatus(user.id, "paused")}
                    disabled={saving === user.id}
                    className="px-2 py-1 text-xs rounded-lg bg-amber-500/20 border border-amber-400/50 hover:bg-amber-500/30"
                  >
                    Pause
                  </button>
                  <button
                    onClick={() => setStatus(user.id, "deactivated")}
                    disabled={saving === user.id}
                    className="px-2 py-1 text-xs rounded-lg bg-rose-500/20 border border-rose-400/50 hover:bg-rose-500/30"
                  >
                    Deactivate
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {users.length === 0 && <p className="p-4 text-slate-300">No users yet.</p>}
    </div>
  );
};
