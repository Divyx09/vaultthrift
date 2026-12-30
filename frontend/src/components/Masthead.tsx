"use client";

import Link from "next/link";
import { Archive, Lock } from "lucide-react";
import { useVault } from "@/context/VaultContext";

export function Masthead() {
  const { crate, openCrate } = useVault();
  const heldCount = crate?.count ?? 0;

  return (
    <header className="bg-[#f9f7f1] text-[#161614]">
      <div className="mx-auto max-w-[1400px] px-4 pt-3 sm:px-6">
        <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-[#625f57]">
          <span>Vol. IV · Issue 06 · 1-of-1 Archive</span>
          <span className="hidden sm:inline">Every Piece Exists Once · Atomic 10-Min Lock</span>
          <div className="flex gap-4">
            <Link href="/orders" className="hover:text-[#161614]">Track</Link>
            <Link href="/admin" className="hover:text-[#161614]">Vault Ops</Link>
          </div>
        </div>

        <div className="double-rule mt-2 flex items-center justify-between gap-4 py-3">
          <Link href="/" className="font-display text-3xl uppercase tracking-[-0.02em] text-[#161614] sm:text-5xl">
            Vault<span className="text-[#b93125]">Thrift</span>
          </Link>

          <button
            type="button"
            onClick={openCrate}
            className="flex cursor-pointer items-center gap-2 border-2 border-[#161614] bg-[#c98d1d] px-4 py-2 font-mono text-[11px] font-bold uppercase text-[#161614] shadow-[3px_3px_0px_#161614] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5"
          >
            {heldCount > 0 ? <Lock className="h-3.5 w-3.5" /> : <Archive className="h-3.5 w-3.5" />}
            <span>Crate ({heldCount})</span>
          </button>
        </div>

        <nav className="flex flex-wrap items-center justify-between gap-2 border-b border-[#161614]/25 py-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em]">
          <div className="flex flex-wrap gap-5">
            <Link href="/#vault-catalog" className="hover:text-[#b93125]">All Lots</Link>
            <Link href="/#vault-catalog" className="hover:text-[#2b4b72]">Condition Guide</Link>
          </div>
          <span className="text-[#36593b]">● Live MongoDB Lock Engine Active</span>
        </nav>
      </div>
    </header>
  );
}
