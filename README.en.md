# Read Is All You Need

[中文](README.md) · [Try the reader](https://starkingd.github.io/read-is-all-you-need/#s3) · [Source manifest](https://starkingd.github.io/read-is-all-you-need/sources.json) · [Changes](CHANGELOG.md)

Turn a job description into an offline interview study guide. The Codex skill finds open documentation and public interview reports, then ranks chapters by relevance to the role. The builder extracts complete sections from a pinned Git commit. Each section comes with a selection reason and a link back to the source.

Select a chapter heading in the sidebar to collapse or expand its sections without losing your reading position. Searching or filtering reveals matches. Clearing the filters restores the previous outline.

**Quick review** highlights P0 sections in the outline and reading pane. Select **极简速览** to practice one question per section, reveal short answer points and check linked interview reports. **阅读本节原文** returns to the complete source. [Configure review cards](docs/guide.md#极简速览).

<p align="center">
  <a href="https://starkingd.github.io/read-is-all-you-need/#s3"><picture>
    <source media="(max-width: 640px)" srcset="docs/images/reader-mobile.png">
    <img src="docs/images/reader.png" width="100%" alt="An HTTP caching guide for a front-end role, filtered to two essential sections, with MDN attribution and interview links">
  </picture></a>
</p>

**Try the Chinese-language sample.** Open [the HTTP caching guide](https://starkingd.github.io/read-is-all-you-need/#s3), filter by **P0** and search for `ETag`. Select a sentence and choose **摘录** to save an excerpt. **导出笔记** exports Markdown notes. **下载离线版** downloads a self-contained HTML reader without your notes. No sign-in or model access is needed.

## Build a guide for your own role

Use Git, Node.js 20+ and Codex with web search. If you set `CODEX_HOME`, install under its `skills` directory instead.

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

Open a new Codex session and paste a job description, screenshot or listing URL along with a request like this.

> $read-is-all-you-need I’m preparing for a front-end role focused on HTTP caching. Find primary documentation and public interview reports. Prioritize the chapters that help debug stale assets after a release and explain why each one matters.

Open `index.html` to read, `originals/` to inspect the Markdown and `sources.json` to check the commit, line numbers, hashes, credits and gaps. The reader interface is in Chinese. Excerpts keep their original language.

## Reproduce the sample without Codex

From the installed repository, run the following with network access to GitHub.

```bash
node scripts/cli.mjs build examples/frontend.json out/demo
```

Open `out/demo/index.html` offline. The CLI builds from a [manifest](examples/frontend.json) and does not research a job description by itself. The optional [local Q&A service](docs/guide.md#标注与本机问答) sends your question and related excerpts to the selected model. Export browser-local notes before changing devices. Keep private job descriptions, notes and API keys out of public issues.

[MIT](LICENSE) covers the project code. The example includes sections from [HTTP caching by MDN Web Docs contributors](https://github.com/mdn/translated-content/blob/d33e6cd2d30cdbe922ca3a465ab3ee8d1c2418ac/files/zh-cn/web/http/guides/caching/index.md), formatted under [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/). Code samples retain their [upstream terms](https://github.com/mdn/translated-content/blob/d33e6cd2d30cdbe922ca3a465ab3ee8d1c2418ac/LICENSE.md).
