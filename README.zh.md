# dsh-starstack

[DSH](https://github.com/deepseek-ai/deepseek-harness) 插件：把 [starstack.store](https://starstack.store)（IPFS 一键发布）封装为 MCP 工具。无需鉴权，零依赖。

## 工具列表

| 工具 | 说明 |
| --- | --- |
| `ipfs_upload(file_path)` | 上传本地文件到 IPFS，返回 CID 与可访问的 gateway URL |
| `ipfs_pins()` | 列出当前 pin 住的内容 |
| `ipfs_health()` | 查看 IPFS 节点健康状态 |
| `cluster_peers()` | 查看 IPFS Cluster 集群节点列表 |

## 安装

```bash
npx @deepseek-ai/dsh plugin --profile web add github:zhulianxing/dsh-starstack
```

## 配置环境变量

无需鉴权。可选：

- `STARSTACK_BASE_URL` — 覆盖 API 地址（默认 `https://starstack.store`）

## 许可证

MIT
