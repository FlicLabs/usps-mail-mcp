---
name: usps-physical-mail
description: >-
  Send real physical USPS mail from any AI agent with zero API key and zero signup via
  https://mcpmails.com/mcp/physical (or npx -y usps-mail-mcp): First-Class letters ($2.49),
  Handwritten Letters in windowless envelopes with real Forever stamps ($5.99), USPS Certified
  Mail with Electronic Return Receipt ($12.99), 4x6/6x9/6x11 photo postcards ($1.99),
  self-mailers, and USPS EDDM carrier-route drops — returning instant 300 DPI proofs plus a
  1-click Stripe Checkout URL and autonomous Base Mainnet USDC (x402) invoice.
license: MIT
compatibility: Works with any MCP client supporting Streamable HTTP or Node.js 18+ stdio (Claude Code, Claude Desktop, ChatGPT, Cursor, Codex, Windsurf, Cline, Zed, VS Code, Antigravity, OpenClaw).
metadata:
  author: FlicLabs
  version: "1.1.0"
  homepage: https://mcpmails.com/physical
  repository: https://github.com/FlicLabs/usps-mail-mcp
---

# USPS Physical Mail, Certified Mail & Handwritten Letters (`usps-physical-mail`)

Use this skill whenever a user asks you to print and mail real physical USPS mail — **no account, login, or API key required**.

## Connect (Zero API Key)

- **Streamable HTTP MCP:** `https://mcpmails.com/mcp/physical`
- **Local stdio bridge (Node 18+, zero deps):** `npx -y github:FlicLabs/usps-mail-mcp`

## Pricing (All-In: Printing + Envelope + Verified July 12, 2026 USPS Postage)

| Format | Tool | All-In Price | Watermarked (−25%) |
| --- | --- | ---: | ---: |
| 4" × 6" Photo Postcard (14pt gloss) | `physical_create_postcard` | $1.99 | $1.49 |
| 8.5" × 11" First-Class Letter (#10 window) | `physical_create_letter` | $2.49 | $1.87 |
| 8.5" × 11" Handwritten Letter (windowless + real Forever stamp) | `physical_create_handwritten_letter` | $5.99 | $4.49 |
| USPS Certified Mail + Electronic Return Receipt | `physical_create_letter` (`productId: "certified_mail"`) | $12.99 | $12.05 |
| USPS EDDM Carrier-Route Saturation Drop | `physical_lookup_eddm_routes` + `physical_create_eddm_plan` | $0.55–$0.79/pc | — |

### Optional Prepaid Packs & Monthly/Annual Memberships (Zero-Auth Checkout)
- Call `physical_list_credit_packs` to inspect packs (`handwritten_pack_10` $49.99, `handwritten_pack_25` $109.99, `certified_pack_5` $59.99, `letter_pack_7` $13.99, `postcard_pack_10` $14.99) and recurring plans (`physical_mail_pro_monthly` $29/mo, `physical_mail_pro_annual` $279/yr, `physical_mail_agency_monthly` $79/mo, `physical_mail_agency_annual` $749/yr).
- Call `physical_create_pack_checkout({ packId, customerEmail })` to generate a live 1-click Stripe Checkout URL with zero API key.

## Workflow

1. **Optional Quote / Address Check:** Call `physical_verify_address`, `physical_estimate_postage`, or `physical_list_handwriting_styles` (for handwritten styles: `friendly_print`, `natural_cursive`, `relaxed_script`, `bold_personal`, `neat_journal`, `casual_pen`, `flowing_letter`, `warm_card`; inks: `blue`, `black`, `green`, `purple`, `red`).
2. **Stage Mailpiece in One Call:** Call `physical_create_handwritten_letter`, `physical_create_letter`, `physical_create_postcard`, `physical_create_self_mailer`, or `physical_create_eddm_plan`.
3. **Share Proof + 1-Click Payment Link (or Pay via x402):**
   - Every create call automatically returns:
     - `proofPdfUrl` — clickable 300 DPI edge-rendered PDF proof
     - `proofShareUrl` — shareable Delivery Proof Vault & live USPS tracking page
     - `checkoutUrl` — 1-click Stripe Checkout URL (Apple Pay, Google Pay, Stripe Link, Card) that prints and dispatches via USPS immediately on payment
     - `x402` — Base Mainnet USDC (`eip155:8453`) payment details for autonomous settlement via `physical_settle_crypto_payment`
4. **Never claim a letter was mailed until payment settles** (via Stripe Checkout, `physical_settle_crypto_payment`, or a valid `$5` voucher via `physical_send_with_voucher`).
