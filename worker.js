import createModule from './vendor/qpdf.js';
import {processPDF} from './engine.js';
self.onmessage=async({data})=>{try{const result=await processPDF(createModule,new Uint8Array(data.bytes),data.password,{locateFile:()=>new URL('./vendor/qpdf.wasm',import.meta.url).href});self.postMessage(result,[result.bytes.buffer])}catch(e){self.postMessage({error:e.message==='INPUT_OR_PASSWORD'?'Contraseña incorrecta o PDF no procesable.':'No se pudo verificar la salida del motor PDF.'})}};
