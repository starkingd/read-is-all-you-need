# Read Is All You Need

**给 Codex 一份岗位 JD，得到一本可以离线读、能回查出处的原文读本。**

[安装](#安装) · [示例清单](examples/frontend.json) · [Skill 指令](SKILL.md) · [MIT](LICENSE)

## 使用

在启用网页检索的 Codex 中输入 `$read-is-all-you-need`，贴入招聘描述，或附上岗位截图。例如：

> $read-is-all-you-need 前端工程师，负责优化网页加载、配置 HTTP 缓存并排查上线后资源未更新的问题。请结合真实面经，优先选中文开源文档，保留原文。

一次任务会生成以下内容。

| 文件 | 用途 |
| --- | --- |
| `index.html` | 双击阅读。左侧学习路线，右侧完整原文，可筛选优先级、全文搜索、划词摘录、导出笔记和复制问题。 |
| `originals/` | 每节独立的 UTF-8 Markdown，保留所选范围内的原始字符和换行。 |
| `sources.json` | 每节的 JD 依据、来源仓库、提交版本、行号、文件摘要、授权、相关面经与资料缺口。 |

**分工**　Codex 负责理解 JD、联网寻找开源文档和经验帖、核验来源、判断优先级并编排清单。Node.js 工具按清单下载指定版本的原文并构建静态页面。单独运行 CLI 需要已有清单。阅读器不依赖服务端，也不内置模型调用。

## 安装

需要 Git、Node.js 20+ 和可联网检索的 Codex。将仓库安装到技能目录，重新打开 Codex 会话。

**macOS / Linux**

```bash
git clone https://github.com/starkingd/read-is-all-you-need.git ~/.codex/skills/read-is-all-you-need
cd ~/.codex/skills/read-is-all-you-need
npm ci --ignore-scripts
```

**Windows PowerShell**

```powershell
git clone https://github.com/starkingd/read-is-all-you-need.git "$HOME\.codex\skills\read-is-all-you-need"
Set-Location "$HOME\.codex\skills\read-is-all-you-need"
npm.cmd ci --ignore-scripts
```

设置了 `CODEX_HOME` 时，将安装位置改为它下面的 `skills` 目录。

## 跑一个公开示例

```bash
node scripts/cli.mjs build examples/frontend.json out/demo
node --test
```

打开 `out/demo/index.html`。示例使用 [MDN 中文文档](https://github.com/mdn/translated-content) 的 HTTP 缓存章节，关联牛客的[前端二面复盘](https://www.nowcoder.com/discuss/353159044976287744)和[前端一面复盘](https://www.nowcoder.com/discuss/416982792389636096)。帖子年代较早，仅演示证据关联。

| 优先级 | 示例小节 | 岗位依据 |
| --- | --- | --- |
| P0 必看 | 基于 age 的缓存策略、验证 | 判断缓存能否复用，排查资源更新 |
| P1 重点 | Expires 或 max-age | 配置响应头 |
| P2 选读 | 不使用缓存 | 扩展场景 |

## 如何保留原文

工具读取固定提交中的 Markdown。以解析器识别的标题行作为起点，直到下一个同级或更高级标题之前，包含所有子标题与代码块。选择起始行 0 可收录整篇。相互重叠的选区会报错。面经只保留标题、考点和原帖链接。优先级属于学习建议，不代表企业面试题频。

可以手动检查候选文档。

```bash
node scripts/cli.mjs search "mdn translated-content in:name"
node scripts/cli.mjs tree mdn/translated-content /http/guides/caching/
node scripts/cli.mjs outline mdn/translated-content d33e6cd2d30cdbe922ca3a465ab3ee8d1c2418ac files/zh-cn/web/http/guides/caching/index.md
```

## 使用边界

- 构建器支持 GitHub 公开仓库的 UTF-8 Markdown。MDX、站点模板、跨文件脚注和自定义宏可能保留源码形式。相对路径的常见插图会内嵌，外部图片需回原站查看。构建后检查 warnings。
- GitHub 匿名接口会限流。Skill 可改用宿主的网页搜索查找资料，下载仍需能访问 GitHub。登录受限的面经平台可能没有可核实的结果。
- 笔记保存在当前浏览器，换设备前请导出。使用复制提问功能时，由读者决定是否把摘录发给 AI。页面只在本地生成。
- [MIT](LICENSE) 适用于本项目的代码。原文、示例、字体和图片保留各自许可，分发读本前请检查上游授权。

欢迎通过 Issue 提供可公开的复现步骤。请移除私人 JD、简历、笔记和带有访问参数的链接。
