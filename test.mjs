import assert from 'node:assert/strict';
import {encrypt,decrypt,inspect,check} from '@arshad-shah/qpdf-wasm';
const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] >>'];
let pdf='%PDF-1.4\n', offsets=[0];for(let i=0;i<objects.length;i++){offsets.push(pdf.length);pdf+=(i+1)+' 0 obj\n'+objects[i]+'\nendobj\n'}
const xref=pdf.length;pdf+='xref\n0 4\n0000000000 65535 f \n'+offsets.slice(1).map(x=>String(x).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size 4 /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n';
const plain=new TextEncoder().encode(pdf);
const secured=await encrypt(plain,{userPassword:'test123',ownerPassword:'owner456'});
assert.equal((await inspect(secured.bytes,'test123')).encrypted,true);
await assert.rejects(()=>decrypt(secured.bytes,'wrong'));
const result=await decrypt(secured.bytes,'test123');
const info=await inspect(result.bytes);
assert.equal(info.encrypted,false);assert.equal(info.pageCount,1);await check(result.bytes);
console.log('Synthetic PDF: encryption, wrong password, decryption, page count and structure passed');
