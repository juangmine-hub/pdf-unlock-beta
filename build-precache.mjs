import {readdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
async function walk(dir){let files=[];for(const e of await readdir(dir,{withFileTypes:true})){const p=dir+'/'+e.name;if(e.isDirectory())files.push(...await walk(p));else files.push(p)}return files}
const paths=(await walk('site')).filter(p=>!['site/sw.js','site/precache.js','site/.nojekyll'].includes(p)).sort();
const hash=createHash('sha256');for(const p of [...paths,'site/sw.js']){hash.update(p);hash.update(await readFile(p))}
await writeFile('site/precache.js','self.BUILD_ID='+JSON.stringify(hash.digest('hex'))+';self.ASSETS='+JSON.stringify(paths.map(p=>p.slice(5)))+';\n');
