"use client";

import { MotionConfig, AnimatePresence, motion } from "framer-motion";
import { VaultProvider, useVault } from "@/context/VaultContext";
import { Masthead } from "./Masthead";
import { CrateDrawer } from "./CrateDrawer";

function Toasts() {
  const { toasts } = useVault();
  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-[60] flex flex-col gap-2">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div key={t.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className={`border-2 border-[#161614] px-4 py-2 font-mono text-[11px] font-bold uppercase shadow-[3px_3px_0px_#161614] ${t.tone === "error" ? "bg-[#b93125] text-white" : "bg-[#c98d1d] text-[#161614]"}`}>
            {t.text}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export function ClientShell({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <VaultProvider>
        <div className="flex min-h-screen flex-col">
          <Masthead />
          <main className="flex-1">{children}</main>
          <footer className="border-t-2 border-[#161614] bg-[#f9f7f1] px-4 py-8 text-center font-mono text-[10px] uppercase tracking-[0.16em] text-[#625f57]">
            EC-06 · VaultThrift · Next.js + Java 21 Spring Boot + MongoDB Atomic 1-of-1 Lock Archive
          </footer>
        </div>
        <CrateDrawer />
        <Toasts />
      </VaultProvider>
    </MotionConfig>
  );
}
