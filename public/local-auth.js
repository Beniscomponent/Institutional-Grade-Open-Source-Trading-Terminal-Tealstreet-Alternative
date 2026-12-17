(()=>{
 const form=document.querySelector('#auth-form'),register=location.pathname==='/auth/register';
 const set=(id,text)=>document.getElementById(id).textContent=text;
 if(register){set('title','Create your account');set('description','Choose a login for your local trading workspace.');set('submit','Create account');for(const id of ['name-label','confirm-label','password-hint'])document.getElementById(id).hidden=false;form.elements.password.minLength=12;form.elements.password.autocomplete='new-password';}
 const link=document.createElement('a');link.href=register?'/auth/login':'/auth/register';link.textContent=register?'Sign in':'Create an account';set('switch',register?'Already have an account? ':'New to this installation? ');document.getElementById('switch').append(link);
 fetch('/__local/auth/status').then(r=>r.json()).then(status=>{if(!status.registered&&!register)location.replace('/auth/register');}).catch(()=>set('error','The local service is unavailable. Reopen the app and try again.'));
 form.onsubmit=async event=>{
  event.preventDefault();set('error','');const button=document.getElementById('submit');
  if(register&&form.elements.password.value!==form.elements.confirm.value){set('error','Passwords do not match.');return;}
  button.disabled=true;
  try{const response=await fetch(location.pathname,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:form.elements.name.value,username:form.elements.username.value,password:form.elements.password.value})});const result=await response.json();if(!response.ok)throw Error(result.error||'Unable to continue.');form.reset();location.replace(result.redirect||'/trade');}
  catch(error){set('error',error.message);}finally{button.disabled=false;}
 };
})();
