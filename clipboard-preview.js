import {candidates,validatePDF} from './clipboard.js';
import {decodePDF} from './base64.js';
const $=id=>document.getElementById(id);
let seq=0;
function report(s){$('result').textContent=s}
async function receive(file,id,source){try{await validatePDF(file);if(id!==seq)return;const hash=await crypto.subtle.digest('SHA-256',await file.arrayBuffer());if(id===seq)report('PDF recibido correctamente · '+file.size+' bytes · '+source+'. SHA-256: '+Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('')+'. No se guardó el archivo.')}catch(e){if(id===seq)report(e.message)}}
async function receiveText(text,id){try{await receive(await decodePDF(text),id,'Base64')}catch(e){if(id===seq)report(e.message)}}
$('file').onchange=()=>{const f=$('file').files[0];const id=++seq;$('file').value='';if(f)receive(f,id,'Archivos')};
$('paste').onclick=async()=>{const id=++seq;try{if(!navigator.clipboard?.readText)throw Error('Lectura no disponible');const text=await navigator.clipboard.readText();await receiveText(text,id)}catch(e){if(id===seq)report('Lectura directa no disponible: '+e.name+'. Usa el pegado manual.')}};
$('zone').addEventListener('paste',e=>{e.preventDefault();const id=++seq;const f=candidates(e.clipboardData);if(f.length===1)receive(f[0],id,'PDF directo');else if(f.length>1)report('Pega un solo PDF.');else receiveText(e.clipboardData?.getData('text/plain')||'',id)});
$('zone').addEventListener('input',()=>{$('zone').value=''});
$('clear').onclick=()=>{seq++;$('file').value='';$('zone').value='';report('Sin documento.');};
