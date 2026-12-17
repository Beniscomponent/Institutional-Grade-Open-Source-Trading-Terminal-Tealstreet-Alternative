// Compatibility page for sign-out links from earlier browser builds.
const form=document.getElementById('signout');
async function signOut(event){
 event?.preventDefault();
 try{
  try{await globalThis.__schizoTerminalDeviceVault?.flush();}catch{}
  const response=await fetch('/auth/logout',{method:'POST',credentials:'same-origin',redirect:'manual'});
  if(!response.ok&&response.type!=='opaqueredirect'&&response.status!==303)throw Error();
  location.replace('/auth/login?prompt=login');
 }
 catch{form.querySelector('button').textContent='Retry sign out';}
}
form?.addEventListener('submit',signOut);
signOut();
