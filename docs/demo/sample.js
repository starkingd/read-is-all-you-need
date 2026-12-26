// 样例沿用生成读本的正文、检索、标注与导出，只补充本页的导航。
const menu = document.querySelector('#menu');
menu.setAttribute('aria-controls', 'directory');
const notes = document.querySelector('#notesLink');
const closeMenu = document.querySelector('#hideMenu');
const sidebar = document.querySelector('aside');
sidebar.id = 'directory';
const chapter = document.querySelector('article');
const mobile = matchMedia('(max-width: 840px)');
const repo = 'https://github.com/starkingd/read-is-all-you-need';

function refresh() {
  // MDN 站点的术语宏只在排版视图处理，下载和查看原文件仍为固定版本的原文。
  if (!chapter.querySelector(':scope > pre:only-child')) {
    const walker = document.createTreeWalker(chapter, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (node.data.includes('{{Glossary("TTL")}}')) node.data = node.data.replace('{{Glossary("TTL")}}', 'TTL');
    }
  }
  document.title = (chapter.querySelector('h2')?.textContent || 'HTTP 缓存') + ' · Read Is All You Need';
  menu.setAttribute('aria-expanded', String(document.body.classList.contains('open')));
}

function hide() {
  document.body.classList.remove('open');
  menu.setAttribute('aria-expanded', 'false');
  menu.focus({preventScroll:true});
}
menu.addEventListener('click', () => {
  menu.setAttribute('aria-expanded', 'true');
  closeMenu.focus({preventScroll:true});
});
closeMenu.onclick = hide;
document.querySelector('#shade').addEventListener('click', hide);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && document.body.classList.contains('open')) hide();
});
sidebar.querySelector('nav').addEventListener('click', ev => {
  if (ev.target.closest('a') && mobile.matches) hide();
});
notes.onclick = () => {
  document.querySelector('#notes').scrollIntoView({block:'start'});
  document.querySelector('#notes textarea').focus({preventScroll:true});
};
// 长章节中保留原有的摘录操作，让选区到笔记之间不需要滚动数屏。
const quote = document.querySelector('#quote');
const action = document.createElement('button');
action.id = 'quickQuote';
action.textContent = '摘录';
action.hidden = true;
notes.after(action);
function syncSelection() {
  action.hidden = document.querySelector('#picked').hidden;
  notes.hidden = !action.hidden;
}
new MutationObserver(syncSelection).observe(document.querySelector('#picked'), { attributes: true, attributeFilter: ['hidden'], childList: true, subtree: true });
action.onclick = () => {
  quote.click();
  action.hidden = true;
  notes.hidden = false;
  notes.click();
};
const credits = document.createElement('div');
credits.className = 'credits';
credits.innerHTML = '<p>选自 <a href="https://developer.mozilla.org/zh-CN/docs/Web/HTTP/Guides/Caching">MDN Web Docs《HTTP 缓存》</a>，作者 MDN Web Docs contributors。正文按 <a href="https://creativecommons.org/licenses/by-sa/2.5/">CC BY-SA 2.5</a> 许可节选与排版，代码许可见各节来源。面经仅作示例，优先级取决于岗位任务。</p>' +
  '<p>笔记保存在当前浏览器。下载的离线版不含个人记录，请单独导出笔记。</p>' +
  '<p><a href="./sources.json">查看来源清单</a>　·　<a href="' + repo + '">返回 GitHub ↗</a></p>';
document.querySelector('#page').append(credits);
new MutationObserver(refresh).observe(chapter, {childList:true});
refresh();
