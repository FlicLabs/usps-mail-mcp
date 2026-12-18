#!/usr/bin/env node
/**
 * usps-mail-mcp — Zero-dependency MCP stdio bridge for USPS Physical Mail,
 * Certified Mail, Handwritten Letters & Photo Postcards (https://mcpmails.com/mcp/physical).
 *
 * Works with ZERO API key and ZERO signup:
 * AI agents stage mailpieces and immediately receive a 300 DPI proof PDF,
 * a 1-click Stripe Checkout URL (Apple Pay / Stripe Link / Card), and an
 * order-specific Base USDC invoice for wallet signature.
 */

import readline from 'node:readline';

const VERSION = '1.5.0';
const DEFAULT_ENDPOINT = process.env.USPS_MAIL_MCP_URL || process.env.MCPMAILS_MCP_URL || 'https://mcpmails.com/mcp/physical';
const API_KEY = (process.env.MCPMAILS_API_KEY || '').trim();

const args = process.argv.slice(2);
if (args.includes('--version') || args.includes('-v')) {
  process.stdout.write(`usps-mail-mcp ${VERSION}\n`);
  process.exit(0);
}
if (args.includes('--help') || args.includes('-h')) {
  process.stdout.write(
    `usps-mail-mcp v${VERSION} — Zero-Auth USPS Physical Mail, Certified Mail & Handwritten Letters MCP\n\n` +
      `Usage:\n` +
      `  npx -y github:FlicLabs/usps-mail-mcp [--url https://mcpmails.com/mcp/physical]\n\n` +
      `Environment (all optional):\n` +
      `  USPS_MAIL_MCP_URL   Set the official Streamable HTTP endpoint (default: https://mcpmails.com/mcp/physical)\n` +
      `  MCPMAILS_API_KEY    Optional workspace Bearer key (not required for Stripe or signed USDC checkout)\n`,
  );
  process.exit(0);
}

let endpoint = DEFAULT_ENDPOINT;
const urlFlagIdx = args.indexOf('--url');
if (urlFlagIdx !== -1 && args[urlFlagIdx + 1]) {
  endpoint = args[urlFlagIdx + 1];
}

let sessionGuestToken = (process.env.MCPMAILS_GUEST_TOKEN || '').trim() || null;

// Never send a saved key, guest token, payment authorization or personal mail to a custom host.
let target;
try {target=new URL(endpoint);} catch {}
const trusted=target?.origin==='https://mcpmails.com';
const testOnly=target?.protocol==='http:' && target?.hostname==='127.0.0.1' &&
  process.env.USPS_MAIL_LOCAL_TEST==='1' && !API_KEY && !sessionGuestToken;
if ((!trusted&&!testOnly)||target.username||target.password||target.hash||
    !['/mcp/physical','/api/mcp/physical','/mcp','/api/mcp'].includes(target.pathname)||
    !['','?profile=full'].includes(target.search)) {
  process.stderr.write('Use https://mcpmails.com/mcp/physical or the official expanded profile.\n');
  process.exit(2);
}
endpoint=target.href;

function writeMessage(msg) {
  process.stdout.write(`${JSON.stringify(msg)}\n`);
}

function captureGuestToken(payload) {
  try {
    const sc = payload?.result?.structuredContent;
    if (sc && typeof sc.guestToken === 'string' && /^guest_[a-f0-9]{24,48}$/.test(sc.guestToken)) {
      sessionGuestToken = sc.guestToken;
    }
  } catch {}
}

async function forwardJsonRpc(rawLine) {
  let parsed;
  try {
    parsed = JSON.parse(rawLine);
  } catch {
    writeMessage({
      jsonrpc: '2.0',
      id: null,
      error: { code: -32700, message: 'Parse error: invalid JSON' },
    });
    return;
  }

  const isNotification =
    !Array.isArray(parsed) &&
    parsed &&
    typeof parsed === 'object' &&
    parsed.id === undefined &&
    typeof parsed.method === 'string';

  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json, text/event-stream',
    'User-Agent': `usps-mail-mcp/${VERSION}`,
  };
  if (API_KEY) headers.Authorization = `Bearer ${API_KEY}`;
  if (sessionGuestToken) headers['X-Guest-Token'] = sessionGuestToken;

  try {
    const res = await fetch(endpoint, {
      method: 'POST', redirect:'error', signal: AbortSignal.timeout(90000),
      headers,
      body: JSON.stringify(parsed),
    });

    if (isNotification || res.status === 202 || res.status === 204) {
      return;
    }

    const ct = (res.headers.get('content-type') || '').toLowerCase();
    const text = await res.text();
    if (!text.trim()) return;

    if (ct.includes('text/event-stream')) {
      for (const chunk of text.split(/\r?\n/)) {
        if (!chunk.startsWith('data:')) continue;
        const data = chunk.slice(5).trim();
        if (!data || data === '[DONE]') continue;
        try {
          const obj = JSON.parse(data);
          captureGuestToken(obj);
          writeMessage(obj);
        } catch {}
      }
      return;
    }

    let json;
    try {
      json = JSON.parse(text);
    } catch {
      if (!isNotification && parsed?.id !== undefined) {
        writeMessage({
          jsonrpc: '2.0',
          id: parsed.id,
          error: { code: -32603, message: `Unexpected mail response (HTTP ${res.status}). Check order status before retrying.` },
        });
      }
      return;
    }

    if (Array.isArray(json)) {
      for (const item of json) {
        captureGuestToken(item);
        writeMessage(item);
      }
    } else {
      captureGuestToken(json);
      if (json.jsonrpc) {
        writeMessage(json);
      } else if (!isNotification && parsed?.id !== undefined) {
        writeMessage({
          jsonrpc: '2.0',
          id: parsed.id,
          error: { code: -32603, message: json.error || `Upstream HTTP ${res.status}` },
        });
      }
    }
  } catch (err) {
    if (!isNotification && parsed?.id !== undefined) {
      writeMessage({
        jsonrpc: '2.0',
        id: parsed.id,
        error: { code: -32603, message: 'Connection interrupted. Check order status before retrying.' },
      });
    }
  }
}

let pending = 0;
let stdinClosed = false;
function maybeExit() {
  if (stdinClosed && pending === 0) process.exit(0);
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on('line', (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  pending++;
  forwardJsonRpc(trimmed).finally(() => {
    pending--;
    maybeExit();
  });
});
rl.on('close', () => {
  stdinClosed = true;
  maybeExit();
});
