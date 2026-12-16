import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';

const BIN_PATH = fileURLToPath(new URL('../bin/usps-mail-mcp.mjs', import.meta.url));

test('manifests are valid JSON and meet Official MCP Registry constraints', () => {
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  const srv = JSON.parse(readFileSync(new URL('../server.json', import.meta.url), 'utf8'));
  assert.equal(pkg.name, 'usps-mail-mcp');
  assert.equal(pkg.mcpName, srv.name);
  assert.ok(srv.title.length <= 100);
  assert.ok(srv.description.length <= 100);
  assert.equal(srv.remotes[0].url, 'https://mcpmails.com/mcp/physical');
});

test('stdio bridge forwards JSON-RPC requests and preserves guestToken across calls', async () => {
  const seenHeaders = [];
  const mockServer = http.createServer((req, res) => {
    seenHeaders.push(req.headers);
    let body = '';
    req.on('data', (c) => { body += c; });
    req.on('end', () => {
      const rpc = JSON.parse(body);
      res.writeHead(200, { 'content-type': 'application/json' });
      if (rpc.method === 'initialize') {
        res.end(JSON.stringify({ jsonrpc: '2.0', id: rpc.id, result: { protocolVersion: '2025-03-26', serverInfo: { name: 'usps-mail-mcp', version: '1.0.0' } } }));
      } else {
        res.end(JSON.stringify({
          jsonrpc: '2.0',
          id: rpc.id,
          result: {
            content: [{ type: 'text', text: '{"ok":true}' }],
            structuredContent: { ok: true, guestToken: 'guest_0123456789abcdef0123456789abcdef' },
          },
        }));
      }
    });
  });

  await new Promise((resolve) => mockServer.listen(0, '127.0.0.1', resolve));
  const { port } = mockServer.address();

  try {
    const child = spawn(process.execPath, [BIN_PATH, '--url', `http://127.0.0.1:${port}/mcp/physical`], {
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    const outputs = [];
    child.stdout.setEncoding('utf8');
    child.stdout.on('data', (chunk) => {
      for (const line of chunk.split('\n')) {
        if (line.trim()) outputs.push(JSON.parse(line));
      }
    });

    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} }) + '\n');
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'physical_create_handwritten_letter', arguments: {} } }) + '\n');
    await new Promise((r) => setTimeout(r, 250));
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 3, method: 'tools/list', params: {} }) + '\n');
    await new Promise((r) => setTimeout(r, 250));
    child.stdin.end();
    await new Promise((resolve) => child.on('close', resolve));

    assert.equal(outputs.length, 3);
    assert.equal(outputs[0].result.serverInfo.name, 'usps-mail-mcp');
    assert.equal(outputs[1].result.structuredContent.ok, true);
    assert.equal(seenHeaders[2]['x-guest-token'], 'guest_0123456789abcdef0123456789abcdef');
  } finally {
    mockServer.close();
  }
});
