import assert from 'node:assert/strict';
import createModule from '@soulehshaikh99/qpdf-wasm';
import {processPDF} from './engine.js';
const objs=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] /Resources << >> /Contents 4 0 R >>','<< /Length 3 >>\nstream\nq Q\nendstream'];
let pdf='%PDF-1.4\n',off=[];for(let i=0;i<objs.length;i++){off.push(pdf.length);pdf+=(i+1)+' 0 obj\n'+objs[i]+'\nendobj\n'}const x=pdf.length;pdf+='xref\n0 5\n0000000000 65535 f \n'+off.map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size 5 /Root 1 0 R >>\nstartxref\n'+x+'\n%%EOF\n';
const input=new TextEncoder().encode(pdf);const m=await createModule({print:()=>{},printErr:()=>{}});m.FS.writeFile('/in.pdf',input);assert.equal(m.callMain(['--encrypt','test123','owner456','256','--','/in.pdf','/out.pdf']),0);const encrypted=m.FS.readFile('/out.pdf').slice();
await assert.rejects(processPDF(createModule,encrypted,'wrong'),/INPUT_OR_PASSWORD/);
const diagnostic={onDiagnostic:d=>console.log(JSON.stringify(d))};
const result=await processPDF(createModule,encrypted,'test123',diagnostic);assert.equal(result.pages,1);assert.ok(result.bytes.length);const again=await processPDF(createModule,result.bytes,'',diagnostic);assert.equal(again.pages,1);assert.equal(result.warning,false,'First output has warnings');assert.equal(again.warning,false,'Second output has warnings');console.log('QPDF 12.4.2: AES-256, wrong password, decryption, encryption check, pages and structure passed');

// Emscripten sets process.exitCode for intermediate CLI calls. Only reset after all assertions pass.
process.exitCode=0;
