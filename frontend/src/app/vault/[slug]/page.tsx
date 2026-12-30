"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Lock, Ruler, Unlock } from "lucide-react";
import { apiRequest, formatInr } from "@/lib/api";
import { useVault } from "@/context/VaultContext";
import { GRADE_META, formatMmSs, type VaultItem } from "@/lib/types";

export default function VaultDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { lockPiece, releasePiece, syncTick, nowSec } = useVault();
  const [item, setItem] = useState<VaultItem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [unit, setUnit] = useState<"IN" | "CM">("IN");

  const load = useCallback(async () => {
    try {
      setError(null);
      const res = await apiRequest<{ item: VaultItem }>(`/api/vault/${slug}`);
      setItem(res.item);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lot not found");
    }
  }, [slug]);

  useEffect(() => {
    void load();
  }, [load, syncTick]);

  if (error) return <div className="mx-auto max-w-2xl px-4 py-20 text-center font-mono text-xs text-[#b93125]">{error}</div>;
  if (!item) return <div className="mx-auto max-w-[1400px] px-4 py-20 font-mono text-xs">Loading lot...</div>;

  const meta = GRADE_META[item.conditionGrade];
  const conv = (n: number) => (unit === "IN" ? `${n.toFixed(1)}"` : `${Math.round(n * 2.54)} cm`);
  const remSec = item.lockExpiresAt ? Math.max(0, Math.floor(new Date(item.lockExpiresAt).getTime() / 1000) - nowSec) : 0;
  const effLocked = item.status === "LOCKED" && remSec > 0;

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6">
      <Link href="/#vault-catalog" className="inline-flex items-center gap-2 font-mono text-xs uppercase text-[#625f57] hover:text-[#161614]">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Vault
      </Link>

      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="border-2 border-[#161614] bg-[#f9f7f1] p-3 shadow-[6px_6px_0px_#161614]">
            <div className="relative aspect-[4/5] overflow-hidden border border-[#161614] bg-[#161614]">
              <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover object-top" />
              <span className="absolute left-3 top-3 border border-[#161614] bg-[#f9f7f1] px-2.5 py-1 font-mono text-[10px] font-bold">{item.lotNumber}</span>
              <span className="absolute right-3 top-3 border border-[#161614] px-2.5 py-1 font-mono text-[10px] font-bold" style={{ backgroundColor: meta.bg, color: meta.color }}>
                {meta.label} ({item.conditionScore}%)
              </span>
            </div>
            <p className="mt-2 font-mono text-[10px] italic text-[#625f57]">{item.polaroidCaption} — {item.provenance}</p>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-6">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase text-[#2b4b72]">{item.era} · {item.yearLabel} · {item.brand}</p>
            <h1 className="mt-1 font-display text-4xl uppercase leading-tight sm:text-5xl">{item.name}</h1>
            <p className="mt-3 font-mono text-3xl font-bold text-[#161614]">{formatInr(item.priceInr)}</p>
          </div>

          <div className="border-2 border-[#161614] bg-[#f9f7f1] p-4">
            <p className="font-mono text-[10px] font-bold uppercase text-[#b93125]">Condition &amp; Flaw Log ({item.conditionScore}/100)</p>
            <div className="mt-2 h-2 border border-[#161614] bg-white"><div className="h-full" style={{ width: `${item.conditionScore}%`, backgroundColor: meta.color }} /></div>
            <p className="mt-2.5 text-sm leading-relaxed text-[#4f4c45]">{item.flawNotes}</p>
          </div>

          {/* Flat-lay Measurement Spec Table with IN / CM toggle */}
          <div className="border-2 border-[#161614] bg-white p-4">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase"><Ruler className="h-3.5 w-3.5 text-[#2b4b72]" /> Flat-Lay Measurements ({item.taggedSize} → {item.measuredFit})</span>
              <div className="flex border border-[#161614] font-mono text-[10px] font-bold">
                {(["IN", "CM"] as const).map((u) => (
                  <button key={u} type="button" onClick={() => setUnit(u)} className={`cursor-pointer px-2.5 py-1 ${unit === u ? "bg-[#161614] text-white" : "bg-white"}`}>{u}</button>
                ))}
              </div>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-3 font-mono text-xs sm:grid-cols-4">
              <div className="border border-[#161614]/20 bg-[#efece2] p-2.5"><dt className="text-[9px] uppercase text-[#625f57]">Pit-to-Pit</dt><dd className="mt-0.5 font-bold">{conv(item.measurements.pitToPitIn)}</dd></div>
              <div className="border border-[#161614]/20 bg-[#efece2] p-2.5"><dt className="text-[9px] uppercase text-[#625f57]">Length</dt><dd className="mt-0.5 font-bold">{conv(item.measurements.lengthIn)}</dd></div>
              <div className="border border-[#161614]/20 bg-[#efece2] p-2.5"><dt className="text-[9px] uppercase text-[#625f57]">Shoulder</dt><dd className="mt-0.5 font-bold">{conv(item.measurements.shoulderIn)}</dd></div>
              <div className="border border-[#161614]/20 bg-[#efece2] p-2.5"><dt className="text-[9px] uppercase text-[#625f57]">Sleeve</dt><dd className="mt-0.5 font-bold">{conv(item.measurements.sleeveIn)}</dd></div>
            </dl>
          </div>

          {item.status === "SOLD" ? (
            <div className="border-2 border-[#161614] bg-zinc-200 py-4 text-center font-mono text-xs font-bold uppercase text-[#625f57]">Sold &amp; Archived</div>
          ) : item.heldByMe && effLocked ? (
            <button type="button" onClick={() => void releasePiece(item.id)} className="flex w-full cursor-pointer items-center justify-center gap-2 border-2 border-[#161614] bg-white py-4 font-mono text-xs font-bold uppercase text-[#b93125]">
              <Unlock className="h-4 w-4" /> Release Hold ({formatMmSs(remSec)})
            </button>
          ) : effLocked ? (
            <div className="border-2 border-[#161614] bg-[#f9eed8] py-4 text-center font-mono text-xs font-bold uppercase text-[#a16e11]">Currently Locked by Another Buyer ({formatMmSs(remSec)})</div>
          ) : (
            <button type="button" onClick={() => void lockPiece(item.id)} className="flex w-full cursor-pointer items-center justify-center gap-2 border-2 border-[#161614] bg-[#c98d1d] py-4 font-mono text-xs font-bold uppercase text-[#161614] shadow-[4px_4px_0px_#161614] hover:bg-[#161614] hover:text-white">
              <Lock className="h-4 w-4" /> Hold 1-of-1 for 10 Minutes
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
