# EC-06 — VaultThrift (1-of-1 Vintage Archive)

Standalone full-stack portfolio project built with **Next.js 15**, **Java 21 / Spring Boot 3.4**, and **MongoDB**.

## Aesthetic & Signature UX
- **Identity:** Retro Archival Newsprint & Polaroid Vault (`#EFECE2` / `#F9F7F1`, `#161614` ink, `#B93125` crimson stamp, `#C98D1D` mustard tag, `#2B4B72` denim, `#36593B` deadstock olive, `Archivo Black` + `DM Sans` + `JetBrains Mono`).
- **Signature Features:**
  - **Atomic 1-of-1 Stock Locking (`10:00` countdown)** using MongoDB `findAndModify` so racing buyers can never double-book a single vintage lot (`409 LOCKED_BY_OTHER`).
  - **Condition Grading Filter & Visual Matrix** (`DS`, `A`, `B+`, `B`), era pills (`1970s–Y2K`), category, vault status, live search, and sort.
  - **Flat-Lay Measurement Card** (`IN` / `CM` toggle), flaw disclosure log, Crate Drawer checkout (`LOCKED → SOLD`), order lookup (`/orders`), and JWT Vault Lock Manager (`/admin`).
