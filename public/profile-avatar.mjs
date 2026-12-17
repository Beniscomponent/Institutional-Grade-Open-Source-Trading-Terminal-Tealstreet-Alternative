let current,pending,dialog,returnFocus;
async function api(path,options){const response=await fetch('/community/api/'+path,{credentials:'same-origin',...options,headers:{'Content-Type':'application/json',...options?.headers}});const result=await response.json();if(!response.ok)throw Error(result.error??'Your profile could not be saved.');return result;}
export function acceptProfile(value){current=value;window.dispatchEvent(new CustomEvent('schizo-profile',{detail:value}));if(dialog)updatePreview();}
async function load(){if(current)return current;return pending??=api('profile').then(value=>{acceptProfile(value);return value;}).finally(()=>pending=null);}
function updatePreview(){const preview=dialog.querySelector('.schizo-profile-preview');preview.replaceChildren();if(current?.avatarUrl){const image=document.createElement('img');image.src=current.avatarUrl;image.alt='Your profile picture';preview.append(image);}else preview.textContent=current?.nickname?.slice(0,1).toUpperCase()??'?';dialog.querySelector('[data-action="remove"]').disabled=!current?.avatarUrl;}
export async function prepareAvatar(file){
 if(!file||!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5*1024*1024)throw Error('Choose a JPEG, PNG or WebP picture up to 5 MB.');
 const bitmap=await createImageBitmap(file,{imageOrientation:'from-image'});
 try{
  if(!bitmap.width||!bitmap.height||bitmap.width>8192||bitmap.height>8192||bitmap.width*bitmap.height>24000000)throw Error('Choose a picture smaller than 24 megapixels.');
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const context=canvas.getContext('2d'),edge=Math.min(bitmap.width,bitmap.height);
  context.fillStyle='#1b2227';context.fillRect(0,0,256,256);context.drawImage(bitmap,(bitmap.width-edge)/2,(bitmap.height-edge)/2,edge,edge,0,0,256,256);
  const data=canvas.toDataURL('image/jpeg',.82).split(',')[1];if(!data||data.length>88*1024)throw Error('This image could not be prepared. Try another picture.');return data;
 }finally{bitmap.close();}
}
function createDialog(){
 dialog=document.createElement('dialog');dialog.className='schizo-profile-dialog';dialog.setAttribute('aria-labelledby','schizo-profile-title');
 dialog.innerHTML='<form method="dialog"><div class="schizo-profile-top"><span>YOUR ACCOUNT</span><button value="cancel" aria-label="Close profile">×</button></div><h2 id="schizo-profile-title">Profile picture</h2><p>Give your account a face. Your picture also appears beside your community messages.</p><div class="schizo-profile-preview" aria-label="Profile picture preview"></div><p class="schizo-profile-help">JPEG, PNG or WebP · Up to 5 MB<br>Automatically cropped to a square</p><input type="file" accept="image/jpeg,image/png,image/webp" hidden><p class="schizo-profile-error" role="status"></p><div class="schizo-profile-actions"><button type="button" data-action="remove">Remove picture</button><button type="button" data-action="upload">Upload picture</button></div></form>';
 document.body.append(dialog);dialog.addEventListener('close',()=>returnFocus?.focus());
 const input=dialog.querySelector('input'),error=dialog.querySelector('.schizo-profile-error'),upload=dialog.querySelector('[data-action="upload"]'),remove=dialog.querySelector('[data-action="remove"]');let busy=false;
 const save=async task=>{if(busy)return;busy=true;upload.disabled=remove.disabled=true;error.textContent='Saving…';try{const data=await task();acceptProfile({...current,...await api('avatar',{method:'POST',body:JSON.stringify({data})})});error.textContent='Picture saved.';}catch(e){error.textContent=e.message;}finally{busy=false;upload.disabled=false;remove.disabled=!current?.avatarUrl;input.value='';}};
 upload.onclick=()=>input.click();remove.onclick=()=>save(async()=>null);input.onchange=()=>{if(input.files[0])save(()=>prepareAvatar(input.files[0]));};
}
async function open(){returnFocus=document.activeElement;if(!dialog)createDialog();dialog.querySelector('.schizo-profile-error').textContent='Loading profile…';if(!dialog.open)dialog.showModal();try{await load();updatePreview();dialog.querySelector('.schizo-profile-error').textContent='';}catch(e){dialog.querySelector('.schizo-profile-error').textContent=e.message;}}
window.__schizoProfile={get current(){return current;},load,open};
// Chat is a same-origin iframe in both the web and desktop terminal.
window.addEventListener('message',event=>{if(event.origin!==location.origin||!event.source||![...document.querySelectorAll('iframe')].some(frame=>frame.contentWindow===event.source)||event.data?.type!=='schizo-profile-update')return;acceptProfile({...current,...event.data.profile});});
window.addEventListener('schizo-profile',event=>{for(const frame of document.querySelectorAll('iframe')){try{if(new URL(frame.src,location.href).origin===location.origin&&new URL(frame.src,location.href).pathname==='/community/chat')frame.contentWindow?.postMessage({type:'schizo-profile-update',profile:event.detail},location.origin);}catch{}}});
