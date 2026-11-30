export const LIMIT=30*1024*1024;
export function candidates(data){
 const files=Array.from(data?.files||[]);
 for(const item of Array.from(data?.items||[])){if(item.kind==='file'){const f=item.getAsFile();if(f&&!files.some(x=>x.name===f.name&&x.size===f.size&&x.type===f.type))files.push(f)}}
 return files;
}
export async function validatePDF(file){
 if(!file||typeof file.slice!=='function'||!file.size)throw Error('No se recibió un archivo.');
 if(file.size>LIMIT)throw Error('El archivo supera 30 MiB.');
 const bytes=new Uint8Array(await file.slice(0,1024).arrayBuffer());
 const header=new TextDecoder().decode(bytes);
 if(!header.includes('%PDF-'))throw Error('El contenido recibido no es un PDF.');
 return file;
}
export async function readPDFClipboard(clipboard){
 if(!clipboard?.read)throw Error('Usa la zona de pegado manual o Adjuntar PDF.');
 const items=await clipboard.read();
 for(const item of items){if(item.types.includes('application/pdf')){const blob=await item.getType('application/pdf');if(blob.size>LIMIT)throw Error('El archivo supera 30 MiB.');return new File([blob],'documento.pdf',{type:'application/pdf'})}}
 throw Error('El portapapeles no entregó un PDF. Prueba el pegado manual o Adjuntar PDF.');
}
