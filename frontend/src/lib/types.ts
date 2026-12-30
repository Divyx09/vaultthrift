export type VaultStatus = "AVAILABLE" | "LOCKED" | "SOLD";

export interface VaultItem {
  id: string;
  slug: string;
  lotNumber: string;
  name: string;
  brand: string;
  era: string;
  yearLabel: string;
  category: string;
  conditionGrade: "DS" | "A" | "B+" | "B";
  conditionScore: number;
  flawNotes: string;
  provenance: string;
  taggedSize: string;
  measuredFit: string;
  measurements: {
    pitToPitIn: number;
    lengthIn: number;
    shoulderIn: number;
    sleeveIn: number;
  };
  priceInr: number;
  imageUrl: string;
  polaroidCaption: string;
  tiltDeg: number;
  tags: string[];
  status: VaultStatus;
  heldByMe: boolean;
  lockRemainingSec: number;
  lockExpiresAt: string | null;
}

export interface CrateSummary {
  sessionId: string;
  count: number;
  subtotalInr: number;
  shippingInr: number;
  totalInr: number;
  items: VaultItem[];
}

export interface VaultOrder {
  id: string;
  orderNumber: string;
  status: string;
  paymentMethod: string;
  customer: { fullName: string; email: string; phone: string; addressLine1: string; city: string; state: string; postalCode: string };
  items: Array<{ lotNumber: string; name: string; era: string; conditionGrade: string; imageUrl: string; priceInr: number }>;
  subtotalInr: number;
  shippingInr: number;
  totalInr: number;
  createdAt: string;
}

export const GRADE_META: Record<string, { label: string; color: string; bg: string; desc: string }> = {
  DS: { label: "DS · Deadstock", color: "#36593b", bg: "#e6efe7", desc: "Unworn archival condition (97–100%)" },
  A: { label: "A · Mint Vintage", color: "#2b4b72", bg: "#e5ecf4", desc: "Crisp fabric, near-zero wear (90–96%)" },
  "B+": { label: "B+ · Light Fade", color: "#a16e11", bg: "#f9eed8", desc: "Honest soft fade, zero holes (82–89%)" },
  B: { label: "B · True Patina", color: "#b93125", bg: "#f7e2e0", desc: "Collectors' wear & repair charm (70–81%)" },
};

export function formatMmSs(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}
