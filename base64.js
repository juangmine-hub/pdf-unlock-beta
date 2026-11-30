import {validatePDF,LIMIT} from './clipboard.js';
export async function decodePDF(text){
 if(typeof text!=='string'||!text.trim())throw Error('No se recibió texto Base64.');
 if(text.length>Math.ceil(LIMIT/3)*4+1024*1024)throw Error('El contenido supera el límite.');
 const s=text.replace(/[\r\n\t ]/g,'');
 if(!s.length||s.length%4!==0||!/^[A-Za-z0-9+/]+={0,2}$/.test(s))throw Error('El texto no tiene formato Base64 válido.');
 const size=s.length/4*3-(s.endsWith('==')?2:s.endsWith('=')?1:0);
 if(size>LIMIT)throw Error('El PDF supera 30 MiB.');
 const raw=atob(s);const bytes=new Uint8Array(raw.length);
 for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
 const file=new File([bytes],'documento.pdf',{type:'application/pdf'});
 await validatePDF(file);
 return file;
}
