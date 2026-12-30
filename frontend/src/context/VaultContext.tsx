"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { apiRequest, setSessionId } from "@/lib/api";
import type { CrateSummary, VaultItem } from "@/lib/types";

interface Toast { id: number; text: string; tone: "ink" | "error"; }

interface VaultCtx {
  crate: CrateSummary | null;
  crateOpen: boolean;
  openCrate: () => void;
  closeCrate: () => void;
  refreshCrate: () => Promise<void>;
  lockPiece: (id: string) => Promise<VaultItem | null>;
  releasePiece: (id: string) => Promise<void>;
  syncTick: number;
  bumpSync: () => void;
  nowSec: number;
  toast: (text: string, tone?: Toast["tone"]) => void;
  toasts: Toast[];
}

const Ctx = createContext<VaultCtx | null>(null);

export function VaultProvider({ children }: { children: React.ReactNode }) {
  const [crate, setCrate] = useState<CrateSummary | null>(null);
  const [crateOpen, setCrateOpen] = useState(false);
  const [syncTick, setSyncTick] = useState(0);
  const [nowSec, setNowSec] = useState(() => Math.floor(Date.now() / 1000));
  const [toasts, setToasts] = useState<Toast[]>([]);
  const seq = useRef(0);

  const toast = useCallback((text: string, tone: Toast["tone"] = "ink") => {
    const id = ++seq.current;
    setToasts((p) => [...p.slice(-2), { id, text, tone }]);
    window.setTimeout(() => setToasts((p) => p.filter((t) => t.id !== id)), 3200);
  }, []);

  const refreshCrate = useCallback(async () => {
    try {
      const c = await apiRequest<CrateSummary>("/api/crate");
      if (c.sessionId) setSessionId(c.sessionId);
      setCrate(c);
    } catch {}
  }, []);

  useEffect(() => {
    void refreshCrate();
    const id = window.setInterval(() => setNowSec(Math.floor(Date.now() / 1000)), 1000);
    return () => window.clearInterval(id);
  }, [refreshCrate]);

  const lockPiece = useCallback(async (id: string) => {
    try {
      const res = await apiRequest<{ item: VaultItem }>(`/api/vault/${id}/lock`, { method: "POST" });
      await refreshCrate();
      setSyncTick((x) => x + 1);
      setCrateOpen(true);
      toast(`LOCKED ${res.item.lotNumber} for 10 minutes!`);
      return res.item;
    } catch (e) {
      toast(e instanceof Error ? e.message : "Could not lock lot", "error");
      return null;
    }
  }, [refreshCrate, toast]);

  const releasePiece = useCallback(async (id: string) => {
    try {
      await apiRequest(`/api/vault/${id}/lock`, { method: "DELETE" });
      await refreshCrate();
      setSyncTick((x) => x + 1);
      toast("1-of-1 hold released back to archive");
    } catch {}
  }, [refreshCrate, toast]);

  const value = useMemo<VaultCtx>(() => ({
    crate, crateOpen, openCrate: () => setCrateOpen(true), closeCrate: () => setCrateOpen(false),
    refreshCrate, lockPiece, releasePiece, syncTick, bumpSync: () => setSyncTick((x) => x + 1),
    nowSec, toast, toasts,
  }), [crate, crateOpen, refreshCrate, lockPiece, releasePiece, syncTick, nowSec, toast, toasts]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useVault() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useVault outside VaultProvider");
  return c;
}
