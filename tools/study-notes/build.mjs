import { build } from 'esbuild';
import { mkdir,copyFile,cp,writeFile,readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'../..'),vendor=path.join(root,'public/vendor/study-notes'),out=path.join(root,'public/study-notes');
await mkdir(vendor,{recursive:true});await mkdir(out,{recursive:true});
const dependencies=path.join(here,'node_modules');
const common={bundle:true,platform:'browser',format:'esm',target:'es2022',minify:true,legalComments:'linked'};
await build({...common,entryPoints:[path.join(root,'study-notes-src/core.mjs')],outfile:path.join(out,'core.js'),format:'iife',globalName:'ConnectifiStudyCore'});
await build({...common,entryPoints:[path.join(root,'study-notes-src/extract-worker.mjs')],outfile:path.join(out,'extract-worker.js'),supported:{'template-literal':false},external:['/vendor/*']});
for(const file of ['pdf.min.mjs','pdf.worker.min.mjs'])await copyFile(path.join(dependencies,'pdfjs-dist/build',file),path.join(vendor,file));
for(const folder of ['cmaps','standard_fonts'])await cp(path.join(dependencies,'pdfjs-dist',folder),path.join(vendor,folder),{recursive:true});
await copyFile(path.join(here,'licenses/saxes-LICENSE.txt'),path.join(dependencies,'saxes/LICENSE'));
const licenses=['pdfjs-dist','fflate','saxes','xmlchars'];
const notices=['# Study notes dependencies','Generated with pinned versions in tools/study-notes/package-lock.json.'];
for(const name of licenses){const pkg=JSON.parse(await readFile(path.join(dependencies,name,'package.json'),'utf8'));let license='';for(const file of ['LICENSE','LICENSE.txt','LICENSE.md','LICENSE-MIT.txt']){try{license=await readFile(path.join(dependencies,name,file),'utf8');break;}catch{}}if(!license)throw new Error('Missing license for '+name);notices.push(`\n## ${name} ${pkg.version}\n\n${license}`);}
await writeFile(path.join(vendor,'THIRD_PARTY_NOTICES.md'),notices.join('\n\n'));
console.log('Built study notes extraction, study tools and license notices.');
