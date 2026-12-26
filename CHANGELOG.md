# Read Is All You Need 更新记录

[返回首页](README.md) · [在线试读](https://starkingd.github.io/read-is-all-you-need/#s3) · [完整提交历史](https://github.com/starkingd/read-is-all-you-need/commits/main/)

## 2026-12-26

- **有岗位样例可以直接读了。** [前端开发 · HTTP 缓存](https://starkingd.github.io/read-is-all-you-need/#s3) 收录四节 MDN 中文原文。选择 P0、查看来源、选文摘录，或下载可单独打开的 HTML。试读页的快捷摘录按钮会在选中正文后出现。[样例实现](https://github.com/starkingd/read-is-all-you-need/commit/cb70a8758edd916480dca6dc35fbcedcda51d2a5)
- **先摘结论，再补前提，导出时仍按原文排列。** 点摘录可以回到原句。整节笔记单独保存。本机问答用 Shift + Enter 发送，Enter 保留换行。[标注与快捷键](https://github.com/starkingd/read-is-all-you-need/commit/d154b8f2e4c3033f9c52299c845203cb45774e22)
- **可以带着选段提问。** 本机服务可选 Codex、九家模型厂商或自定义 OpenAI 兼容接口。请求失败时不会切换到其他厂商。[模型接入](https://github.com/starkingd/read-is-all-you-need/commit/2cbe77fee65195daa085dbf2a9ccb1cf1fc3b802) · [设置方法](docs/guide.md#标注与本机问答)
- **发完问题可以接着写。** 等待回答时保留新草稿。上一条失败时不会覆盖正在写的内容。[草稿修复](https://github.com/starkingd/read-is-all-you-need/commit/0061b66ed61a34a28431ea096994d62d0ab445bb)

## 2026-12-25

**从一份 JD 到一本离线读本。** Codex 分析岗位、筛选章节并整理面经线索。构建器从固定提交中提取 Markdown，小节原文和来源清单可独立核对。读本支持按优先级筛选、全文搜索、标记已读和导出笔记。[首版实现](https://github.com/starkingd/read-is-all-you-need/commit/44573966f629cae724c4288f03bcf0d058ede3e2)
