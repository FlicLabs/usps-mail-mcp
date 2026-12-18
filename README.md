# USPS Physical Mail, Certified Mail & Handwritten Letters MCP (`usps-mail-mcp`)

[![MCP Registry](https://img.shields.io/badge/MCP%20Registry-usps--certified--handwritten--postcards-2563eb)](https://registry.modelcontextprotocol.io/v0/servers?search=com.mcpmails) [![USPS Connector on Glama](https://glama.ai/mcp/connectors/com.mcpmails/usps-certified-handwritten-postcards/badges/score.svg)](https://glama.ai/mcp/connectors/com.mcpmails/usps-certified-handwritten-postcards) [![MCPMails Directory](https://mcpmails.com/directory/badge/usps-physical-mail-certified-handwritten-letters-mcp.svg)](https://mcpmails.com/directory/usps-physical-mail-certified-handwritten-letters-mcp)

Get free USPS quotes and PDF proofs. Pay with Stripe or USDC on Base to send mail.

Use `/mcp` for postal mail and email or `/mcp/physical` for postal mail only. Guests can get quotes and proofs. Adding `?profile=full` lists more tools without granting permissions. Keep agent keys, guest tokens, postal addresses, proof links and signatures private.

[Review prices and proofs](https://mcpmails.com/physical) · [Service documentation](https://mcpmails.com/docs#x402)

## Approve and send an order

Before checkout, get the user’s approval to mail this proof to this recipient at the quoted total. Call `physical_create_checkout` with `mailpieceId` or `campaignId`.

For Stripe, set `paymentRail` to `stripe`. Give the user the checkout link. Paying releases the order for mailing.

Base payments are public. Automatic x402 settlement is unavailable. Use a wallet that can sign messages. Exchange withdrawals won’t work.

1. Set `paymentRail` to `x402` to get an invoice.
2. Send the exact invoiced USDC amount to the invoice address on Base.
3. Replace `{txHash}` in `authorization.message` with the lowercase transaction hash. Sign that exact text with `personal_sign` from the sending wallet.
4. Repeat the same `x402` checkout call, adding `txHash` and `payerSignature` to verify payment and send mail.

If verification fails, check the order and transfer status. Don’t send another payment if the first is pending or confirmed.

Free checks cover U.S. address format only. Signed-in physical mail subscribers get 25 deliverability checks per calendar month, then format checks only.

## Published All-In Pricing (July 12, 2026 USPS Rates Included)

Pay per order or choose an optional membership. Check the live quote before checkout.

| USPS Format | Details | All-In Price | With Subtle Watermark (−25%) |
| --- | --- | ---: | ---: |
| **4" × 6" Photo Postcard** | Full-bleed 14pt gloss/matte cover | **$1.99** | **$1.49** |
| **6" × 9" / 6" × 11" Postcard** | Oversized 14pt full-bleed postcard | **$2.49–$2.99** | **$1.87–$2.24** |
| **8.5" × 11" First-Class Letter** | 24 lb bond, #10 double-window envelope | **$2.49** | **$1.87** |
| **8.5" × 11" Handwritten Letter** | Natural AI-varied handwriting strokes (8 styles, 5 ink colors), **windowless envelope**, handwritten-style addressing, **real USPS Forever stamp** | **$5.99** | **$4.49** |
| **USPS Certified Mail + ERR** | Certified Mail green barcode + **Electronic Return Receipt PDF** + IMb tracking | **$12.99** | **$12.05** |
| **Bi-Fold / Tri-Fold Self-Mailer** | 80 lb matte wafer-tabbed self-mailer | **$2.99** | **$2.24** |
| **USPS EDDM Saturation Drop** | Live USPS GIS carrier-route lookup + 14pt flat print + PS Form 3587-B slips | **$0.55–$0.79/pc** | — |

### Optional Prepaid Packs & Auto-Refill Memberships (Save up to 37%)
- **10-Handwritten Letter Pack:** `$49.99` (`$5.00/letter`) · **25-Handwritten Pack:** `$109.99` (`$4.40/letter`)
- **3-Certified Pack:** `$36.99` (`$12.33/letter`) · **5-Certified Pack:** `$59.99` (`$12.00/letter`) · **7-Letter Pack:** `$13.99` (`$2.00/letter`)
- **Physical Mail Pro (`$29/mo` or `$279/yr`):** 4 Handwritten Letters + 5 First-Class Letters + 5 Photo Postcards every month (12-mo rollover)
- **Physical Mail Agency (`$79/mo` or `$749/yr`):** 10 Handwritten Letters + 2 Certified Mail + Return Receipt + 10 Photo Postcards every month

---

## Instant Setup (Zero API Key Required)

### Claude Code
```bash
claude mcp add --transport http usps-mail https://mcpmails.com/mcp/physical
```

### Claude Desktop (`claude_desktop_config.json`)
```json
{
  "mcpServers": {
    "usps-mail": {
      "command": "npx",
      "args": ["-y", "github:FlicLabs/usps-mail-mcp"]
    }
  }
}
```

### Cursor (`.cursor/mcp.json`)
```json
{
  "mcpServers": {
    "usps-mail": {
      "url": "https://mcpmails.com/mcp/physical"
    }
  }
}
```

### OpenAI Codex CLI (`~/.codex/config.toml`)
```toml
[mcp_servers.usps-mail]
url = "https://mcpmails.com/mcp/physical"
```

### VS Code / GitHub Copilot (`.vscode/mcp.json`)
```json
{
  "servers": {
    "usps-mail": {
      "type": "http",
      "url": "https://mcpmails.com/mcp/physical"
    }
  }
}
```

### Windsurf / Cline / Roo Code / Zed / OpenCode / Antigravity
Use either the remote Streamable HTTP endpoint `https://mcpmails.com/mcp/physical` or the zero-dependency stdio command `npx -y github:FlicLabs/usps-mail-mcp`.

### Install Agent Skill (`skills.sh` / Claude Code / Codex / OpenClaw)
```bash
npx skills add FlicLabs/usps-mail-mcp
```

---

## Physical mail tools

The default endpoint lists 9 core tools. For these 19 tools, connect to `https://mcpmails.com/mcp/physical?profile=full`.

| Tool | Auth Required | What It Does |
| --- | --- | --- |
| `physical_list_products` | None | List all 12 USPS formats, specs, handwriting styles/inks, and 2026 postage rates |
| `physical_list_handwriting_styles` | None | List 8 curated handwriting styles & 5 ink colors (`blue`, `black`, `green`, `purple`, `red`) |
| `physical_list_credit_packs` | None | List all prepaid credit packs (Handwritten, Certified, Letter, Postcard) and Monthly/Annual Mail Pro & Agency memberships |
| `physical_estimate_postage` | None | Itemized USPS postage, print production, Certified Mail fees, weight, and bulk discounts |
| `physical_estimate_route` | None | Great-circle miles, USPS DMM Zone (1–8), nearest print hub, and delivery window |
| `physical_verify_address` | None | Free checks cover U.S. address format only. Signed-in physical mail subscribers get 25 deliverability checks per calendar month, then format checks only. |
| `physical_list_templates` | None | Built-in Certified Notice, Executive Letter, Handwritten Thank-You, VIP Outreach & Postcard templates |
| `physical_create_handwritten_letter` | None | Stage an 8.5×11 Handwritten Letter ($5.99) → returns 300 DPI proof + 1-click Stripe URL + signed Base USDC invoice |
| `physical_create_letter` | None | Stage Standard ($2.49), Legal, or Certified Mail ($12.99) → returns proof + Stripe URL + signed Base USDC invoice |
| `physical_create_postcard` | None | Stage 4×6 ($1.99 / $1.49), 6×9, or 6×11 full-bleed postcard → returns proof + Stripe URL + signed Base USDC invoice |
| `physical_create_self_mailer` | None | Stage bi-fold or tri-fold self-mailer → returns proof + Stripe URL + signed Base USDC invoice |
| `physical_lookup_eddm_routes` | None | Query official USPS GIS carrier routes (ZIP_CRID, residential counts, median income) |
| `physical_create_eddm_plan` | None | Plan EDDM drop + tear-off PS Form 3587-B facing slips PDF → returns Stripe URL + signed Base USDC invoice |
| `physical_create_checkout` | None | Generate a fresh Stripe Checkout URL for an existing staged mailpiece or campaign |
| `physical_create_pack_checkout` | None | Generate a 1-click Stripe Checkout URL for any prepaid pack or Monthly/Annual Physical Mail Membership |
| `physical_create_crypto_payment` | None | Get the Base USDC invoice and the message to sign. |
| `physical_settle_crypto_payment` | None | Submit `txHash` and `payerSignature` to verify payment and send mail. |
| `physical_check_voucher` | None | Check balance on a `$5` Agent Mail Voucher code |
| `physical_send_with_voucher` | None | Redeem a voucher code to print & dispatch immediately with zero card prompt |

---

## Example Prompts

- *"Mail a handwritten thank-you letter in cursive blue ink to Jane Doe, 185 Berry St, San Francisco, CA 94107 saying thank you for meeting yesterday."*
- *"Send a USPS Certified Mail letter with Electronic Return Receipt to Equifax Information Services disputing account #12345."*
- *"Find the highest-income residential USPS EDDM carrier routes in 90068 and estimate a 1,000-home drop."*

---

## Security & Safety

- Get approval before sending mail or using credits. Keep proof links, tokens and signatures private.
- **Zero dependencies:** The local `usps-mail-mcp` CLI uses only Node.js built-in `fetch` and `readline`.
- **Privacy & Disclosure:** See [SECURITY.md](./SECURITY.md) and https://mcpmails.com/privacy.

## Links

- **Live Web Studio (Zero Login):** https://mcpmails.com/physical
- **Direct Streamable HTTP Endpoint:** `https://mcpmails.com/mcp/physical`
- **Full MCPMails Platform (Email + Physical Mail):** https://github.com/FlicLabs/mcpmails-mcp
- **License:** MIT