import { API_BASE_URL } from "@/lib/api";
import type { VaultItem } from "@/lib/types";
import { PolaroidHero } from "@/components/PolaroidHero";
import { VaultCatalog } from "@/components/VaultCatalog";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let items: VaultItem[] = [];
  let error: string | null = null;
  try {
    const res = await fetch(`${API_BASE_URL}/api/vault`, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    items = ((await res.json()) as { items: VaultItem[] }).items;
  } catch (e) {
    error = e instanceof Error ? e.message : "Backend offline";
  }

  return (
    <>
      <PolaroidHero featured={items} />
      {error && items.length === 0 ? (
        <div className="mx-auto max-w-2xl px-4 py-20 text-center font-mono text-xs text-[#b93125]">
          Vault Spring Boot API offline: {error}
        </div>
      ) : (
        <VaultCatalog initialItems={items} />
      )}
    </>
  );
}
