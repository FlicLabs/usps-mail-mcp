---
name: usps-physical-mail
description: >-
  Get free USPS quotes and PDF proofs. Pay with Stripe or USDC on Base to send mail.
license: MIT
compatibility: Works with any MCP client supporting Streamable HTTP or Node.js 18+ stdio (Claude Code, Claude Desktop, ChatGPT, Cursor, Codex, Windsurf, Cline, Zed, VS Code, Antigravity, OpenClaw).
metadata:
  author: FlicLabs
  version: "1.5.0"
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

Use `/mcp` for postal mail and email or `/mcp/physical` for postal mail only. Guests can get quotes and proofs. Adding `?profile=full` lists more tools without granting permissions. Keep agent keys, guest tokens, postal addresses, proof links and signatures private.

Free checks cover U.S. address format only. Signed-in physical mail subscribers get 25 deliverability checks per calendar month, then format checks only.

Before checkout, get the user’s approval to mail this proof to this recipient at the quoted total. Call `physical_create_checkout` with `mailpieceId` or `campaignId`.

For Stripe, set `paymentRail` to `stripe`. Give the user the checkout link. Paying releases the order for mailing.

Base payments are public. Automatic x402 settlement is unavailable. Use a wallet that can sign messages. Exchange withdrawals won’t work.

1. Set `paymentRail` to `x402` to get an invoice.
2. Send the exact invoiced USDC amount to the invoice address on Base.
3. Replace `{txHash}` in `authorization.message` with the lowercase transaction hash. Sign that exact text with `personal_sign` from the sending wallet.
4. Repeat the same `x402` checkout call, adding `txHash` and `payerSignature` to verify payment and send mail.

If verification fails, check the order and transfer status. Don’t send another payment if the first is pending or confirmed.
