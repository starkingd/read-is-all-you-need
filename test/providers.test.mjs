import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {createProviders,ModelError} from '../scripts/providers.mjs';
import {readerServer} from '../scripts/serve.mjs';

test('each preset uses its own destination and credentials, ignores client URL overrides',async()=>{
  const targets={
    deepseek:'api.deepseek.com/chat/completions',
    qwen:'dashscope.aliyuncs.com/compatible-mode/v1/chat/completions',
    ark:'ark.cn-beijing.volces.com/api/v3/chat/completions',
    kimi:'api.moonshot.cn/v1/chat/completions',
    glm:'open.bigmodel.cn/api/paas/v4/chat/completions',
    siliconflow:'api.siliconflow.cn/v1/chat/completions',
    openai:'api.openai.com/v1/chat/completions',
    gemini:'generativelanguage.googleapis.com/v1beta/openai/chat/completions',
    claude:'api.anthropic.com/v1/messages'
  };
  const env={},seen=[];
  const api=createProviders(env,async(url,opts)=>{
    seen.push({url,...opts});
    return Response.json(url.endsWith('/messages')
      ?{content:[{type:'thinking',thinking:'private'},{type:'text',text:'answer'}]}
      :{choices:[{message:{content:'answer',reasoning_content:'private'}}]});
  });
  assert.equal(api.list().length,Object.keys(targets).length);
  for(const p of api.list()){
    const key='test-secret-'+p.id;
    env[p.keyName]=key;
    const data={provider:p.id,model:'org/model-1',baseURL:'https://example.org',key:'wrong'};
    assert.equal(await api.ask(data,'system',{question:'hello'}),'answer');
    const call=seen.at(-1),body=JSON.parse(call.body);
    assert.equal(call.url,'https://'+targets[p.id]);
    assert.equal(call.redirect,'error');
    assert.equal(body.model,data.model);
    assert.deepEqual(JSON.parse(body.messages.at(-1).content),{question:'hello'});
    assert(!call.body.includes(key));
    if(p.id==='claude'){
      assert.equal(call.headers['x-api-key'],key);
      assert.equal(body.system,'system');
      assert(body.max_tokens>0);
    }else{
      assert.equal(call.headers.Authorization,'Bearer '+key);
      assert.equal(body.messages[0].content,'system');
    }
  }
  assert(!JSON.stringify(api.list()).includes('test-secret'));
});

test('reject bad destinations, absent keys and unknown providers, hide upstream errors',async()=>{
  for(const value of ['http://example.org','https://user:pass@example.org','https://example.org?key=secret']){
    assert.throws(()=>createProviders({RIAYN_BASE_URL:value}));
  }
  let calls=0;
  const api=createProviders({RIAYN_BASE_URL:'http://127.0.0.1:1234/v1/'},async url=>{
    calls++;
    assert.equal(url,'http://127.0.0.1:1234/v1/chat/completions');
    return new Response('secret',{status:429});
  });
  for(const provider of ['bogus','deepseek','constructor']){
    await assert.rejects(api.ask({provider,model:'foo'},'s',{}),ModelError);
  }
  assert.equal(calls,0);
  await assert.rejects(api.ask({provider:'custom',model:'foo'},'s',{}),e=>e.status===502&&/429/.test(e.message)&&!e.message.includes('secret'));
  assert.equal(calls,1);
});

test('only same-origin clients can add and remove temporary keys, never fall back to Codex',async t=>{
  let calls=0,codex=0;
  const providers=createProviders({},async(url,opts)=>{
    calls++;
    assert.equal(opts.headers.Authorization,'Bearer temp-key');
    return Response.json({choices:[{message:{content:'ok'}}]});
  });
  const server=readerServer('<body></body>',async()=>{codex++;return 'fallback'},providers);
  server.listen(0,'127.0.0.1');
  await once(server,'listening');t.after(()=>server.close());
  const base='http://127.0.0.1:'+server.address().port;
  const post=(path,body,origin=base)=>fetch(base+path,{method:'POST',body:JSON.stringify(body),
    headers:{Origin:origin,'Content-Type':'application/json','X-Reader':'1'}});
  const choice={provider:'qwen',model:'qwen-plus'},setup={...choice,key:'temp-key'};
  const ask=()=>post('/ask',{...choice,question:'hello',title:'test',context:'abc',quote:''});
  assert.equal((await post('/models',setup,'https://example.org')).status,403);
  assert.equal((await ask()).status,400);
  const config=await post('/models',setup);
  assert.equal(config.status,200);
  assert(!(await config.text()).includes(setup.key));
  assert(!(await (await fetch(base+'/models')).text()).includes(setup.key));
  assert.deepEqual(await (await ask()).json(),{answer:'ok'});
  await post('/models',{...choice,remove:true});
  assert.equal((await ask()).status,400);
  assert.equal(calls,1);assert.equal(codex,0);
});
