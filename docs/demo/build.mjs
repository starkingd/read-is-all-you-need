// 只发布仓库内的公开示例，禁止从个人读本或当前工作目录扫描输入。
import { mkdir, readFile, writeFile, copyFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { build } from '../../scripts/build.mjs';

const file = path => new URL(path, import.meta.url);
const read = path => readFile(file(path), 'utf8');
const out = file('../../out/pages/');
const plan = JSON.parse(await read('../../examples/frontend.json'));
const book = file('../../out/example/');
if (plan.sources.mdn.repo !== 'mdn/translated-content' || plan.sections.length !== 4) {
  throw Error('Check the public HTTP example before publishing.');
}
const result = await build(plan, fileURLToPath(book));
if (result.warnings.length) throw Error(JSON.stringify(result.warnings));
const raw = await readFile(new URL('index.html', book), 'utf8');
const style = await read('sample.css');
const bar = await read('bar.html');
const helpers = await read('sample.js');

function replaceOnce(html, marker, replacement) {
  if (html.split(marker).length !== 2) throw Error('Reader template changed near ' + marker);
  return html.replace(marker, () => replacement);
}

let html = replaceOnce(raw, '<body>', '<body>\n' + bar);
html = replaceOnce(html, '</style>', '\n' + style + '\n</style>');
html = replaceOnce(html, '<aside><small>READ IS ALL YOU NEED</small>', '<aside aria-label="章节目录"><div class="book-label">岗位示例<button id="hideMenu" aria-label="关闭目录">×</button></div>');
html = replaceOnce(html, '<div id="role"></div>', '<div id="role"></div><p class="jd">优化网页加载，配置 HTTP 缓存，排查上线后静态资源未更新的问题。</p>');
html = replaceOnce(html, '<button id="prev">', '<button id="notesLink">笔记</button><button id="prev">');
html = replaceOnce(html, '</body>', '<script>\n' + helpers + '\n</script></body>');
html = replaceOnce(html, '<title>Read Is All You Need</title>', `
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 36 36%22%3E%3Cpath fill=%22%2317715b%22 d=%22M1 5Q10 4 18 10Q27 4 35 5V31L18 35L1 31Z%22/%3E%3Cpath fill=%22%23f1984c%22 d=%22M23 8L29 6V22L26 18L23 22Z%22/%3E%3C/svg%3E">
<meta name="description" content="从前端开发岗位出发，筛选 HTTP 缓存原文，查看面经线索，摘录并导出笔记。">
<title>前端面试，缓存先读什么？ · Read Is All You Need</title>
<link rel="canonical" href="https://starkingd.github.io/read-is-all-you-need/">
<meta property="og:type" content="website">
<meta property="og:locale" content="zh_CN">
<meta property="og:url" content="https://starkingd.github.io/read-is-all-you-need/">
<meta property="og:title" content="前端面试，缓存先读什么？ · Read Is All You Need">
<meta property="og:description" content="从前端开发岗位出发，筛选 HTTP 缓存原文，查看面经线索，摘录并导出笔记。">
<meta property="og:image" content="https://starkingd.github.io/read-is-all-you-need/social.png">
<meta property="og:image:width" content="1280">
<meta property="og:image:height" content="640">
<meta property="og:image:alt" content="从岗位 JD 选出面试读本的必读章节，保留原文与出处。">
<meta name="twitter:card" content="summary_large_image">`);

await mkdir(out, {recursive: true});
await copyFile(file('social.png'), new URL('social.png', out));
await writeFile(new URL('index.html', out), html);
await writeFile(new URL('.nojekyll', out), '');
await copyFile(new URL('index.html', book), new URL('reader.html', out));
await copyFile(new URL('sources.json', book), new URL('sources.json', out));
console.log('Built out/pages with ' + result.sections + ' sections and ' + result.posts + ' interview links.');
