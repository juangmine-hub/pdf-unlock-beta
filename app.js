import {candidates,validatePDF} from './clipboard.js';
import {decodePDF} from './base64.js';
const $=id=>document.getElementById(id);
let worker=null, output=null, url=null, generation=0, timer=null, selectedFile=null, selectionId=0;
const status=s=>{$('status').textContent=s};
function clearOutput(){if(url)URL.revokeObjectURL(url);url=null;output=null;$('result').hidden=true;$('download').removeAttribute('href')}
function cancel(){clearTimeout(timer);timer=null;generation++;worker?.terminate();worker=null;$('unlock').disabled=false;clearOutput()}
$('show').onchange=()=>{$('password').type=$('show').checked?'text':'password'};
function resetPassword(){$('password').value='';$('show').checked=false;$('password').type='password'}
function beginSelection(){cancel();resetPassword();selectedFile=null;$('selected').textContent='Ningún documento seleccionado';$('file').value='';return ++selectionId}
async function acceptFile(file,id){try{await validatePDF(file);if(id!==selectionId)return;selectedFile=file;$('selected').textContent=file.name+' · '+(file.size/1024).toFixed(0)+' KiB';status('PDF listo. Introduce la contraseña.')}catch(e){if(id===selectionId)status(e.message)}}
$('file').onchange=()=>{const f=$('file').files[0];const id=beginSelection();if(f)acceptFile(f,id)};
$('paste').onclick=async()=>{const id=beginSelection();try{const f=await decodePDF(await navigator.clipboard.readText());await acceptFile(f,id)}catch(e){if(id===selectionId)status('No se pudo obtener el PDF directamente. Mantén pulsada la zona de pegado o usa Adjuntar PDF.')}};
$('pastearea').addEventListener('paste',e=>{e.preventDefault();const files=candidates(e.clipboardData);const id=beginSelection();if(files.length===1)return acceptFile(files[0],id);if(files.length>1)return status('Pega un solo PDF.');decodePDF(e.clipboardData?.getData('text/plain')||'').then(f=>acceptFile(f,id)).catch(e=>{if(id===selectionId)status(e.message)})});
$('pastearea').addEventListener('input',()=>{$('pastearea').textContent=''});
$('reset').onclick=()=>{beginSelection();$('pastearea').textContent='';status('')};
$('unlock').onclick=async()=>{
cancel();const id=generation, file=selectedFile;
if(!file)return status('Selecciona un PDF.');
if(file.size>30*1024*1024)return status('El archivo supera 30 MiB.');
$('unlock').disabled=true;status('Procesando y verificando PDF…');
let password=$('password').value;$('password').value='';
try{
const bytes=await file.arrayBuffer();if(id!==generation)return;
worker=new Worker('./worker.js',{type:'module'});
timer=setTimeout(()=>{if(id===generation){cancel();status('Tiempo de procesamiento agotado. Intenta con un PDF menor.')}},120000);
worker.onmessage=({data})=>{
if(id!==generation)return;clearTimeout(timer);timer=null;worker.terminate();worker=null;$('unlock').disabled=false;
if(data.error)return status(data.error);
const name=file.name.replace(/\.pdf$/i,'')+'_sin_clave.pdf';
output=new File([data.bytes],name,{type:'application/pdf'});url=URL.createObjectURL(output);
$('download').href=url;$('download').download=name;$('result').hidden=false;
try{$('share').hidden=!(navigator.canShare&&navigator.canShare({files:[output]}))}catch{$('share').hidden=true}
status('PDF sin cifrado verificado. '+data.pages+' página(s).'+(data.warning?' El motor reportó advertencias; revisa el documento.':''));
};
worker.onerror=()=>{if(id!==generation)return;cancel();status('No se pudo iniciar el motor PDF. Revisa la conexión y vuelve a intentar.')};
worker.postMessage({bytes,password},[bytes]);password='';
}catch{if(id===generation){cancel();status('No se pudo leer o procesar el documento.')}}finally{password=''}
};
$('share').onclick=async()=>{if(!output)return;try{await navigator.share({files:[output]})}catch(e){if(e.name!=='AbortError')status('No se pudo compartir. Usa Guardar PDF.')}};

if('serviceWorker' in navigator){(async()=>{try{await navigator.serviceWorker.register('./sw.js');const reg=await navigator.serviceWorker.ready;const channel=new MessageChannel();channel.port1.onmessage=({data})=>{$('offline').textContent=data.ready?'Recursos offline descargados; comprueba en modo avión.':'Recursos offline incompletos.';channel.port1.close()};reg.active.postMessage('offline-status',[channel.port2]);}catch{$('offline').textContent='Modo offline no disponible.'}})()}else{$('offline').textContent='Modo offline no compatible.'}
