import {test} from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {readerServer} from '../scripts/serve.mjs';

test('local Q&A accepts only explicit same-origin requests and limits context',async t=>{
  let calls=0;
  const server=readerServer('<body>reader</body>',async data=>{
    calls++;
    return data.question+' '+data.context.length;
  });
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  t.after(()=>server.close());
  const base='http://127.0.0.1:'+server.address().port;
  const headers={'Content-Type':'application/json','X-Reader':'1',Origin:base};
  const body=JSON.stringify({title:'Demo',question:'hello',context:'x'.repeat(8000),quote:''});
  const post=(h,b=body)=>fetch(base+'/ask',{method:'POST',headers:h,body:b});
  assert.match(await (await fetch(base)).text(),/data-local-ask/);
  assert.equal((await fetch(base+'/originals/private.md')).status,404);
  assert.equal((await post({...headers,Origin:'https://example.org'})).status,403);
  assert.equal((await post({...headers,'X-Reader':''})).status,403);
  assert.equal((await post(headers,'{}')).status,400);
  assert.deepEqual(await (await post(headers)).json(),{answer:'hello 7000'});
  assert.equal(calls,1);
});
