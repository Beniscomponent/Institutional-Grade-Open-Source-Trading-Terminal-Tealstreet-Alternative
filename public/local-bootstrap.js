/* Independent local host integration for the recovered client. */
(()=>{
 const compatibility=globalThis.__schizoTerminalStoredData;
 const identityRequest=new XMLHttpRequest();identityRequest.open('GET','/auth/profile',false);identityRequest.send();
 if(identityRequest.status!==200){location.replace('/auth/login');return;}
 const localIdentity=JSON.parse(identityRequest.responseText),scope='ts-local:'+localIdentity.sub+':';
 globalThis.__schizoTerminalLocalPrompt=(message,value='')=>new Promise(resolve=>{
  const dialog=document.createElement('dialog');dialog.setAttribute('aria-label','Local input');dialog.style.cssText='background:#14202b;color:#e8f4fa;border:1px solid #446475;border-radius:8px;padding:24px;font:14px system-ui;min-width:300px';
  const form=document.createElement('form');form.method='dialog';const label=document.createElement('label');label.textContent=message;label.style.display='block';const input=document.createElement('input');input.value=value;input.style.cssText='display:block;margin:12px 0 20px;padding:10px;background:#0c151d;color:inherit;border:1px solid #446475;width:280px';label.append(input);form.append(label);
  const cancel=document.createElement('button');cancel.type='button';cancel.textContent='Cancel';const save=document.createElement('button');save.type='submit';save.textContent='Save';for(const button of [cancel,save]){button.style.cssText='padding:8px 16px;margin-right:8px;background:#25454d;color:inherit;border:1px solid #446475;border-radius:4px';form.append(button);}
  let answer=null;cancel.onclick=()=>dialog.close();form.onsubmit=event=>{event.preventDefault();answer=input.value;dialog.close();};dialog.onclose=()=>{dialog.remove();resolve(answer);};dialog.append(form);document.body.append(dialog);dialog.showModal();input.focus();input.select();
 });
 // The recovered app normally stores exchange credentials in browser localStorage.
 // Keep its synchronous interface while persisting account records only to the
 // AES-GCM/Windows-DPAPI local backend. Credentials never enter browser storage.
 const get=Storage.prototype.getItem,set=Storage.prototype.setItem,remove=Storage.prototype.removeItem;
 const nativeKey=Storage.prototype.key,nativeLength=Object.getOwnPropertyDescriptor(Storage.prototype,'length').get;
 if(localIdentity.localMigrationOwner){const old=[];for(let i=0;i<nativeLength.call(localStorage);i++){const key=nativeKey.call(localStorage,i);if(key&&!key.startsWith('ts-local:')&&key!=='accounts')old.push(key);}for(const key of old){if(get.call(localStorage,scope+key)===null)set.call(localStorage,scope+key,get.call(localStorage,key));remove.call(localStorage,key);}}
 const legacy=localIdentity.localMigrationOwner?get.call(localStorage,'accounts'):null;let accounts='[]',pending=Promise.resolve();
 const request=new XMLHttpRequest();request.open('GET','/__local/accounts',false);request.send();
 if(request.status!==200)throw Error('Local encrypted account storage unavailable');
 accounts=request.responseText;
 const persist=()=>{const snapshot=accounts;pending=pending.catch(()=>{}).then(()=>fetch('/__local/accounts',{method:'POST',headers:{'Content-Type':'application/json'},body:snapshot})).then(r=>{if(!r.ok)throw Error('Account storage write failed');remove.call(localStorage,'accounts');}).catch(error=>{console.error(error.message);throw error;});};
 if(legacy){try{const old=JSON.parse(legacy);if(Array.isArray(old)&&old.length){accounts=legacy;persist();}}catch{}}
 Storage.prototype.getItem=function(key){if(this===localStorage&&key==='accounts')return accounts;const value=get.call(this,scope+key);return value??get.call(this,scope+(compatibility?.previous(String(key))??key));};
 Storage.prototype.setItem=function(key,value){if(this===localStorage&&key==='accounts'){accounts=String(value);persist();return;}const previous=compatibility?.previous(String(key));if(previous&&previous!==key)remove.call(this,scope+previous);return set.call(this,scope+key,value);};
 Storage.prototype.removeItem=function(key){if(this===localStorage&&key==='accounts'){accounts='[]';persist();return;}remove.call(this,scope+(compatibility?.previous(String(key))??key));return remove.call(this,scope+key);};
 const scopedKeys=storage=>{const keys=[];for(let i=0;i<nativeLength.call(storage);i++){const key=nativeKey.call(storage,i);if(key?.startsWith(scope))keys.push(key);}return keys;};
 Storage.prototype.key=function(index){const key=scopedKeys(this)[index]?.slice(scope.length);return key===undefined?null:compatibility?.rename(key)??key;};
 Storage.prototype.clear=function(){for(const key of scopedKeys(this))remove.call(this,key);};
 Object.defineProperty(Storage.prototype,'length',{configurable:true,get(){return scopedKeys(this).length;}});
 // The network wrapper binds this final save to the page's original profile.
 // An old tab must never save its keys into a different signed-in account.
 window.addEventListener('pagehide',()=>fetch('/__local/accounts',{method:'POST',headers:{'Content-Type':'application/json'},body:accounts,keepalive:true}).catch(()=>{}));
 localStorage.setItem('schizoterminal:exchangeServerPreference',JSON.stringify('disabled'));
 localStorage.setItem('schizoterminal:exchangeServerEnabled','false');
 const original=window.fetch.bind(window);
 window.fetch=(input,options)=>{
  const value=typeof input==='string'?input:input instanceof URL?input.href:input.url;
  try{const url=new URL(value,location.href);if(/(^|\.)schizoterminal\.invalid$/.test(url.hostname)){
   if(/log-ingest|snapshot-ingest/.test(url.hostname))return Promise.resolve(new Response('{}',{status:200,headers:{'Content-Type':'application/json'}}));
   if(/^(preview|trade|www)\./.test(url.hostname))return original(location.origin+url.pathname+url.search,options);
   if(url.hostname==='time.schizoterminal.invalid')return original('/__local/time',options);
   if(url.pathname.includes('/announcements'))return Promise.resolve(new Response('[]',{status:200,headers:{'Content-Type':'application/json'}}));
  }}catch{}return original(input,options);
 };
 window.addEventListener('DOMContentLoaded',()=>{const a=document.createElement('a');a.href='/__local';a.textContent='LOCAL';a.title='Local profile and service status';a.style.cssText='position:fixed;bottom:6px;left:8px;z-index:999999;font:10px monospace;color:#71e6da;background:#102323;padding:4px 7px;border:1px solid #335b57;border-radius:3px;text-decoration:none';document.body.append(a);});
 setInterval(async()=>{try{const r=await fetch('/auth/profile');if(r.status===401||r.ok&&(await r.json()).sub!==localIdentity.sub)location.replace('/auth/login');}catch{}},15000);
})();
