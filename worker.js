import { configure, decrypt, inspect, check } from './vendor/index.js';
configure({wasmUrl:new URL('./vendor/qpdf.wasm',import.meta.url)});
self.onmessage=async({data})=>{
try{
const input=new Uint8Array(data.bytes);
const before=await inspect(input,data.password);
if(before.pageCount===null)throw new Error('PASSWORD_REQUIRED');
const result=await decrypt(input,data.password);
const after=await inspect(result.bytes);
const verified=await check(result.bytes);
if(after.encrypted||after.needsPassword||after.pageCount!==before.pageCount)throw new Error('VALIDATION_FAILED');
const bytes=result.bytes.slice();
self.postMessage({bytes,pages:after.pageCount,warning:!!(result.warnings?.length||verified.warnings?.length||before.warnings?.length||after.warnings?.length)},[bytes.buffer]);
}catch(e){self.postMessage({error:e.code==='WRONG_PASSWORD'||e.message==='PASSWORD_REQUIRED'?'Contraseña incorrecta o requerida.':'No se pudo generar una copia verificable. El PDF puede estar dañado o el motor no disponible.'})}
};