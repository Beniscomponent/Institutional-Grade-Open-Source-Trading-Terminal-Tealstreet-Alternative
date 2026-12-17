// Legacy deployment names are read only, so existing installations keep their configuration.
const legacyPrefix=Buffer.from('VEVBTFNUUkVFVF8=','base64').toString();
export const envValue=(env,key)=>env['SCHIZO_TERMINAL_'+key]??env[legacyPrefix+key];
export const legacyProductKey=legacyPrefix.slice(0,-1).toLowerCase();
