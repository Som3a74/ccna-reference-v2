# AGENTS.md — CCNA Reference Hub (`مرجع CCNA 200-301 العربي`)

This file is the authoritative project handoff and rulebook for AI coding agents working on **CCNA Reference Hub**. Read this before making any changes.

---

## 1. Non-Negotiable Rules

1. **Accuracy over speed**: Never invent RFC numbers, IEEE/ITU clause numbers, section numbers, Cisco IOS command syntax, or quotes. If unverified, write `TODO(verify)` and keep page `status: draft`.
2. **Tier 1 citation requirement**: Every page and data entry must cite sources. Only **Tier 1** sources can mark a page `status: verified`:
   - **Tier 1 whitelist**: `cisco.com` (official exam topics PDF, IOS XE config guides/command references, Cisco Learning Network/NetAcad), `rfc-editor.org` (always check obsoleted-by status, e.g., RFC 9293 obsoletes RFC 793; RFC 9568 obsoletes RFC 5798), `ieee.org` / `ieee802.org` (cite number and clause only), `itu.int` (ITU-T X.200), `iana.org`.
   - **Tier 2** (cross-check only, never sufficient for `verified`): Cisco Press OCG, Jeremy's IT Lab, NetworkLessons.
3. **Original Arabic explanations**: Never copy from books or courses. Write clear, simple Arabic explanations only — there is **no English version** of any page and **no language switcher**.
4. **English technical terms everywhere**: Keep all technical terms in English inside Arabic sentences (`Encapsulation`, `VLAN`, `OSPF`, `PDU`, `Trunk`, `Router`, `Switch`...) using `<Term id="..." />` or `<bdi dir="ltr">...</bdi>`. **Never transliterate technical terms into Arabic letters** (no راوتر، سويتش، ترانك، فيلان، باكيت، سبنت).
5. **Code & CLI blocks**: Always `dir="ltr"`.
6. **Visuals**: All diagrams, icons, and animations are our own SVG/React components using `--ccna-*` CSS variables so both light and dark themes work. Never embed third-party images.
7. **TypeScript strictness**: Never use `any` or `@ts-ignore`. Follow Feature-Based Architecture (`src/features/<feature>/`).

---

## 2. Tech Stack & Deployment

- **Framework**: Astro `6.4.8` + Starlight `0.38.5` + `@astrojs/react` `5.0.7` + React `19` + Framer Motion (`framer-motion`) + TypeScript strict + Zod + Vitest + Pagefind (`ar` index).
  - *Note*: Local machine runs Node `v22.17.0` (Astro 7.x requires `>=22.23.4`).
- **Locale & Theme**: Single root locale (`lang: 'ar'`, `dir: 'rtl'`), self-hosted `IBM Plex Sans Arabic` + `IBM Plex Mono`, built-in Starlight light/dark theme toggle synced with `<meta name="color-scheme" content="light dark">`.
- **Offline PWA**: `public/site.webmanifest`, `public/sw.js` (offline-first cache for pages, `_astro/`, `pagefind/`, fonts), `public/favicon.svg`, `public/icons/icon-192.png` & `icon-512.png`, and an Arabic **"تثبيت التطبيق للعمل بدون إنترنت"** install button in `src/components/starlight/Sidebar.astro`.
- **Deployment**: GitHub Pages via `.github/workflows/ci-deploy.yml` supporting both root (`/`) and subpath (`BASE_PATH=/<repo>`) builds.

---

## 3. Data Files & Enforced Schemas

- **`src/content.config.ts`**: Enforces `examTopics`, `examVersions` (`v1.1` / `v2.0`), `status` (`draft | reviewed | verified`), `lastVerified` (`YYYY-MM-DD`), and `sources`. Build fails if a `verified` page lacks a Tier 1 source or contains `TODO(verify)`.
- **`src/data/topics.yaml`**: Official Cisco CCNA 200-301 v1.1 blueprint (6 domains, **53 topics**, total weight `100%`) + v2.0 (live February 3, 2027) 5-domain overview. Generates the Starlight sidebar via `src/features/data/loadTopics.ts`. Every topic has a **unique** `slug` (enforced by Vitest).
- **`src/data/glossary.yaml`**: Single source of truth for `<Term id="..." />` (`src/features/glossary/components/Term.astro`) and `/glossary/`. Build fails on unknown term IDs.
- **`src/data/animations/*.json`**: Data-driven animations rendered by the generic `<PacketPlayer>` (`src/features/packet-player/components/PacketPlayer.tsx`).

---

## 4. Current Project Status (Phases 0–5 Complete)

- **60 MDX pages / 61 static HTML routes built** (all **53/53** CCNA 200-301 v1.1 topics have dedicated, unique, Tier-1-verified pages).
- **17 interactive React/SVG components** across `src/features/`:
  - `OsiExplorer` (7 OSI layers, TCP/IP RFC 1122 mapping, Same-layer & Adjacent-layer SVG)
  - `PacketPlayer` (11-step layered Host A → Switch → Router → Host B Encapsulation/De-encapsulation)
  - `TcpExchangeVisualizer` (3-Way Handshake & 4-Way Teardown with Seq/Ack & states)
  - `NetworkServicesVisualizer` (ARP, DHCP DORA, DNS)
  - `SubnetCalculator` (IPv4 CIDR/VLSM + 32-bit binary view + unit tests)
  - `Ipv6Toolbox` (RFC 5952 compressor/classifier + Modified EUI-64 + unit tests)
  - `MacLearningSimulator`, `VlanTrunkVisualizer`, `LacpNegotiationSim`, `StpElectionVisualizer` (+ unit tests), `OspfVisualizer` (+ unit tests), `LongestPrefixMatcher` (+ unit tests), `HsrpFailoverSim`, `SyslogSeverityExplorer`, `NatAclVisualizer` (+ unit tests), `L2SecuritySim`, `RestJsonExplorer`.
- **Unit tests**: 8 Vitest suites / 30 tests passing.
- **CI Quality Gates (`scripts/verify-content-gates.mjs`)**: Checks frontmatter, Tier 1 domain whitelist, `TODO(verify)` on verified pages, `lang="ar" dir="rtl"`, `color-scheme`, `<main>` landmark, no rendered language switcher, and internal links (supporting `BASE_PATH`).

---

## 5. Remaining `TODO(verify)` Items (Where to Continue Next)

1. **`src/content/docs/labs/cli-cheat-sheet.mdx` (`draft`)**: Execute all Cisco IOS XE commands on a live IOS XE image or simulator (CML / Packet Tracer), record the exact IOS XE version, then promote to `status: verified`.
2. **`src/content/docs/labs/campus-switching-routing-lab.mdx` (`draft`)**: Execute the full VLAN + Trunk + Router-on-a-Stick + OSPFv2 + PAT + ACL lab on a live IOS XE image/simulator, record exact IOS XE version & outputs, then promote to `status: verified`.
3. **`src/data/topics.yaml`**: Fill in per-subtopic `v2Mapping` IDs once cross-checked line-by-line against the official Cisco CCNA 200-301 v2.0 PDF (live February 3, 2027).

---

## 6. Verification Commands (Run Before Every Commit)

```powershell
npm run check         # Astro & strict TypeScript diagnostics
npm test              # Vitest schema, data integrity & calculator tests
npm run build         # Production static build + Pagefind Arabic index + sitemap
npm run verify:gates  # Citation, Tier-1 whitelist, RTL, A11y & internal link gates
```
