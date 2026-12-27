import fs from 'node:fs/promises';
import {join} from 'node:path';
import MarkdownIt from 'markdown-it';
import sanitize from 'sanitize-html';
import texmath from 'markdown-it-texmath';
import katex from 'katex';
import {createRequire} from 'node:module';
import {check,file,github,extract,digest,safeUrl,localAsset} from './source.mjs';
const asset=name=>fs.readFile(new URL('../assets/'+name,import.meta.url),'utf8');
const require=createRequire(import.meta.url);
async function mathCss(){
  const css=await fs.readFile(require.resolve('katex/dist/katex.min.css'),'utf8');
  const urls=css.match(/fonts\/[\w-]+\.woff2/g)||[];
  const fonts=await Promise.all(urls.map(f=>fs.readFile(require.resolve('katex/dist/'+f),'base64')));
  const license=await fs.readFile(join(require.resolve('katex'),'../../LICENSE'),'utf8');
  return '/* '+license+' */\n'+css.replace(/src:url\((fonts\/[\w-]+\.woff2)\)[^}]+/g,(_,f)=>'src:url(data:font/woff2;base64,'+fonts[urls.indexOf(f)]+') format("woff2")');
}
const json=x=>JSON.stringify(x).replaceAll('<','\\u003c');
// Quick review is separate editorial metadata. Only an already-verified
// interview attached to this section may be credited as a question source.
function review(part){
  const q=part.quick;
  if(q===undefined)return;
  const short=(s,n)=>typeof s==='string'&&s.trim().length>0&&s.length<=n;
  check(short(q?.question,180),'Expected a short quick.question');
  check(Array.isArray(q.points)&&q.points.length>=1&&q.points.length<=4&&q.points.every(s=>short(s,150)),
    'Expected 1–4 short quick.points');
  if(q.pitfall!==undefined)check(short(q.pitfall,150),'Invalid quick.pitfall');
  if(q.post!==undefined)check(typeof q.post==='string'&&part.posts?.includes(q.post),'Unknown quick.post for this section');
  return {question:q.question,points:q.points,pitfall:q.pitfall,
    postIndex:q.post===undefined?undefined:part.posts.indexOf(q.post)};
}
function clean(html) {
  return sanitize(html,{
    allowedTags:[...sanitize.defaults.allowedTags,'img','details','summary','sub','sup','eq','eqn','kbd','br','del'],
    allowedAttributes:{a:['href','title'], img:['alt','src','title'],td:['rowspan','colspan'],th:['rowspan','colspan'],code:['class'],ol:['start']},
    allowedSchemes:['https','http'],allowProtocolRelative:false,
    transformTags:{a:sanitize.simpleTransform('a',{rel:'noreferrer'})}
  });
}
async function render(text,src,url,load,warnings){
  const math=[],images=new Map();
  const md=new MarkdownIt({html:true});
  md.use(texmath,{delimiters:'dollars',engine:{renderToString(tex,opts){
    math.push(katex.renderToString(tex,{trust:false,strict:'ignore',throwOnError:false,maxSize:20,maxExpand:500,displayMode:opts.displayMode,output:'html'}));
    return 'MATHREADER'+math.length+'END';
  }}});
  const html=clean(md.render(text)).replace(/href="([^"]+)"/g,(_,s)=>{
    try{
      const u=new URL(s.replaceAll('&amp;','&'),url);
      if(!['https:','http:'].includes(u.protocol))return '';
      return 'href="'+md.utils.escapeHtml(u.href)+'" target="_blank" rel="noopener noreferrer"';
    }catch{return ''}
  });
  for(const [,s] of html.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g)){
    if(images.has(s))continue;
    try{
      const p=localAsset(src.path,s);
      if(!p)throw Error('external or unsupported image');
      const buf=await load(src.repo,src.rev,p);
      const kind=p.toLowerCase().split('.').pop().replace(/^jpg$/,'jpeg').replace(/^svg$/,'svg+xml');
      images.set(s,'data:image/'+kind+';base64,'+buf.toString('base64'));
    }catch(err){warnings.push({url,image:s,error:err.message});images.set(s,'')}
  }
  return html.replace(/<img\b[^>]*>/g,t=>{
    const s=t.match(/\bsrc="([^"]+)"/)?.[1];
    return images.get(s)?t.replace('src="'+s+'"','loading="lazy" src="'+images.get(s)+'"'):'<a href="'+url+'" rel="noreferrer" target="_blank">原文插图 ↗</a>';
  }).replace(/MATHREADER(\d+)END/g,(m,i)=>math[+i-1]??m);
}
export async function build(plan,out,fetchFile=file){
  check(plan.role&&plan.sections?.length,'Missing role or sections');
  const entries=[],warnings=[],cache=new Map(),ranges=new Map(),reports=new Set();
  function load(...args){
    const key=JSON.stringify(args);
    if(!cache.has(key))cache.set(key,fetchFile(...args));
    return cache.get(key);
  }
  for(const part of plan.sections){
    const {topic,priority,reason,source,line}=part, src=plan.sources[source];
    check(src?.license&&src.credit&&topic&&reason&&[0,1,2].includes(priority),'Missing credit, license, topic, priority or reason');
    safeUrl(src.licenseUrl);
    check(/\.md$/i.test(src.path),'Only Markdown is supported');
    const bytes=await load(src.repo,src.rev,src.path);
    const raw=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes);
    const {text,headings}=extract(raw,line);
    const title=line?headings[0].title:src.title;
    check(title&&(!part.expected||part.expected===title),'Check heading '+line+' in '+src.path);
    const key=github(src.repo,src.rev,src.path);
    const start=line?headings[0].start:0,end=start+text.length;
    const prior=ranges.get(key)||[];
    check(!prior.some(([a,b])=>start<b&&end>a),'Overlapping sections in '+src.path);
    ranges.set(key,[...prior,[start,end]]);
    const url=key+(line?'#L'+line:'');
    const posts=(part.posts||[]).map(p=>{
      const item=plan.posts?.[p];check(item?.title&&item.topic,'Invalid post '+p);
      safeUrl(item.url);reports.add(item.url);return item
    });
    const html=await render(text,src,url,load,warnings);
    entries.push({title,topic,priority,reason,posts,quick:review(part),src,url,line,html,text,sha256:digest(text),fileSha256:digest(bytes),id:'s'+(entries.length+1)});
  }
  const book={role:plan.role,entries,warnings,gaps:plan.gaps||[]};
  const css=entries.some(e=>e.html.includes('class="katex'))?await mathCss():'';
  const result=(await asset('reader.html')).replace('/*FONTS*/',()=>css).replace('/*DATA*/',()=>json(book));
  await fs.mkdir(join(out,'originals'),{recursive:true});
  for(const e of entries)await fs.writeFile(join(out,'originals',e.id+'.md'),e.text);
  await fs.writeFile(join(out,'index.html'),result);
  const manifest={...book,entries:entries.map(({html,text,...rest})=>rest)};
  await fs.writeFile(join(out,'sources.json'),JSON.stringify(manifest,null,2));
  return {sections:entries.length,posts:reports.size,warnings};
}
