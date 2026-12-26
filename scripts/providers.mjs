import {readFileSync} from 'node:fs';

export const modelPicker=readFileSync(new URL('../assets/models.js',import.meta.url),'utf8');

// The browser may select an ID and model, never the destination of a stored key.
const presets=[
  ['deepseek','DeepSeek','DEEPSEEK','https://api.deepseek.com','deepseek-flash'],
  ['qwen','通义千问 · 百炼（北京）','DASHSCOPE','https://dashscope.aliyuncs.com/compatible-mode/v1','qwen-plus'],
  ['ark','豆包 · 火山方舟（北京）','ARK','https://ark.cn-beijing.volces.com/api/v3',''],
  ['kimi','Kimi · 月之暗面','MOONSHOT','https://api.moonshot.cn/v1','kimi-k2.5'],
  ['glm','智谱 GLM','ZHIPU','https://open.bigmodel.cn/api/paas/v4','glm-4.5-air'],
  ['siliconflow','硅基流动','SILICONFLOW','https://api.siliconflow.cn/v1',''],
  ['openai','OpenAI','OPENAI','https://api.openai.com/v1','gpt-4.1-mini'],
  ['gemini','Google Gemini','GEMINI','https://generativelanguage.googleapis.com/v1beta/openai','gemini-2.5-flash'],
  ['claude','Anthropic Claude','ANTHROPIC','https://api.anthropic.com/v1','claude-haiku-4-5'],
];

export class ModelError extends Error {
  constructor(message,status=400){super(message);this.status=status}
}
function customBase(raw){
  let u;
  try{u=new URL(raw)}catch{throw new Error('Invalid RIAYN_BASE_URL')}
  const local=['localhost','127.0.0.1','[::1]'].includes(u.hostname);
  if(u.username||u.password||u.search||u.hash||!(u.protocol==='https:'||local&&u.protocol==='http:'))
    throw new Error('RIAYN_BASE_URL requires HTTPS or loopback HTTP and no credentials, query or fragment');
  return u.href.replace(/\/+$/,'');
}

export function createProviders(env=process.env,request=fetch){
  const rows=[...presets];
  if(env.RIAYN_BASE_URL)rows.push(['custom','自定义兼容接口','RIAYN',customBase(env.RIAYN_BASE_URL),'']);
  const providers=new Map(rows.map(([id,label,prefix,base,model])=>[id,{
    id,label,base,keyName:prefix+'_API_KEY',model:env[prefix+'_MODEL']||model,
    optional:id==='custom'&&['localhost','127.0.0.1','[::1]'].includes(new URL(base).hostname)
  }]));
  const keys=new Map();
  const keyFor=p=>keys.get(p.id)||env[p.keyName]?.trim();
  function list(){
    return Array.from(providers.values(),p=>({
      id:p.id,label:p.label,host:new URL(p.base).host,model:p.model,optional:p.optional,
      keyName:p.keyName,configured:!!keyFor(p),temporary:keys.has(p.id)
    }));
  }
  function select({provider,model}){
    const p=providers.get(provider);
    if(!p)throw new ModelError('请选择可用的模型厂商。');
    if(typeof model!=='string'||!/^[\w./:@+-]{1,180}$/.test(model))throw new ModelError('请填写正确的模型或接入点 ID。');
    return p;
  }
  async function configure(req,send){
    // Caller checks host, origin and JSON content type.
    if(req.headers['x-reader']!=='1')return send(403,{});
    let raw='';
    req.setEncoding('utf8');
    for await(const part of req){raw+=part;if(raw.length>10000)return send(413,{error:'配置过长。'})}
    try{
      const data=JSON.parse(raw);
      if(data.remove===true&&providers.has(data.provider)){
        keys.delete(data.provider);
      }else{
        const p=select(data);
        if(typeof data.key!=='string'||!/^[\x21-\x7e]{0,8192}$/.test(data.key))throw new ModelError('请检查 API Key 格式。');
        if(!data.key&&!keyFor(p)&&!p.optional)throw new ModelError('请先填写 API Key 或设置 '+p.keyName+'。');
        if(data.key)keys.set(p.id,data.key);
        p.model=data.model;
      }
      return send(200,list());
    }catch(e){return send(400,{error:e instanceof ModelError?e.message:'请检查模型配置。'})}
  }
  async function ask(choice,instruction,context,signal){
    const p=select(choice),key=keyFor(p);
    if(!key&&!p.optional)throw new ModelError('请重新配置 '+p.label+' 的 API Key。');
    const claude=p.id==='claude';
    const headers={'Content-Type':'application/json'};
    const messages=[{role:'user',content:JSON.stringify(context)}];
    const payload={model:choice.model,messages};
    if(claude){
      headers['x-api-key']=key;
      headers['anthropic-version']='2023-06-01';
      payload.system=instruction;
      payload.max_tokens=4096;
    }else{
      if(key)headers.Authorization='Bearer '+key;
      messages.unshift({role:'system',content:instruction});
    }
    const timeout=AbortSignal.timeout(120000);
    const stop=signal?AbortSignal.any([signal,timeout]):timeout;
    try{
      const res=await request(p.base+(claude?'/messages':'/chat/completions'),{
        method:'POST',headers,body:JSON.stringify(payload),redirect:'error',signal:stop
      });
      if(!res.ok){
        await res.body?.cancel();
        const reason=({400:'请检查模型 ID 和输入长度',401:'请检查 API Key',402:'请检查可用余额',403:'请检查模型权限和区域',404:'请检查接口地址和模型 ID',413:'上下文过长',429:'请检查额度或稍后重试'})[res.status]||'请稍后重试';
        throw new ModelError(p.label+' 返回 '+res.status+'，'+reason+'。',502);
      }
      const data=await res.json();
      const content=claude?data?.content:data?.choices?.[0]?.message?.content;
      const text=Array.isArray(content)?content.filter(c=>c?.type==='text'&&typeof c.text==='string').map(c=>c.text).join('\n'):content;
      if(typeof text!=='string'||!text.trim())throw new ModelError('模型未返回文字回答，请检查模型或重试。',502);
      return text.trim();
    }catch(e){
      if(e instanceof ModelError)throw e;
      throw new ModelError(timeout.aborted?'模型请求超时，请重试。':'无法获取模型回答，请检查网络和接口地址。',502);
    }
  }
  return {list,configure,ask};
}
