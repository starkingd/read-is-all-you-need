import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, readFile,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {outline,extract,safeUrl,localAsset} from '../scripts/source.mjs';
import {build} from '../scripts/build.mjs';

const chapter=['## 原文','<script>alert(9)</script>','### 子标题','```js','# not a heading','```','$x^2$','![图](img.png)',''].join('\r\n');
const raw='---\r\ntitle: demo\r\n---\r\n# 简介\r\n'+chapter+'## 下一节\r\nEND';
const src={repo:'org/book',path:'dir/demo.md',rev:'b'.repeat(40),credit:'Author',license:'MIT',licenseUrl:'https://example.org/LICENSE'};
const plan={role:'example</script>',sources:{demo:src},sections:[{topic:'one',source:'demo',priority:0,reason:'example',line:5,expected:'原文'}]};
const load=async(r,v,path)=>Buffer.from(path.endsWith('.png')?'stub':raw);
test('heading boundaries keep CRLF, child sections and code fences',()=>{
 assert.deepEqual(outline(raw).map(x=>x.line),[4,5,7,13]);
 assert.equal(extract(raw,5).text,chapter);
 assert.equal(extract(raw,0).text,raw);
 assert.throws(()=>extract(raw,9));
});
test('avoid external image fetches and reject tracking links',()=>{
 assert.equal(localAsset('dir/t.md','../img.png'),'img.png');
 assert.equal(localAsset('dir/t.md','../../img.png'),undefined);
 assert.equal(localAsset('dir/t.md','https://example.org/img.png'),undefined);
 assert.throws(()=>safeUrl('https://example.org/?secret=x'));
 assert.throws(()=>safeUrl('javascript:alert(1)'))
});
test('self-contained reader preserves original bytes, removes active markup, renders math and local images',async t=>{
 const out=await mkdtemp(join(tmpdir(),'riayn-'));
 t.after(()=>rm(out,{recursive:true,force:true}));
 const report=await build(plan,out,load);
 assert.equal(report.warnings.length,0);
 assert.equal(await readFile(join(out,'originals','s1.md'),'utf8'),chapter);
 const html=await readFile(join(out,'index.html'),'utf8');
 const data=JSON.parse(html.split('id="data">')[1].split('</script>')[0]);
 const article=data.entries[0].html;
 assert.ok(article.includes('data:image/png;base64,'));
 assert.ok(article.includes('katex'));
 assert.ok(!article.includes('alert(9)'));
 assert.ok(!html.includes('example</script>'));
 assert.ok(!html.includes('/*FONTS*/'));
 assert.ok(data.entries[0].url.endsWith('#L5'));
});
test('refuse overlapping chapters and invalid post references',async()=>{
 await assert.rejects(build({...plan,sections:[...plan.sections,{...plan.sections[0],line:7,expected:'子标题'}]},null,load),/Overlapping/);
 await assert.rejects(build({...plan,sections:[{...plan.sections[0],posts:['never-verified']}]},null,load),/Invalid post/);
});
