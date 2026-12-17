// A drag that starts inside a dialog must not turn into an outside dismissal.
export function dismissDialogOnBackdrop(dialog){
 let pressedOutside=false;
 const outside=event=>{const r=dialog.getBoundingClientRect();return event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom;};
 const down=event=>{pressedOutside=event.button===0&&outside(event);};
 const click=event=>{const close=pressedOutside&&outside(event);pressedOutside=false;if(close&&dialog.open)dialog.close();};
 const cancel=()=>{pressedOutside=false;};
 const cleanup=()=>{dialog.removeEventListener('pointerdown',down);dialog.removeEventListener('click',click);dialog.removeEventListener('pointercancel',cancel);};
 dialog.addEventListener('pointerdown',down);dialog.addEventListener('click',click);dialog.addEventListener('pointercancel',cancel);dialog.addEventListener('close',cleanup,{once:true});
 return cleanup;
}
