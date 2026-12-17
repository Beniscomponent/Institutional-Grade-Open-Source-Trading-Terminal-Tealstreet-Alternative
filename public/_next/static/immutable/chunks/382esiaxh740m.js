;!function(){try { var e="undefined"!=typeof globalThis?globalThis:"undefined"!=typeof global?global:"undefined"!=typeof window?window:"undefined"!=typeof self?self:{},n=(new e.Error).stack;n&&((e._debugIds|| (e._debugIds={}))[n]="38cd98c4-f699-a64c-7091-ebafdaf303c8")}catch(e){}}();
(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,480247,e=>{"use strict";var t=e.i(726586),o=e.i(77368),a=e.i(124762);let d=(0,t.atom)(e=>(e(o.featureFlagsDbAtom),!!(0,a.getFeatureFlags)().MODULE_SANDBOX_DEFAULT));d.debugLabel="moduleSandboxEnabledAtom",e.s(["moduleSandboxEnabledAtom",0,d])},317427,e=>{"use strict";var t=e.i(843476),o=e.i(271645),a=e.i(444307),d=e.i(480247),i=e.i(135458),l=e.i(820185),s=e.i(462731),r=e.i(60863),u=e.i(186227),n=e.i(185842),m=e.i(697040),c=e.i(562755),p=e.i(779704),v=e.i(32539);e.s(["CustomModule",0,({width:e,height:f,style:g,tabId:y,panelId:h})=>{let[b,M]=o.default.useState(""),[E,S]=o.default.useState(),[C,T]=o.default.useState(),[x,R]=o.default.useState(),[_,A]=o.default.useState(),[D,I]=o.default.useState(!1),[O,L]=(0,v.useTabStateField)(y,"customModuleId"),[V,j]=o.default.useState(0),F=(0,a.useAtomValue)(d.moduleSandboxEnabledAtom),U=o.default.useCallback(e=>{if(e)if(e.startsWith("template:")){let t=e.replace("template:",""),o=m.MODULE_TEMPLATES[t];o&&(M(o.code),S(void 0),T(void 0),R(void 0))}else e.startsWith("temp-")?i.CustomModuleRegistry.getModule(e).then(t=>{if(t)M(t.code),S(t.metadata.apiVersion),T(t.metadata.runtimeMode),R(t.metadata.approvedRpcVerbs);else{let t=e.match(/^temp-([^-]+)-/);if(t){let o=t[1],a=m.MODULE_TEMPLATES[o];a?(i.CustomModuleRegistry.registerModule(e,a.code,{name:`${a.name} (Template)`,description:a.description,author:"System Template",version:"1.0.0"}),M(a.code)):(L(void 0),M("")),S(void 0),T(void 0),R(void 0)}}}):i.CustomModuleRegistry.getModule(e).then(e=>{e?(M(e.code),S(e.metadata.apiVersion),T(e.metadata.runtimeMode),R(e.metadata.approvedRpcVerbs)):(L(void 0),M(""),S(void 0),T(void 0),R(void 0))}).catch(e=>{console.error("Failed to load module:",e),L(void 0),M(""),S(void 0),T(void 0),R(void 0)});else S(void 0),T(void 0),R(void 0),M(`
// Custom Module
const Component = () => {
  const { antd, useTranslation } = api;
  const { t } = useTranslation();
  const { Card, Empty } = antd;
  const { CodeOutlined } = api.icons;
  
  return (
    <Card style={{ height: '100%' }}>
      <Empty
        description=""
        image={Empty.PRESENTED_IMAGE_SIMPLE}
      >
        <div style={{
          paddingTop: 'var(--spacing-base)',
          fontSize: 'var(--font-size-h3)',
          color: 'rgba(255,255,255,0.85)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 'var(--spacing-sm)'
        }}>
          <span>{t('trade.custom-module-click-gear-start')}</span>
          <CodeOutlined style={{ fontSize: 'var(--icon-md)' }} />
          <span>{t('trade.custom-module-click-gear-end')}</span>
        </div>
        <div style={{ marginTop: 'var(--spacing-md)', fontSize: 'var(--font-size-body)', color: 'rgba(255,255,255,0.45)' }}>
          {t('trade.custom-module-empty-description')}
        </div>
      </Empty>
    </Card>
  );
};
      `)},[L]),N=o.default.useCallback(async()=>{try{let e=await r.moduleStorage.getGlobalModule(),t=e?.runtime_mode===u.SANDBOX_MODULE_RUNTIME_MODE&&e.sync_policy===n.SYNCED_MODULE_SYNC_POLICY&&""!==e.code.trim();A(t?e.code:void 0)}catch(e){console.error("Failed to load global module:",e),A(void 0)}finally{I(!0)}},[]);o.default.useEffect(()=>i.CustomModuleRegistry.subscribe(async()=>{if(N(),O&&!O.startsWith("template:")&&!O.startsWith("temp-"))try{let e=await i.CustomModuleRegistry.getModule(O);if(e){let t=e.code,o=e.metadata.apiVersion,a=e.metadata.runtimeMode,d=e.metadata.approvedRpcVerbs;S(o),T(a),R(d),M(e=>e!==t?(j(e=>e+1),t):e)}else L(void 0),U(void 0),j(e=>e+1)}catch(e){console.error("Failed to reload module:",e)}}),[O,U,N,L]),o.default.useEffect(()=>{U(O)},[O,U]),o.default.useEffect(()=>{N()},[N]);let P=(0,u.shouldRunModuleInSandbox)(C,F);return(0,t.jsx)("div",{style:{width:"100%",height:"100%",display:"flex",flexDirection:"column"},children:(0,t.jsx)(c.ModuleErrorBoundary,{moduleName:`custom-${O||"default"}`,children:P&&!D?(0,t.jsx)("div",{style:{flex:1,minHeight:0,display:"flex",alignItems:"center",justifyContent:"center"},children:(0,t.jsx)(p.Spinner,{})}):P?(0,t.jsx)(s.ModuleFrame,{code:b,globalCode:_,width:e,height:f,moduleId:O,tabId:y,panelId:h,apiVersion:E,approvedRpcVerbs:x}):(0,t.jsx)(l.CustomModule,{code:b,width:e,height:f,style:{flex:1,minHeight:0},tabId:y,panelId:h,apiVersion:E},V)})})}])}]);

//# debugId=38cd98c4-f699-a64c-7091-ebafdaf303c8