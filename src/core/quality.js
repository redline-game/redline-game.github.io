// Decides once, at page load, whether to use the light renderer (Chromebooks, phones, integrated graphics).
let saved='auto';try{saved=JSON.parse(localStorage.getItem('redline.v2'))?.set?.quality||'auto'}catch{}
const forced=new URLSearchParams(globalThis.location?.search||'').get('q');export const WANT=forced||saved;
export const GPU=(()=>{try{const g=document.createElement('canvas').getContext('webgl2'),e=g.getExtension('WEBGL_debug_renderer_info');const n=e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):'';g.getExtension('WEBGL_lose_context')?.loseContext();return n}catch{return''}})();
const strong=/RTX|RX [5-9]\d{3}|M\d (Pro|Max|Ultra)/.test(GPU);const weak=!strong||/CrOS|Android|iPhone|iPad/.test((globalThis.navigator?.userAgent||''))||/UHD|HD Graphics|Mali|PowerVR|Adreno|SwiftShader|llvmpipe|Radeon\(TM\) (R[2-5]|Vega 3)/i.test(GPU)||(navigator.hardwareConcurrency||8)<=4;
/* graphics chips that really are slow start at a smaller picture; everything else on the light renderer draws at full sharpness */export const SLOW=/CrOS|Android/.test(globalThis.navigator?.userAgent||'')||/UHD|HD Graphics|Mali|PowerVR|Adreno|SwiftShader|llvmpipe|Radeon\(TM\) (R[2-5]|Vega 3)/i.test(GPU);
/* ECO: the leanest picture, for Chromebooks and other slow graphics chips */export const ECO=WANT==='eco'||(WANT==='auto'&&SLOW);export const LITE=ECO||WANT==='lite'||(WANT==='auto'&&weak);
export const START=ECO?'eco':LITE?'lite':WANT==='auto'?'high':WANT;
