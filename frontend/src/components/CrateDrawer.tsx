"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Lock, Trash2, X } from "lucide-react";
import { useVault } from "@/context/VaultContext";
import { apiRequest, formatInr } from "@/lib/api";
import { formatMmSs, type VaultOrder } from "@/lib/types";

export function CrateDrawer() {
  const { crate, crateOpen, closeCrate, releasePiece, refreshCrate, bumpSync, nowSec, toast } = useVault();
  const [step, setStep] = useState<"crate" | "checkout" | "done">("crate");
  const [paymentMethod, setPaymentMethod] = useState<"COD" | "SANDBOX_DEMO">("COD");
  const [customer, setCustomer] = useState({ fullName: "", email: "", phone: "", addressLine1: "", city: "", state: "", postalCode: "" });
  const [placed, setPlaced] = useState<VaultOrder | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const items = crate?.items ?? [];

  async function checkout(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiRequest<{ order: VaultOrder }>("/api/orders", { method: "POST", body: JSON.stringify({ paymentMethod, customer }) });
      setPlaced(res.order); setStep("done");
      await refreshCrate(); bumpSync();
      toast(`Secured ${res.order.orderNumber}!`);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Checkout failed", "error");
    } finally {
      setSubmitting(false);
    }
  }

  function close() { closeCrate(); if (step === "done") setStep("crate"); }

  return (
    <AnimatePresence>
      {crateOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} className="fixed inset-0 z-50 bg-black/55" />
          <motion.aside initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l-4 border-[#161614] bg-[#f9f7f1] text-[#161614]">
            <div className="flex items-center justify-between border-b-2 border-[#161614] px-5 py-4">
              <div>
                <h2 className="font-display text-2xl uppercase">{step === "crate" ? `Vault Crate (${crate?.count ?? 0})` : step === "checkout" ? "Claim 1-of-1" : "Secured!"}</h2>
                <p className="font-mono text-[10px] uppercase text-[#625f57]">Atomically locked via MongoDB</p>
              </div>
              <button type="button" onClick={close} className="cursor-pointer border-2 border-[#161614] bg-white p-1.5"><X className="h-4 w-4" /></button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {step === "done" && placed ? (
                <div className="py-10 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center border-2 border-[#161614] bg-[#36593b] text-white"><Check className="h-8 w-8" /></div>
                  <p className="mt-4 font-mono text-[10px] uppercase text-[#36593b]">Marked SOLD in Archive</p>
                  <h3 className="mt-1 font-display text-3xl">{placed.orderNumber}</h3>
                  <div className="mt-6 flex flex-col gap-2">
                    <Link href="/orders" onClick={close} className="border-2 border-[#161614] bg-[#161614] py-3 font-mono text-xs font-bold uppercase text-white">Track Order</Link>
                    <button type="button" onClick={close} className="cursor-pointer border-2 border-[#161614] bg-white py-3 font-mono text-xs font-bold uppercase">Back to Vault</button>
                  </div>
                </div>
              ) : items.length === 0 ? (
                <div className="py-16 text-center font-mono text-xs text-[#625f57]">No active 1-of-1 locks in your crate.<br />Click &ldquo;Hold 1-of-1&rdquo; on any archive piece to lock it.</div>
              ) : step === "crate" ? (
                <div className="space-y-3">
                  {items.map((item) => {
                    const remSec = item.lockExpiresAt ? Math.max(0, Math.floor(new Date(item.lockExpiresAt).getTime() / 1000) - nowSec) : 0;
                    return (
                      <div key={item.id} className="flex gap-3 border-2 border-[#161614] bg-white p-3">
                        <img src={item.imageUrl} alt={item.name} className="h-20 w-16 shrink-0 border border-[#161614] object-cover object-top" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <p className="truncate font-bold text-xs">{item.name}</p>
                            <button type="button" onClick={() => void releasePiece(item.id)} title="Release lock" className="cursor-pointer text-[#b93125]"><Trash2 className="h-3.5 w-3.5" /></button>
                          </div>
                          <p className="font-mono text-[10px] text-[#625f57]">{item.lotNumber} · {item.era} · {item.conditionGrade}</p>
                          <div className="mt-2 flex items-center justify-between font-mono text-xs">
                            <span className="bg-[#f9eed8] px-2 py-0.5 text-[10px] font-bold text-[#a16e11]"><Lock className="mr-1 inline h-2.5 w-2.5" />{formatMmSs(remSec)}</span>
                            <span className="font-bold">{formatInr(item.priceInr)}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <form id="vt-checkout" onSubmit={checkout} className="space-y-3">
                  <input required placeholder="Full Name" value={customer.fullName} onChange={(e) => setCustomer({ ...customer, fullName: e.target.value })} className="w-full border border-[#161614] bg-white px-3 py-2.5 text-sm" />
                  <div className="grid grid-cols-2 gap-2">
                    <input required type="email" placeholder="Email" value={customer.email} onChange={(e) => setCustomer({ ...customer, email: e.target.value })} className="border border-[#161614] bg-white px-3 py-2.5 text-sm" />
                    <input required placeholder="Phone" value={customer.phone} onChange={(e) => setCustomer({ ...customer, phone: e.target.value })} className="border border-[#161614] bg-white px-3 py-2.5 text-sm" />
                  </div>
                  <input required placeholder="Street Address" value={customer.addressLine1} onChange={(e) => setCustomer({ ...customer, addressLine1: e.target.value })} className="w-full border border-[#161614] bg-white px-3 py-2.5 text-sm" />
                  <div className="grid grid-cols-3 gap-2">
                    <input required placeholder="City" value={customer.city} onChange={(e) => setCustomer({ ...customer, city: e.target.value })} className="border border-[#161614] bg-white px-3 py-2.5 text-sm" />
                    <input required placeholder="State" value={customer.state} onChange={(e) => setCustomer({ ...customer, state: e.target.value })} className="border border-[#161614] bg-white px-3 py-2.5 text-sm" />
                    <input required placeholder="PIN" value={customer.postalCode} onChange={(e) => setCustomer({ ...customer, postalCode: e.target.value })} className="border border-[#161614] bg-white px-3 py-2.5 text-sm" />
                  </div>
                  <div className="grid grid-cols-2 gap-2 font-mono text-[10px] font-bold uppercase">
                    {(["COD", "SANDBOX_DEMO"] as const).map((pm) => (
                      <button key={pm} type="button" onClick={() => setPaymentMethod(pm)} className={`cursor-pointer border-2 border-[#161614] py-2.5 ${paymentMethod === pm ? "bg-[#161614] text-white" : "bg-white"}`}>
                        {pm === "COD" ? "Cash On Delivery" : "Demo Card / UPI"}
                      </button>
                    ))}
                  </div>
                </form>
              )}
            </div>

            {crate && items.length > 0 && step !== "done" && (
              <div className="border-t-2 border-[#161614] bg-[#efece2] p-5 font-mono text-xs">
                <div className="flex justify-between"><span>Subtotal</span><span>{formatInr(crate.subtotalInr)}</span></div>
                <div className="flex justify-between"><span>Shipping</span><span>{crate.shippingInr === 0 ? "FREE" : formatInr(crate.shippingInr)}</span></div>
                <div className="mt-2 flex justify-between border-t border-[#161614] pt-2 text-base font-bold"><span>Total</span><span>{formatInr(crate.totalInr)}</span></div>
                {step === "crate" ? (
                  <button type="button" onClick={() => setStep("checkout")} className="mt-4 w-full cursor-pointer border-2 border-[#161614] bg-[#161614] py-3 font-bold uppercase text-[#f9f7f1]">Claim Locked Pieces</button>
                ) : (
                  <div className="mt-4 flex gap-2">
                    <button type="button" onClick={() => setStep("crate")} className="cursor-pointer border-2 border-[#161614] bg-white px-4 py-3 font-bold uppercase">Back</button>
                    <button type="submit" form="vt-checkout" disabled={submitting} className="flex-1 cursor-pointer border-2 border-[#161614] bg-[#b93125] py-3 font-bold uppercase text-white">{submitting ? "Claiming..." : `Pay ${formatInr(crate.totalInr)}`}</button>
                  </div>
                )}
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
