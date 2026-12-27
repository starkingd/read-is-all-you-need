<p align="center">
  <a href="https://starkingd.github.io/read-is-all-you-need/#s3"><picture>
    <source media="(max-width: 640px)" srcset="docs/images/cover-mobile.svg">
    <img src="docs/images/cover.svg" width="100%" alt="Read Is All You Need · 给一份岗位 JD，生成能查出处的原文读本。点击试读 HTTP 缓存章节。">
  </picture></a>
</p>

<p align="center">
  <a href="https://starkingd.github.io/read-is-all-you-need/#s3"><strong>在线试读</strong></a> · <a href="#安装">安装</a> · <a href="docs/guide.md#标注与本机问答">问答</a> · <a href="CHANGELOG.md">更新</a> · <a href="README.en.md">English</a>
</p>

**Read Is All You Need** 是一个面试备考用的 Codex Skill。贴上岗位描述、截图或链接，它会检索开源文档和面经，按岗位任务选出完整原文章节，生成能离线搜索和摘录的读本。

## 前端面试，缓存先读什么？

> 岗位要求　优化网页加载，配置 HTTP 缓存，排查上线后静态资源未更新的问题。

[打开这份读本](https://starkingd.github.io/read-is-all-you-need/#s3)，在目录选 **P0 必看**，从 4 节筛出 2 节。先读[缓存有效期](https://starkingd.github.io/read-is-all-you-need/#s1)，再读[过期后的验证](https://starkingd.github.io/read-is-all-you-need/#s3)。搜索 `ETag` 能找到后一节。

<p align="center">
  <a href="https://starkingd.github.io/read-is-all-you-need/#s3"><picture>
    <source media="(max-width: 640px)" srcset="docs/images/reader-mobile.png">
    <img src="docs/images/reader.png" width="100%" alt="在线试读页中的缓存验证章节，展示 P0 选章理由、MDN 原文、授权和两条面经线索">
  </picture></a>
</p>

选中一句话，点 **「摘录」**，再从目录导出 Markdown 笔记。点 **「下载离线版」** 可以把整本书带走。试读无需安装、登录或填写密钥。

样例节选自 [MDN Web Docs contributors《HTTP 缓存》](https://github.com/mdn/translated-content/blob/d33e6cd2d30cdbe922ca3a465ab3ee8d1c2418ac/files/zh-cn/web/http/guides/caching/index.md)，正文遵循 [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/)。两篇早期面经仅作示例，阅读优先级不代表题频。

## 安装

用自己的 JD 生成读本，需要 **Git、Node.js 20+ 和能联网检索的 Codex**。选择自己的系统，将项目装到 Codex 的技能目录。若自定义了 `CODEX_HOME`，请改用该目录下的 `skills`。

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

重新打开 Codex 会话，贴上这段话，把岗位要求换成自己的。

```text
$read-is-all-you-need
前端工程师，负责优化网页加载、配置 HTTP 缓存并排查上线后资源未更新的问题。
优先找中文开源文档，结合可核实的面经。保留完整小节，标出先读什么和选章理由。
```

已经有选章清单，或者只想跑公开示例？可[直接使用命令行构建](docs/guide.md#跑一个公开示例)。命令行负责按清单取原文，理解 JD 和检索资料由 Codex 完成。

## 拿到读本后

- **开始读**　双击 `index.html`，按 P0 必看、P1 重点、P2 选读筛选，或搜索正文和面经。
- **收起小节**　点左侧章节标题即可收起或展开小节，正文阅读位置保持不变。搜索和筛选会展开匹配项，清除条件后恢复原来的目录状态。
- **极简速览**　目录和正文会高亮 P0。点「极简速览」可逐节查看面试问题，先试答，再展开要点与易错点。点击「阅读本节原文」可随时核对出处。[速览清单格式](docs/guide.md#极简速览)
- **查看原话**　点「查看原文件」，或打开 `originals/` 里的 Markdown，核对完整小节、子标题和代码块。
- **核对出处**　打开 [`sources.json`](https://starkingd.github.io/read-is-all-you-need/sources.json)，查来源仓库、固定提交、起始行、文件校验值、授权和资料缺口。

**想边读边问？** 双击打开的离线版支持「复制提问」。需要直接发送时，在仓库目录运行 `node scripts/serve.mjs "读本目录"`，将引号内的内容换成实际路径。通过本机页面选择 Codex 或厂商 API，按 <kbd>Shift</kbd> + <kbd>Enter</kbd> 发送。[配置模型与密钥](docs/guide.md#标注与本机问答)

笔记保存在当前浏览器，下载读本不会打包笔记，换设备前请单独导出。本机问答会将问题和相关原文交给所选模型。请勿把私人 JD、简历、笔记或密钥发到公开仓库。

## 最近更新

- **2026-12-26**　[试读页](https://starkingd.github.io/read-is-all-you-need/#s3) 可以直接筛选、摘录和下载。本机问答新增[九家模型服务与自定义兼容接口](https://github.com/starkingd/read-is-all-you-need/commit/2cbe77fee65195daa085dbf2a9ccb1cf1fc3b802)，等待回答时也能[继续写下一问](https://github.com/starkingd/read-is-all-you-need/commit/0061b66ed61a34a28431ea096994d62d0ab445bb)。
- **2026-12-25**　[首版开放](https://github.com/starkingd/read-is-all-you-need/commit/44573966f629cae724c4288f03bcf0d058ede3e2)，可以从岗位描述生成带出处的离线读本。

[全部更新](CHANGELOG.md) · [反馈选章或阅读问题](https://github.com/starkingd/read-is-all-you-need/issues/new) · [选章清单](examples/frontend.json) · [Skill 指令](SKILL.md) · [使用边界](docs/guide.md#使用边界)

---

遇到读不懂的机制？把问题交给 [Vibe Learning](https://github.com/starkingd/vibe-learning#快速开始)，试着把一次缓存验证画成分步图解。

项目代码采用 [MIT 许可](LICENSE)。原文、图片与代码示例保留各自的上游许可。
