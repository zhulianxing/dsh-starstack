# dsh-starstack

[DSH](https://github.com/deepseek-ai/deepseek-harness) plugin exposing [starstack.store](https://starstack.store) (one-click IPFS publishing) as MCP tools. No authentication required; zero dependencies.

## Tools

| Tool | Description |
| --- | --- |
| `ipfs_upload(file_path)` | Upload a local file to IPFS; returns the CID and a gateway URL |
| `ipfs_pins()` | List pinned content |
| `ipfs_health()` | IPFS node health status |
| `cluster_peers()` | IPFS Cluster peer list |

## Install

```bash
npx @deepseek-ai/dsh plugin --profile web add github:zhulianxing/dsh-starstack
```

## Configuration

No auth needed. Optional:

- `STARSTACK_BASE_URL` — override the API base (default `https://starstack.store`)

## License

MIT
