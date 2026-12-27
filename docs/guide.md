# 从清单构建读本与配置问答

[返回仓库首页](../README.md) · [本机问答](#标注与本机问答) · [模型设置](#可选的服务端配置) · [原文边界](#如何保留原文) · [使用限制](#使用边界)

以下命令均在仓库根目录运行。先按[安装说明](../README.md#安装)准备依赖。只运行公开示例时，Git、Node.js 20+ 和访问 GitHub 的网络就够了。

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

## 极简速览

打开新版读本即可在页顶切换原文和速览。橙色高亮表示 P0，可叠加目录的优先级筛选和搜索。切换模式保留当前章节、阅读记录、笔记与问答，点击已摘录的句子会切回原文定位。速览在构建读本时写入，切换不发起模型请求。

每个 `sections` 条目可附一个 `quick`。示例如下。

```json
{
  "question": "缓存的脚本已过期，怎样判断能否复用？",
  "points": [
    "用 ETag 或 Last-Modified 发起条件请求。",
    "收到 304 时复用缓存正文。"
  ],
  "pitfall": "缓存过期不表示源站内容已经变化。",
  "post": "one"
}
```

- `question` 最多 180 字，`points` 含 1 至 4 个短答要点，每个最多 150 字，`pitfall` 可省略，最多 150 字。
- `post` 必须是本节 `posts` 中已核对过考点的面经别名。标注「据面经考点改编」的题可以回看原帖。省略 `post` 时显示「章节练习 · 自拟」。关联的面经仅供扩展阅读。
- 旧清单未填 `quick` 时仍能构建，速览仅显示「原文导读」、首段片段或选章依据。已经生成的旧 HTML 需重新构建。清单里的速览和面经信息与原文分开保存，不改变原始 Markdown 或原文校验值。

## 标注与本机问答

选中排版正文后点击「摘录选中文字」。摘录按照它在原文中的位置排列，点击摘录可定位到原句。导出 Markdown 时先按目录、再按段落位置排序。整节笔记单独保存，不会被排序打乱。

直接打开 HTML 可使用「复制提问」。若要在页面发送问题，请使用可信的新版读本启动本机服务。默认使用已登录的 Codex CLI。选择厂商 API 时无需安装 Codex CLI。

```bash
node scripts/serve.mjs out/demo
```

打开 [本机阅读器](http://127.0.0.1:4182/)。在提问框中按 **Shift + Enter** 发送，单按 **Enter** 换行。中文输入法选词时不发送。笔记框保持普通多行输入。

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
- [MIT](../LICENSE) 适用于本项目的代码。原文、示例、字体和图片保留各自许可，分发读本前请检查上游授权。

欢迎通过 Issue 提供可公开的复现步骤。请移除私人 JD、简历、笔记和带有访问参数的链接。


## 复现在线试读页

用 `node docs/demo/build.mjs` 从[公开清单](../examples/frontend.json)构建。脚本用同一个构建器生成读本，再给网页样例加入岗位说明、移动端目录和快捷摘录按钮。生成目录 `out/pages/` 包含在线版 `index.html`、可单独保存的原版 `reader.html`、来源清单 `sources.json`、分享预览图 `social.png` 和 `.nojekyll`。读者的笔记不会写入这些文件。

样例节选 [MDN Web Docs contributors《HTTP 缓存》](https://github.com/mdn/translated-content/blob/d33e6cd2d30cdbe922ca3a465ab3ee8d1c2418ac/files/zh-cn/web/http/guides/caching/index.md)，正文按 [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/) 许可排版，代码示例遵循[上游许可](https://github.com/mdn/translated-content/blob/d33e6cd2d30cdbe922ca3a465ab3ee8d1c2418ac/LICENSE.md)。在线版将 TTL 术语宏展示为文字，查看原文件与下载原文保留宏本身。
