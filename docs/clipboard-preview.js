import {candidates,validatePDF,readPDFClipboard} from './clipboard.js';
const $=id=>document.getElementById(id);
let seq=0;
function report(s){$('result').textContent=s}
async function receive(file,id){try{await validatePDF(file);if(id===seq)report('PDF recibido correctamente · '+file.size+' bytes. No se guardó el archivo.')}catch(e){if(id===seq)report(e.message)}}
$('file').onchange=()=>{const f=$('file').files[0];const id=++seq;$('file').value='';if(f)receive(f,id)};
$('paste').onclick=async()=>{const id=++seq;try{await receive(await readPDFClipboard(navigator.clipboard),id)}catch(e){if(id===seq)report('Lectura directa no disponible: '+(e.name||'Error')+'. Prueba el pegado manual.')}};
$('zone').addEventListener('paste',e=>{e.preventDefault();const id=++seq;const f=candidates(e.clipboardData);const types=Array.from(e.clipboardData?.types||[]).join(', ');if(f.length===1)receive(f[0],id);else report('Archivos recibidos: '+f.length+' · Tipos: '+(types||'ninguno')+'. No se leyó texto ni enlaces.')});
$('zone').addEventListener('input',()=>{$('zone').textContent=' '});
$('clear').onclick=()=>{seq++;$('file').value='';$('zone').textContent=' ';report('Sin documento.')};
