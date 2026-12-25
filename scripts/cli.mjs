import {readFile} from 'node:fs/promises';
import {search,tree,file,outline} from './source.mjs';
import {build} from './build.mjs';

const [command,a,b,c]=process.argv.slice(2);
async function run(){
  if(command==='search'&&a)return search(a);
  if(command==='tree'&&a)return tree(a,b);
  if(command==='outline'&&c)return outline((await file(a,b,c)).toString('utf8')).map(({depth,line,title})=>({depth,line,title}));
  if(command==='build'&&b)return build(JSON.parse((await readFile(a,'utf8')).replace(/^\uFEFF/,'')),b);
  throw Error('search "keywords" | tree owner/repo [path-filter] | outline owner/repo SHA file.md | build plan.json new-output-directory');
}
run().then(x=>console.log(JSON.stringify(x,null,2))).catch(e=>{console.error(e.message,e.cause?.code||'');process.exitCode=1});
