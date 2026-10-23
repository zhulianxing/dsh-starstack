# StarStack MCP — IPFS One-Click Publishing

> Upload files to IPFS via MCP. Let your AI agent publish content to the decentralized web with a single tool call.

## What It Is

StarStack is an IPFS hosting platform with Chinese-optimized gateways. This MCP server gives AI agents 4 tools to upload, pin, and manage files on IPFS — no `ipfs daemon` required.

## Tools (4)

| Tool | What it does |
|---|---|
| `upload(file_path_or_url)` | Upload a local file or URL → returns CID |
| `pin(cid)` | Pin an existing CID to keep it hot |
| `list_files()` | List recently uploaded files with CID and size |
| `health_check()` | Check StarStack cluster node status |

## Quick Start

```bash
cd dsh-starstack
node mcp-server.js
```

```json
{
  "mcpServers": {
    "starstack": {
      "command": "node",
      "args": ["/absolute/path/to/mcp-server.js"],
      "env": {
        "STARSTACK_API_KEY": "ss_your_key"
      }
    }
  }
}
```

## Use Cases

- **Agent-published content**: "Upload this markdown file to IPFS and give me the CID"
- **Static site deploy**: Agent builds HTML → uploads entire folder → returns `ipfs://bafy...` URI
- **Decentralized backups**: Agent auto-pins critical files on schedule

## Pricing

> **Developer revenue share: 80% on MCPize**

| Plan | Price | Storage |
|---|---|---|
| Free | $0 | 50 MB total, 10 uploads/day |
| Pro | $7.99/mo | 20 GB, unlimited uploads |

---
**Requires**: Node 18+ (zero npm dependencies) | **Region**: Global (CN gateway optimized)
