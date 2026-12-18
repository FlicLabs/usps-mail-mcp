# Security Policy

## Reporting a Vulnerability

Please report any security vulnerabilities privately to **security@mcpmails.com** (or **hello@mcpmails.com**).

We will acknowledge receipt within 48 hours and coordinate a fix before public disclosure.

## Payment & Execution Guardrails

- Use `/mcp` for postal mail and email or `/mcp/physical` for postal mail only. Guests can get quotes and proofs. Adding `?profile=full` lists more tools without granting permissions. Keep agent keys, guest tokens, postal addresses, proof links and signatures private.
- Pay on the Stripe checkout page. Direct Base USDC orders require the sending wallet’s signature.
- The local bridge sends `MCPMAILS_API_KEY` and saved guest tokens only to `https://mcpmails.com`. It rejects redirects.
