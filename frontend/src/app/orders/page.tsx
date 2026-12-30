"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { apiRequest, formatInr } from "@/lib/api";
import type { VaultOrder } from "@/lib/types";

export default function OrdersPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [email, setEmail] = useState("");
  const [order, setOrder] = useState<VaultOrder | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function find(e: React.FormEvent) {
    e.preventDefault(); setError(null); setOrder(null);
    try {
      const q = new URLSearchParams({ orderNumber: orderNumber.trim(), email: email.trim() });
      const res = await apiRequest<{ order: VaultOrder }>(`/api/orders/track?${q.toString()}`);
      setOrder(res.order);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Order not found");
    }
  }

  return (
    <div className="mx-auto min-h-[70vh] max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="font-display text-4xl uppercase">Track Archive Claim</h1>
      <form onSubmit={find} className="mt-6 grid gap-3 border-2 border-[#161614] bg-[#f9f7f1] p-5 sm:grid-cols-12">
        <input required value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} placeholder="VT-2026-XXXXXX" className="border border-[#161614] bg-white px-3 py-2.5 font-mono text-xs uppercase sm:col-span-5" />
        <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="border border-[#161614] bg-white px-3 py-2.5 text-sm sm:col-span-5" />
        <button type="submit" className="flex cursor-pointer items-center justify-center gap-1 border-2 border-[#161614] bg-[#161614] px-4 py-2.5 font-mono text-xs font-bold uppercase text-white sm:col-span-2"><Search className="h-3.5 w-3.5" /> Find</button>
      </form>
      {error && <p className="mt-4 border-2 border-[#b93125] bg-[#f7e2e0] p-4 font-mono text-xs text-[#b93125]">{error}</p>}
      {order && (
        <div className="mt-8 border-2 border-[#161614] bg-[#f9f7f1] p-6 shadow-[5px_5px_0px_#161614]">
          <div className="flex justify-between border-b-2 border-[#161614] pb-4 font-mono">
            <div><span className="text-[10px] uppercase text-[#36593b]">{order.status}</span><h2 className="font-display text-2xl">{order.orderNumber}</h2></div>
            <p className="text-2xl font-bold">{formatInr(order.totalInr)}</p>
          </div>
          <div className="mt-4 space-y-2">
            {order.items.map((l, i) => (
              <div key={i} className="flex items-center gap-3 border border-[#161614] bg-white p-3">
                <img src={l.imageUrl} alt={l.name} className="h-14 w-12 object-cover object-top" />
                <div className="flex-1"><p className="text-sm font-bold">{l.name}</p><p className="font-mono text-[10px] text-[#625f57]">{l.lotNumber} · {l.era} · {l.conditionGrade}</p></div>
                <span className="font-mono text-xs font-bold">{formatInr(l.priceInr)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
