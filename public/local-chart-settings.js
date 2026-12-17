/* TradingView runs in another frame, whose Storage prototype is not scoped by
 * the parent bootstrap. Its settings adapter keeps preferences in the signed-in
 * parent's profile, including dismissed onboarding hints. */
(()=>{
 const prefix='tradingview.';
 const adapter={
  get initialSettings(){
   // A nonempty snapshot also prevents the chart from importing unscoped frame
   // storage into a new user's profile. The legacy owner migration runs first.
   const settings=Object.assign(Object.create(null),{'local.profileStorage':'1'});
   for(let i=0;i<localStorage.length;i++){
    const key=localStorage.key(i);
    if(key?.startsWith(prefix)){const value=localStorage.getItem(key);if(value!==null)settings[key.slice(prefix.length)]=value;}
   }
   return settings;
  },
  setValue(key,value){localStorage.setItem(prefix+key,String(value));},
  removeValue(key){localStorage.removeItem(prefix+key);}
 };
 globalThis.__schizoTerminalLocalChartSettingsAdapter=()=>adapter;
})();
