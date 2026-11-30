export async function processPDF(factory,input,password,options={}){
 async function run(args,bytes,name){
  const stdout=[],stderr=[];
  const originalLog=console.log,originalError=console.error,originalWarn=console.warn;
  let m,code;
  try{
   console.log=(...x)=>stdout.push(x.join(' '));console.error=(...x)=>stderr.push(x.join(' '));console.warn=(...x)=>stderr.push(x.join(' '));
   m=await factory({...options,print:x=>stdout.push(String(x)),printErr:x=>stderr.push(String(x))});
   if(bytes)m.FS.writeFile(name,bytes);
   code=m.callMain(args);
  }finally{console.log=originalLog;console.error=originalError;console.warn=originalWarn;}
  let output=null;
  if(args.includes('/out.pdf')&&(code===0||code===3))output=m.FS.readFile('/out.pdf').slice();
  const result={code,stdout:stdout.join('\n'),stderr:stderr.join('\n'),output};
  options.onDiagnostic?.({operation:args.find(x=>!x.startsWith('--password=')),code,stdout:result.stdout,stderr:result.stderr});
  return result;
 }
 const version=await run(['--version']);
 if(version.code!==0||!version.stdout.includes('12.4.2'))throw Error('ENGINE_VERSION');
 const before=await run(['--password='+password,'--show-npages','/in.pdf'],input,'/in.pdf');
 if(before.code!==0&&before.code!==3)throw Error('INPUT_OR_PASSWORD');
 const pages=Number(before.stdout.trim());if(!Number.isInteger(pages)||pages<1)throw Error('INVALID_PAGES');
 const decrypted=await run(['--password='+password,'--decrypt','/in.pdf','/out.pdf'],input,'/in.pdf');
 if(!decrypted.output)throw Error('INPUT_OR_PASSWORD');
 const bytes=decrypted.output;
 const encrypted=await run(['--is-encrypted','/in.pdf'],bytes,'/in.pdf');
 if(encrypted.code!==2)throw Error('ENCRYPTION_CHECK');
 const after=await run(['--show-npages','/in.pdf'],bytes,'/in.pdf');
 if(![0,3].includes(after.code)||Number(after.stdout.trim())!==pages)throw Error('PAGE_CHECK');
 const check=await run(['--check','/in.pdf'],bytes,'/in.pdf');
 if(![0,3].includes(check.code))throw Error('STRUCTURE_CHECK');
 return {bytes,pages,warning:[before,decrypted,after,check].some(r=>r.code===3)};
}
