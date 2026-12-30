"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowDown, Lock } from "lucide-react";
import type { VaultItem } from "@/lib/types";

export function PolaroidHero({ featured }: { featured: VaultItem[] }) {
  const picks = featured.slice(0, 3);

  return (
    <section className="relative overflow-hidden border-b-2 border-[#161614] bg-[#efece2] halftone">
      <div className="mx-auto grid max-w-[1400px] items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20">
        <div className="lg:col-span-5">
          <span className="rubber-stamp inline-block px-3 py-1 font-mono text-[10px] font-bold uppercase text-[#b93125]">
            Strict 1-of-1 Stock
          </span>
          <h1 className="mt-6 font-display text-5xl uppercase leading-[0.95] text-[#161614] sm:text-6xl">
            Dig the crate before it&apos;s locked.
          </h1>
          <p className="mt-5 text-sm leading-relaxed text-[#4f4c45]">
            Authenticated 1970s–Y2K workwear, leather, and deadstock gabardine. Click{" "}
            <strong>Hold 1-of-1</strong> to atomically reserve any piece for 10 minutes inside MongoDB — zero double-sells.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="#vault-catalog"
              className="inline-flex items-center gap-2 border-2 border-[#161614] bg-[#161614] px-6 py-3.5 font-mono text-xs font-bold uppercase text-[#f9f7f1] shadow-[4px_4px_0px_#b93125]"
            >
              Open Vault Catalog <ArrowDown className="h-3.5 w-3.5" />
            </Link>
            <div className="flex items-center gap-2 border-2 border-[#161614] bg-[#f9f7f1] px-4 py-3 font-mono text-[10px] font-bold uppercase text-[#2b4b72]">
              <Lock className="h-3.5 w-3.5" /> 10:00 Atomic Hold
            </div>
          </div>
        </div>

        {/* Tilted Tape-Pinned Polaroid Collage */}
        <div className="grid grid-cols-3 gap-3 sm:gap-5 lg:col-span-7">
          {picks.map((item, i) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 24, rotate: item.tiltDeg * 2 }}
              animate={{ opacity: 1, y: i === 1 ? -14 : 6, rotate: item.tiltDeg }}
              whileHover={{ rotate: 0, scale: 1.04, zIndex: 20 }}
              transition={{ type: "spring", stiffness: 260, damping: 20, delay: i * 0.08 }}
              className="relative"
            >
              <div className="tape-strip absolute -top-2.5 left-1/2 z-10 h-4 w-14 -translate-x-1/2 rotate-2" />
              <Link href={`/vault/${item.slug}`} className="block border-2 border-[#161614] bg-[#f9f7f1] p-2 pb-5 shadow-[5px_6px_0px_rgba(22,22,20,0.22)]">
                <div className="relative aspect-[3/4] overflow-hidden bg-[#161614]">
                  <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover object-top" />
                  <span className="absolute bottom-1.5 right-1.5 bg-[#161614]/90 px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase text-[#f9f7f1]">
                    {item.conditionGrade}
                  </span>
                </div>
                <p className="mt-2 truncate font-mono text-[9px] font-bold uppercase text-[#161614]">{item.lotNumber} · {item.era}</p>
                <p className="truncate text-[10px] italic text-[#625f57]">{item.polaroidCaption}</p>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
