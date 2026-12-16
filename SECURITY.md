# Security Policy

## Reporting a Vulnerability

Please report any security vulnerabilities privately to **security@mcpmails.com** (or **hello@mcpmails.com**).

We will acknowledge receipt within 48 hours and coordinate a fix before public disclosure.

## Payment & Execution Guardrails

- Unauthenticated calls to `https://mcpmails.com/mcp/physical` can only stage drafts and generate Stripe Checkout URLs or HTTP x402 Base Mainnet USDC invoices — they can never print or mail physical USPS pieces without verified payment.
- No payment card data ever passes through the MCP server or local stdio bridge; card/Apple Pay/Link settlements happen directly on Stripe Checkout (`checkout.stripe.com`).
- Optional `MCPMAILS_API_KEY` credentials are sent exclusively to the configured HTTPS MCPMails endpoint via the `Authorization: Bearer` header.
