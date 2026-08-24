#!/usr/bin/env node
/**
 * dsh-starstack — MCP stdio server for starstack.store (IPFS 一键发布).
 * Zero-dependency, NDJSON JSON-RPC 2.0 over stdin/stdout.
 */
import { createInterface } from 'node:readline';
import { readFile } from 'node:fs/promises';
import { basename } from 'node:path';

const VERSION = '0.1.0';
const BASE = (process.env.STARSTACK_BASE_URL || 'https://starstack.store').replace(/\/+$/, '');

async function api(method, path, body, headers = {}) {
  const res = await fetch(BASE + path, { method, headers, body });
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = { raw: text }; }
  if (!res.ok) {
    const msg = (data && (data.error?.message || data.error)) || `HTTP ${res.status}`;
    throw new Error(`starstack.store ${method} ${path} failed: ${typeof msg === 'string' ? msg : JSON.stringify(msg)}`);
  }
  return data;
}

const TOOLS = [
  {
    name: 'ipfs_upload',
    description: '把一个本地文件上传到 IPFS（经 starstack.store），返回内容 CID 与可访问的 gateway URL',
    inputSchema: {
      type: 'object',
      properties: {
        file_path: { type: 'string', description: '本地文件的绝对路径' },
      },
      required: ['file_path'],
    },
  },
  {
    name: 'ipfs_pins',
    description: '列出当前 pin 住的 IPFS 内容',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'ipfs_health',
    description: '查看 starstack.store 的 IPFS 节点健康状态',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'cluster_peers',
    description: '查看 IPFS Cluster 集群节点列表',
    inputSchema: { type: 'object', properties: {} },
  },
];

async function callTool(name, args) {
  switch (name) {
    case 'ipfs_upload': {
      const filePath = String(args.file_path || '');
      if (!filePath) throw new Error('file_path is required');
      const content = await readFile(filePath);
      const form = new FormData();
      form.append('file', new Blob([content]), basename(filePath));
      const out = await api('POST', '/api/ipfs-upload', form);
      // Normalize a gateway URL into the response text for convenience.
      let cid;
      if (out && typeof out === 'object') cid = out.cid || out.Cid || out.Hash || out.hash;
      const gateway = cid ? `https://ipfs.io/ipfs/${cid}` : undefined;
      return JSON.stringify(gateway ? { ...out, gateway_url: gateway } : out, null, 2);
    }
    case 'ipfs_pins':
      return await api('GET', '/api/pins');
    case 'ipfs_health':
      return await api('GET', '/api/ipfs-health');
    case 'cluster_peers':
      return await api('GET', '/api/cluster/peers');
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

// ---- MCP JSON-RPC over stdio (newline-delimited JSON) ----

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + '\n');
}

async function handleMessage(msg) {
  const { method, id, params } = msg;
  if (id === undefined || id === null) return null;

  const result = (r) => ({ jsonrpc: '2.0', id, result: r });
  const error = (code, message) => ({ jsonrpc: '2.0', id, error: { code, message } });

  try {
    switch (method) {
      case 'initialize':
        return result({
          protocolVersion: params?.protocolVersion ?? '2024-11-05',
          capabilities: { tools: {} },
          serverInfo: { name: 'dsh-starstack', version: VERSION },
        });
      case 'ping':
        return result({});
      case 'tools/list':
        return result({ tools: TOOLS });
      case 'tools/call': {
        const name = params?.name;
        const toolArgs = params?.arguments ?? {};
        try {
          const out = await callTool(name, toolArgs);
          const text = typeof out === 'string' ? out : JSON.stringify(out, null, 2);
          return result({ content: [{ type: 'text', text }], isError: false });
        } catch (e) {
          return result({ content: [{ type: 'text', text: String(e.message || e) }], isError: true });
        }
      }
      default:
        return error(-32601, `Method not found: ${method}`);
    }
  } catch (e) {
    return error(-32603, String(e.message || e));
  }
}

let inFlight = 0;
let stdinClosed = false;
function maybeExit() {
  if (stdinClosed && inFlight === 0) process.exit(0);
}

const rl = createInterface({ input: process.stdin, terminal: false });
rl.on('line', (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let msg;
  try { msg = JSON.parse(trimmed); } catch { return; }
  inFlight++;
  handleMessage(msg)
    .then((out) => { if (out) send(out); })
    .catch(() => {})
    .finally(() => { inFlight--; maybeExit(); });
});
rl.on('close', () => { stdinClosed = true; maybeExit(); });
process.on('SIGINT', () => process.exit(0));
process.on('SIGTERM', () => process.exit(0));
