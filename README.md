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

**分工**　Codex 负责理解 JD、联网寻找开源文档和经验帖、核验来源、判断优先级并编排清单。Node.js 工具按清单下载指定版本的原文并构建静态页面。单独运行 CLI 需要已有清单。离线阅读器无需服务端。需要直接发送问题时，可单独启动本机问答服务。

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

## 标注与本机问答

选中排版正文后点击「摘录选中文字」。摘录按照它在原文中的位置排列，点击摘录可定位到原句。导出 Markdown 时先按目录、再按段落位置排序。整节笔记单独保存，不会被排序打乱。

直接打开 HTML 可使用「复制提问」。若要在页面发送问题，请使用可信的新版读本启动本机服务。默认使用已登录的 Codex CLI。选择厂商 API 时无需安装 Codex CLI。

```bash
node scripts/serve.mjs out/demo
```

打开 http://127.0.0.1:4182/ 。在提问框中按 **Shift + Enter** 发送，单按 **Enter** 换行。中文输入法选词时不发送。笔记框保持普通多行输入。

点击提问框上方的 **模型**，选择厂商，核对请求域名和模型 ID，粘贴对应的 API Key，然后点击「使用此模型」。首次发送才会请求模型。预填 ID 可修改，请以账号实际开通的模型为准。方舟可填模型 ID 或接入点 ID，硅基流动需填完整模型名。接口失败时保留草稿，不会自动改用其他厂商。

页面输入的密钥只保存在该本机服务进程内。同一服务的其他标签页也能使用该厂商的临时密钥。可在模型面板清除，或按 Ctrl+C 停止服务。浏览器只在当前标签页的会话存储中记住厂商和模型 ID，草稿和回答仍存于本机浏览器。离线版与本机地址的浏览器存储相互独立。

### 可选的服务端配置

启动服务前可以设置下列环境变量。页面输入的临时密钥优先，清除后恢复使用环境变量。

| 厂商与接口文档 | 密钥变量 | 默认模型变量 |
| --- | --- | --- |
| [DeepSeek](https://api-docs.deepseek.com/updates/) | `DEEPSEEK_API_KEY` | `DEEPSEEK_MODEL` |
| [通义千问 · 百炼北京](https://help.aliyun.com/zh/model-studio/compatibility-of-openai-with-dashscope/) | `DASHSCOPE_API_KEY` | `DASHSCOPE_MODEL` |
| [豆包 · 火山方舟北京](https://docs.volcengine.com/docs/ark/chat-api) | `ARK_API_KEY` | `ARK_MODEL` |
| [Kimi](https://platform.moonshot.cn/docs/api/chat) | `MOONSHOT_API_KEY` | `MOONSHOT_MODEL` |
| [智谱 GLM](https://docs.bigmodel.cn/cn/guide/start/quick-start) | `ZHIPU_API_KEY` | `ZHIPU_MODEL` |
| [硅基流动](https://docs.siliconflow.cn/docs/api/chat-completions-post) | `SILICONFLOW_API_KEY` | `SILICONFLOW_MODEL` |
| [OpenAI](https://developers.openai.com/api/reference/resources/chat/subresources/completions/methods/create) | `OPENAI_API_KEY` | `OPENAI_MODEL` |
| [Google Gemini](https://ai.google.dev/gemini-api/docs/openai) | `GEMINI_API_KEY` | `GEMINI_MODEL` |
| [Anthropic Claude](https://platform.claude.com/docs/en/api/messages/create) | `ANTHROPIC_API_KEY` | `ANTHROPIC_MODEL` |
| 自定义 OpenAI 兼容服务 | `RIAYN_API_KEY` | `RIAYN_MODEL` |

如需其他厂商、不同区域或本地部署的模型，在服务端设置 `RIAYN_BASE_URL` 后再启动。地址应为 API 根路径，服务自动追加 `/chat/completions`。只接受 HTTPS 或本机回环 HTTP 地址，回环地址可不填密钥。使用独立的自定义密钥，不会把预设厂商的密钥转发给自定义地址。以下 PowerShell 示例连接已运行的本机兼容服务。

```powershell
$env:RIAYN_BASE_URL = "http://127.0.0.1:11434/v1"
$env:RIAYN_MODEL = "qwen3:8b"
node scripts/serve.mjs out/demo
```

服务只监听本机。发送时会将问题、章节标题、选段及附近正文交给所选模型，可能消耗账户额度。只在可信设备上运行，不要把问答服务暴露到公网，也不要把密钥写入读本、清单或仓库。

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
- 笔记保存在当前浏览器，换设备前请导出。问答模式需主动启动并发送，离线文件只提供复制提问。
- [MIT](LICENSE) 适用于本项目的代码。原文、示例、字体和图片保留各自许可，分发读本前请检查上游授权。

欢迎通过 Issue 提供可公开的复现步骤。请移除私人 JD、简历、笔记和带有访问参数的链接。
