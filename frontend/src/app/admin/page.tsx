"use client";

import { useCallback, useEffect, useState } from "react";
import { Lock, LogOut, RefreshCw } from "lucide-react";
import { apiRequest, formatInr, getAdminToken, setAdminToken } from "@/lib/api";
import { useVault } from "@/context/VaultContext";
import type { VaultItem, VaultOrder } from "@/lib/types";

interface Overview {
  metrics: { revenue: number; orders: number; sold: number; locked: number; totalLots: number };
  items: VaultItem[];
  orders: VaultOrder[];
}

export default function AdminPage() {
  const { toast } = useVault();
  const [password, setPassword] = useState("");
  const [authed, setAuthed] = useState(false);
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      setData(await apiRequest<Overview>("/api/admin/overview", { useAdminAuth: true }));
      setAuthed(true);
    } catch (e) { setAuthed(false); setAdminToken(null); setError(e instanceof Error ? e.message : "Unauthorized"); }
  }, []);

  useEffect(() => { if (getAdminToken()) void load(); }, [load]);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await apiRequest<{ token: string }>("/api/admin/login", { method: "POST", body: JSON.stringify({ password }) });
      setAdminToken(res.token); setPassword(""); await load();
    } catch (err) { setError(err instanceof Error ? err.message : "Login failed"); }
  }

  async function resetLot(id: string, status: string) {
    try {
      await apiRequest(`/api/admin/vault/${id}/status`, { method: "PATCH", useAdminAuth: true, body: JSON.stringify({ status }) });
      toast(`Lot status → ${status}`); await load();
    } catch (err) { toast(err instanceof Error ? err.message : "Failed", "error"); }
  }

  if (!authed) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center px-4">
        <form onSubmit={login} className="w-full max-w-sm border-2 border-[#161614] bg-[#f9f7f1] p-8 shadow-[6px_6px_0px_#161614]">
          <div className="flex h-10 w-10 items-center justify-center border-2 border-[#161614] bg-[#c98d1d]"><Lock className="h-4 w-4" /></div>
          <h1 className="mt-4 font-display text-3xl uppercase">Vault Ops</h1>
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Vault password" className="mt-5 w-full border border-[#161614] bg-white px-4 py-3 text-sm" />
          {error && <p className="mt-2 font-mono text-[10px] text-[#b93125]">{error}</p>}
          <button type="submit" className="mt-4 w-full cursor-pointer border-2 border-[#161614] bg-[#161614] py-3 font-mono text-xs font-bold uppercase text-white">Unlock Console</button>
        </form>
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-[75vh] max-w-[1400px] px-4 py-12 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-4xl uppercase">Vault Lock Manager</h1>
        <div className="flex gap-2 font-mono text-[10px] font-bold uppercase">
          <button type="button" onClick={() => void load()} className="flex cursor-pointer items-center gap-1 border-2 border-[#161614] bg-white px-3 py-2"><RefreshCw className="h-3.5 w-3.5" /> Refresh</button>
          <button type="button" onClick={() => { setAdminToken(null); setAuthed(false); setData(null); }} className="flex cursor-pointer items-center gap-1 border-2 border-[#161614] bg-[#f7e2e0] px-3 py-2 text-[#b93125]"><LogOut className="h-3.5 w-3.5" /> Logout</button>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-5">
        {[["Revenue", formatInr(data?.metrics.revenue ?? 0)], ["Orders", String(data?.metrics.orders ?? 0)], ["Sold", String(data?.metrics.sold ?? 0)], ["Locked", String(data?.metrics.locked ?? 0)], ["Total Lots", String(data?.metrics.totalLots ?? 0)]].map(([k, v]) => (
          <div key={k} className="border-2 border-[#161614] bg-[#f9f7f1] p-4"><p className="font-mono text-[10px] uppercase text-[#625f57]">{k}</p><p className="mt-1 font-display text-3xl">{v}</p></div>
        ))}
      </div>

      <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {(data?.items ?? []).map((i) => (
          <div key={i.id} className="border-2 border-[#161614] bg-white p-4">
            <p className="font-mono text-[10px] font-bold text-[#2b4b72]">{i.lotNumber} · {i.conditionGrade}</p>
            <p className="mt-1 font-bold text-sm">{i.name}</p>
            <div className="mt-3 flex items-center justify-between font-mono text-[10px]">
              <span className="font-bold">{i.status}</span>
              <button type="button" onClick={() => void resetLot(i.id, "AVAILABLE")} className="cursor-pointer border border-[#161614] bg-[#c98d1d] px-2 py-1 font-bold uppercase">Set Available</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
