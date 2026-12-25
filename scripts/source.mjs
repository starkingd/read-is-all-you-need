import MarkdownIt from 'markdown-it';
import { createHash } from 'node:crypto';
import { posix as paths } from 'node:path';

const parser = new MarkdownIt({html:true});
const idPattern=/^[a-z0-9_.-]+\/[a-z0-9_.-]+$/i;
const validRepo=r=>idPattern.test(r)&&!r.split('/').some(p=>/^\.+$/.test(p));
const enc=p=>p.split('/').map(encodeURIComponent).join('/');
export function check(ok,msg){ if(!ok)throw Error(msg) }
export const digest=b=>createHash('sha256').update(b).digest('hex');
export const github=(repo,rev,path)=>'https://github.com/'+repo+'/blob/'+rev+'/'+enc(path);
export function safeUrl(u){
  const a=new URL(u);
  check(a.protocol==='https:' && !a.username && !a.password && !a.search,'Use a clean HTTPS permalink without query parameters');
  return a.href;
}
export async function request(url,limit=5000000){
  const target=new URL(url);
  check(target.protocol==='https:' && ['api.github.com','raw.githubusercontent.com'].includes(target.host),'Unexpected source host');
  const response=await fetch(target,{signal:AbortSignal.timeout(30000),redirect:'error',headers:{'User-Agent':'read-is-all-you-need'}});
  check(response.ok,'GitHub HTTP '+response.status+' '+url);
  let size=0,chunks=[];
  for await(const chunk of response.body){
    size+=chunk.length;check(size<=limit,'Resource exceeds size limit');chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}
async function api(p){return JSON.parse((await request('https://api.github.com/'+p,25000000)).toString())}
export async function search(query){
  const result=await api('search/repositories?per_page=12&q='+encodeURIComponent(query));
  return result.items.map(({full_name,html_url,description,license,pushed_at})=>({repo:full_name,html_url,description,license:license?.spdx_id,pushed_at}));
}
export async function tree(repo,term=''){
  check(validRepo(repo),'Expected owner/repository');
  const rev=(await api('repos/'+repo+'/commits?per_page=1'))[0].sha;
  const {tree,truncated}=await api('repos/'+repo+'/git/trees/'+rev+'?recursive=1');
  return {repo,rev,truncated,files:tree.filter(x=>x.type==='blob'&&(/(^|\/)(license|copying|notice)(\.|$)/i.test(x.path)||(/\.md$/i.test(x.path)&&x.path.toLowerCase().includes(term.toLowerCase())))).map(x=>x.path)};
}
export async function file(repo,rev,path){
  check(validRepo(repo)&&/^[0-9a-f]{40}$/i.test(rev),'Pin owner/repository and a full commit SHA');
  check(path && !path.includes('\\') && path.split('/').every(p=>p&&!/^\.+$/.test(p)),'Invalid path');
  try {
    const result=await api('repos/'+repo+'/contents/'+enc(path)+'?ref='+rev);
    if(result.type==='file' && result.encoding==='base64')return Buffer.from(result.content,'base64');
  } catch (err) {
    if(err.message.includes('404'))throw err;
  }
  return request('https://raw.githubusercontent.com/'+repo+'/'+rev+'/'+enc(path),12000000)
}
export function outline(raw){
  const lines=raw.split('\n'),pos=[0];
  for(const line of lines)pos.push(pos.at(-1)+line.length+1);
  const front=raw.match(/^\uFEFF?---\r?\n[\s\S]*?\r?\n---\r?\n/);
  const skip=front?front[0].split('\n').length-1:0;
  const tokens=parser.parse(lines.slice(skip).join('\n'),{});
  const hs=tokens.flatMap((t,i)=>t.type==='heading_open' && t.level===0?
    [{line:t.map[0]+1+skip,depth:+t.tag[1],title:tokens[i+1].content}]:[]);
  return hs.map((h,i)=>{
    const next=hs.slice(i+1).find(x=>x.depth<=h.depth);
    return {...h,start:pos[h.line-1],end:next?pos[next.line-1]:raw.length};
  });
}
export function extract(raw,line){
  const headings=outline(raw);
  if(line===0)return {text:raw,headings};
  const h=headings.find(x=>x.line===line);
  check(h,'Select a heading start line, or 0 for a whole document');
  return {text:raw.slice(h.start,h.end),headings:headings.filter(k=>k.start>=h.start&&k.start<h.end)};
}
export function localAsset(path,url){
  if(!url || /^(?:[a-z]+:|\/|#)/i.test(url))return;
  const p=paths.join(paths.dirname(path),decodeURIComponent(url.split(/[?#]/)[0]));
  if(!p.startsWith('../')&&/\.(png|jpe?g|gif|webp|svg)$/i.test(p))return p;
}
