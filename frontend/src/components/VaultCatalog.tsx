"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Lock, Search, SlidersHorizontal, Unlock } from "lucide-react";
import { apiRequest, formatInr } from "@/lib/api";
import { useVault } from "@/context/VaultContext";
import { GRADE_META, formatMmSs, type VaultItem } from "@/lib/types";

const ERAS = ["All", "1970s", "1980s", "1990s", "Y2K"];
const GRADES = ["All", "DS", "A", "B+", "B"];
const CATS = ["All", "Outerwear", "Denim", "Workwear", "Knitwear"];
const STATUSES = ["All", "AVAILABLE", "LOCKED", "SOLD"];

export function VaultCatalog({ initialItems }: { initialItems: VaultItem[] }) {
  const { lockPiece, releasePiece, syncTick, nowSec } = useVault();
  const [items, setItems] = useState<VaultItem[]>(initialItems);
  const [era, setEra] = useState("All");
  const [grade, setGrade] = useState("All");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("newest");
  const [counts, setCounts] = useState({
    available: initialItems.filter((i) => i.status === "AVAILABLE").length,
    locked: initialItems.filter((i) => i.status === "LOCKED").length,
  });

  const load = useCallback(async () => {
    const params = new URLSearchParams();
    if (era !== "All") params.set("era", era);
    if (grade !== "All") params.set("grade", grade);
    if (category !== "All") params.set("category", category);
    if (status !== "All") params.set("status", status);
    if (q.trim()) params.set("q", q.trim());
    params.set("sort", sort);
    try {
      const res = await apiRequest<{ items: VaultItem[]; availableCount: number; activeLocks: number }>(`/api/vault?${params.toString()}`);
      setItems(res.items);
      setCounts({ available: res.availableCount, locked: res.activeLocks });
    } catch {}
  }, [era, grade, category, status, q, sort]);

  useEffect(() => {
    void load();
  }, [load, syncTick]);

  return (
    <section id="vault-catalog" className="mx-auto max-w-[1400px] px-4 py-14 sm:px-6">
      {/* Condition Grade Explainer Strip */}
      <div className="mb-10 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {(["DS", "A", "B+", "B"] as const).map((g) => {
          const meta = GRADE_META[g];
          const active = grade === g;
          return (
            <button
              key={g}
              type="button"
              onClick={() => setGrade(active ? "All" : g)}
              className={`cursor-pointer border-2 border-[#161614] p-3 text-left transition-all ${
                active ? "shadow-[4px_4px_0px_#161614] -translate-x-0.5 -translate-y-0.5" : "bg-[#f9f7f1] hover:bg-white"
              }`}
              style={active ? { backgroundColor: meta.bg } : undefined}
            >
              <span className="font-mono text-xs font-bold uppercase" style={{ color: meta.color }}>{meta.label}</span>
              <p className="mt-1 text-[11px] text-[#4f4c45]">{meta.desc}</p>
            </button>
          );
        })}
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Filter Heavy Sidebar */}
        <aside className="space-y-6 border-2 border-[#161614] bg-[#f9f7f1] p-5 lg:sticky lg:top-6 lg:col-span-3 lg:self-start">
          <div className="flex items-center justify-between border-b-2 border-[#161614] pb-3">
            <span className="flex items-center gap-2 font-mono text-xs font-bold uppercase"><SlidersHorizontal className="h-3.5 w-3.5" /> Vault Filters</span>
            <button type="button" onClick={() => { setEra("All"); setGrade("All"); setCategory("All"); setStatus("All"); setQ(""); }} className="cursor-pointer font-mono text-[10px] underline text-[#b93125]">Reset</button>
          </div>

          <div>
            <p className="font-mono text-[10px] font-bold uppercase text-[#625f57]">Search Lots</p>
            <div className="relative mt-2">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#625f57]" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Levi's, 1990s..." className="w-full border border-[#161614] bg-white py-2 pl-8 pr-3 font-mono text-xs" />
            </div>
          </div>

          <div>
            <p className="font-mono text-[10px] font-bold uppercase text-[#625f57]">Era</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {ERAS.map((e) => (
                <button key={e} type="button" onClick={() => setEra(e)} className={`cursor-pointer border border-[#161614] px-2.5 py-1 font-mono text-[10px] font-bold ${era === e ? "bg-[#2b4b72] text-white" : "bg-white"}`}>{e}</button>
              ))}
            </div>
          </div>

          <div>
            <p className="font-mono text-[10px] font-bold uppercase text-[#625f57]">Category</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {CATS.map((c) => (
                <button key={c} type="button" onClick={() => setCategory(c)} className={`cursor-pointer border border-[#161614] px-2.5 py-1 font-mono text-[10px] font-bold ${category === c ? "bg-[#161614] text-white" : "bg-white"}`}>{c}</button>
              ))}
            </div>
          </div>

          <div>
            <p className="font-mono text-[10px] font-bold uppercase text-[#625f57]">Condition Grade</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {GRADES.map((g) => (
                <button key={g} type="button" onClick={() => setGrade(g)} className={`cursor-pointer border border-[#161614] px-2.5 py-1 font-mono text-[10px] font-bold ${grade === g ? "bg-[#b93125] text-white" : "bg-white"}`}>{g}</button>
              ))}
            </div>
          </div>

          <div>
            <p className="font-mono text-[10px] font-bold uppercase text-[#625f57]">Vault Status</p>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              {STATUSES.map((s) => (
                <button key={s} type="button" onClick={() => setStatus(s)} className={`cursor-pointer border border-[#161614] py-1 font-mono text-[9px] font-bold ${status === s ? "bg-[#c98d1d] text-[#161614]" : "bg-white"}`}>{s}</button>
              ))}
            </div>
          </div>

          <div className="border-t border-[#161614]/20 pt-3 font-mono text-[10px] text-[#625f57]">
            <p>Available: <strong className="text-[#36593b]">{counts.available}</strong> · Active Locks: <strong className="text-[#b93125]">{counts.locked}</strong></p>
          </div>
        </aside>

        {/* Archive Polaroid Grid */}
        <div className="lg:col-span-9">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#161614] pb-3 font-mono text-xs">
            <span>Showing <strong>{items.length}</strong> 1-of-1 vault lots</span>
            <select value={sort} onChange={(e) => setSort(e.target.value)} className="border border-[#161614] bg-white px-3 py-1.5 text-[11px] font-bold uppercase">
              <option value="newest">Lot Number</option>
              <option value="score_desc">Best Condition First</option>
              <option value="price_asc">Price Low → High</option>
              <option value="price_desc">Price High → Low</option>
            </select>
          </div>

          {items.length === 0 ? (
            <div className="border-2 border-dashed border-[#161614]/40 bg-[#f9f7f1] p-14 text-center font-mono text-xs">
              No vintage lots matched those filters. Try resetting condition grade or era.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((item) => {
                const meta = GRADE_META[item.conditionGrade];
                const remSec = item.lockExpiresAt ? Math.max(0, Math.floor(new Date(item.lockExpiresAt).getTime() / 1000) - nowSec) : 0;
                const effLocked = item.status === "LOCKED" && remSec > 0;

                return (
                  <article key={item.id} className="group flex flex-col border-2 border-[#161614] bg-[#f9f7f1] p-3 shadow-[4px_5px_0px_#161614]">
                    <Link href={`/vault/${item.slug}`} className="relative aspect-[4/5] overflow-hidden border border-[#161614] bg-[#161614]">
                      <img src={item.imageUrl} alt={item.name} className={`h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105 ${item.status === "SOLD" ? "grayscale opacity-60" : ""}`} />
                      <span className="absolute left-2 top-2 border border-[#161614] bg-[#f9f7f1] px-2 py-0.5 font-mono text-[9px] font-bold">{item.lotNumber} · {item.yearLabel}</span>
                      <span className="absolute right-2 top-2 border border-[#161614] px-2 py-0.5 font-mono text-[9px] font-bold" style={{ backgroundColor: meta.bg, color: meta.color }}>
                        {item.conditionGrade} ({item.conditionScore}%)
                      </span>
                      {item.status === "SOLD" && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/45">
                          <span className="rubber-stamp bg-[#f9f7f1] px-4 py-1 font-display text-xl uppercase text-[#b93125]">SOLD</span>
                        </div>
                      )}
                      {effLocked && (
                        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-[#161614]/90 px-3 py-1.5 font-mono text-[10px] font-bold text-[#c98d1d]">
                          <span><Lock className="mr-1 inline h-3 w-3" />{item.heldByMe ? "IN YOUR CRATE" : "LOCKED"}</span>
                          <span>{formatMmSs(remSec)}</span>
                        </div>
                      )}
                    </Link>

                    <div className="mt-3 flex flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <Link href={`/vault/${item.slug}`} className="font-bold leading-snug text-[#161614] hover:text-[#b93125]">{item.name}</Link>
                        <span className="shrink-0 font-mono text-sm font-bold">{formatInr(item.priceInr)}</span>
                      </div>
                      <p className="mt-0.5 font-mono text-[10px] text-[#625f57]">{item.brand} · {item.measuredFit}</p>

                      {/* Condition score micro bar */}
                      <div className="mt-3 h-1.5 w-full border border-[#161614]/30 bg-white">
                        <div className="h-full" style={{ width: `${item.conditionScore}%`, backgroundColor: meta.color }} />
                      </div>

                      <div className="mt-4">
                        {item.status === "SOLD" ? (
                          <span className="block w-full border border-[#161614]/30 bg-zinc-200 py-2.5 text-center font-mono text-[10px] font-bold uppercase text-[#625f57]">Archived / Sold</span>
                        ) : item.heldByMe && effLocked ? (
                          <button type="button" onClick={() => void releasePiece(item.id)} className="flex w-full cursor-pointer items-center justify-center gap-1.5 border-2 border-[#161614] bg-white py-2.5 font-mono text-[10px] font-bold uppercase text-[#b93125] hover:bg-red-50">
                            <Unlock className="h-3.5 w-3.5" /> Release Hold ({formatMmSs(remSec)})
                          </button>
                        ) : effLocked ? (
                          <span className="block w-full border border-[#161614] bg-[#f9eed8] py-2.5 text-center font-mono text-[10px] font-bold uppercase text-[#a16e11]">Held by Another ({formatMmSs(remSec)})</span>
                        ) : (
                          <button type="button" onClick={() => void lockPiece(item.id)} className="flex w-full cursor-pointer items-center justify-center gap-1.5 border-2 border-[#161614] bg-[#c98d1d] py-2.5 font-mono text-[10px] font-bold uppercase text-[#161614] hover:bg-[#161614] hover:text-[#f9f7f1]">
                            <Lock className="h-3.5 w-3.5" /> Hold 1-of-1 (10m)
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
