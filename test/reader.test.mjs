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
 assert.equal(data.entries[0].quick,undefined);
});
test('quick review keeps source bytes intact and cannot inject active markup or external interview links',async t=>{
 const out=await mkdtemp(join(tmpdir(),'riayn-'));
 t.after(()=>rm(out,{recursive:true,force:true}));
 const question='查看 </script><script>alert(2)</script>';
 const quick={question,points:['关键事实','例子'],pitfall:'风险',post:'demo',extra:'untrusted'};
 const posts={demo:{url:'https://example.org/report',title:'记录',topic:'重点'}};
 const section={...plan.sections[0],posts:['demo'],quick};
 await build({...plan,posts,sections:[section]},out,load);
 const html=await readFile(join(out,'index.html'),'utf8');
 assert.match(html,/id="quick"/);
 assert.ok(!html.includes(question));
 const item=JSON.parse(html.split('id="data">')[1].split('</script>')[0]).entries[0];
 assert.deepEqual(item.quick,{question,points:quick.points,pitfall:'风险',postIndex:0});
 assert.equal(item.posts[item.quick.postIndex].url,posts.demo.url);
 const manifest=JSON.parse(await readFile(join(out,'sources.json'),'utf8'));
 assert.deepEqual(manifest.entries[0].quick,item.quick);
 assert.equal(item.text,chapter);
 assert.equal(await readFile(join(out,'originals','s1.md'),'utf8'),chapter);
});
test('reject empty review prompts, long or invalid points and unlinked reports',async()=>{
 const valid={question:'A?',points:['one']};
 for(const bad of [{question:' '},{points:[]},{points:['a'.repeat(151)]},{points:[1]},{points:Array(5).fill('x')},{pitfall:{}},{post:'fake'}]){
  const section={...plan.sections[0],quick:{...valid,...bad}};
  await assert.rejects(build({...plan,sections:[section]},null,load),/quick\./);
 }
});
test('refuse overlapping chapters and invalid post references',async()=>{
 await assert.rejects(build({...plan,sections:[...plan.sections,{...plan.sections[0],line:7,expected:'子标题'}]},null,load),/Overlapping/);
 await assert.rejects(build({...plan,sections:[{...plan.sections[0],posts:['never-verified']}]},null,load),/Invalid post/);
});
