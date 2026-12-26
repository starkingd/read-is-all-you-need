// Loaded by the loopback server only. The selection is per tab.
;(()=>{
  const q=document.getElementById('question');
  if(!q)return;
  const open=document.createElement('button'),dialog=document.createElement('dialog');
  open.id='readerModel';
  open.setAttribute('aria-haspopup','dialog');
  open.type='button';
  open.textContent='模型 · Codex CLI  ▾';
  q.before(open);
  dialog.id='modelDialog';
  dialog.setAttribute('aria-labelledby','modelTitle');
  dialog.innerHTML=`
  <style>
  #readerModel{display:block;max-width:100%;margin:6px 0;padding:4px 9px;background:#eff7f4;color:#106453;border:1px solid #cfe3dc;border-radius:7px;font:500 13px/1.55 system-ui;white-space:nowrap;text-overflow:ellipsis;overflow:hidden;cursor:pointer}
  #modelDialog{box-sizing:border-box;border:1px solid #dfe7e3;border-radius:18px;padding:22px;width:min(410px,94vw);max-height:90dvh;background:#fff;color:#18352e;font:14px/1.55 system-ui;box-shadow:0 18px 65px #142f2638}
  #modelDialog::backdrop{background:#142f265c}
  #modelDialog h2{margin:0;font:650 19px/1.5 system-ui;color:#17382f;border:0;padding:0}
  #modelDialog label{display:block;font:600 13px/1.6 system-ui;margin-top:14px;color:#21483b}
  #modelDialog :is(input,select){width:100%;min-width:0;box-sizing:border-box;height:42px;display:block;padding:6px 10px;border:1px solid #bdd2ca;border-radius:7px;margin:5px 0;color:#17382f;background:white;font:15px system-ui}
  #modelDialog small{font:12px/1.6 system-ui;color:#537168;overflow-wrap:anywhere}
  #modelDialog button{font:500 14px/1.5 system-ui;cursor:pointer;padding:8px 14px;border-radius:8px;background:#f2f6f4;color:#1c5040;border:0}
  #modelDialog #useModel{background:#086b56;color:#fff}
  #modelDialog #forgetKey{color:#9c3925;background:transparent;font-size:12px;padding:3px 0}
  #modelDialog [hidden]{display:none!important}
  #modelDialog [role=alert]{color:#9c3925;font-size:13px}
  </style>
  <h2 id="modelTitle">选择问答模型</h2>
  <label>模型厂商<select id="provider"><option value="codex">Codex CLI · 本机登录</option></select></label>
  <div id="apiFields" hidden>
    <small id="destination"></small>
    <label>模型 ID<input id="modelId" autocomplete="off" maxlength="180" spellcheck="false" placeholder="填写已开通的模型或接入点 ID"></label>
    <label>API Key<input id="modelKey" type="password" autocomplete="off" maxlength="8192"></label>
    <small id="keyState"></small>
    <button id="forgetKey" hidden>清除临时密钥</button>
  </div>
  <p><small id="modelInfo"></small></p>
  <div role="alert"></div>
  <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px"><button id="cancelModel">取消</button><button id="useModel">使用此模型</button></div>`;
  document.body.append(dialog);
  const find=s=>dialog.querySelector(s);
  const provider=find('#provider'),model=find('#modelId'),key=find('#modelKey'),err=find('[role=alert]'),use=find('#useModel'),forget=find('#forgetKey');
  let choices=[],active={provider:'codex'};
  const storage='riayn.selection.v1';
  function choose(value){
    active=value;
    window.readerModelChoice=value;
    const p=choices.find(x=>x.id===value.provider);
    open.textContent='模型 · '+(p?p.label+' / '+value.model:'Codex CLI')+'  ▾';
    open.title=open.textContent;
    try{sessionStorage.setItem(storage,JSON.stringify(value))}catch{}
  }
  function show(){
    const p=choices.find(x=>x.id===provider.value);
    key.value='';err.textContent='';
    find('#apiFields').hidden=!p;
    find('#modelInfo').textContent=p?'发送时，问题、选段及相关上下文会提交给所选接口，可能产生费用。切换厂商后，追问可能包含此前的对话。':'使用本机已登录的 Codex CLI。无需填写 API Key。';
    if(!p)return;
    model.value=p.id===active.provider?active.model:p.model;
    find('#destination').textContent='请求地址 · '+p.host;
    key.placeholder=p.configured?'已配置，留空沿用原密钥':p.optional?'本地接口可留空':'粘贴该厂商的 API Key';
    find('#keyState').textContent='临时密钥仅保存在本机服务内存，重启后清除。也可预设环境变量 '+p.keyName+'。';
    forget.hidden=!p.temporary;
  }
  async function load(){
    const res=await fetch('/models',{cache:'no-store'});
    if(!res.ok)throw Error();
    choices=await res.json();
    provider.options.length=1;
    for(const p of choices)provider.add(new Option(p.label,p.id));
  }
  open.onclick=async()=>{
    open.disabled=true;
    try{
      await load();provider.value=active.provider;show();dialog.showModal();
    }catch{alert('无法加载模型列表，请检查本机服务并刷新。')}
    finally{open.disabled=false}
  };
  provider.onchange=show;
  find('#cancelModel').onclick=()=>dialog.close();
  dialog.onclose=()=>{key.value=''};
  dialog.addEventListener('keydown',e=>e.stopPropagation());
  async function save(remove){
    const value={provider:provider.value};
    if(value.provider==='codex'){choose(value);dialog.close();return}
    value.model=model.value.trim();
    use.disabled=forget.disabled=provider.disabled=true;
    err.textContent='';
    try{
      const response=await fetch('/models',{method:'POST',headers:{'Content-Type':'application/json','X-Reader':'1'},
        body:JSON.stringify({...value,remove,key:remove?'':key.value.trim()})});
      const result=await response.json();
      if(!response.ok){err.textContent=result.error||'请检查模型配置。';return}
      choices=result;
      if(remove){show();err.textContent='临时密钥已清除。';return}
      choose(value);dialog.close();
    }catch{err.textContent='无法连接本机服务，请重试。'}
    finally{use.disabled=forget.disabled=provider.disabled=false}
  }
  use.onclick=()=>save(false);
  forget.onclick=()=>save(true);
  try{
    const cached=JSON.parse(sessionStorage.getItem(storage));
    if(cached?.provider&&cached.provider!=='codex'&&cached.model){
      active={provider:cached.provider,model:cached.model};
      window.readerModelChoice=active;
      open.textContent='模型 · '+active.provider+' / '+active.model+'  ▾';
      load().then(()=>{if(choices.some(x=>x.id===active.provider))choose(active)}).catch(()=>{});
    }
  }catch{}
})();
