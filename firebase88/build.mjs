import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';
const dir=fileURLToPath(new URL('.',import.meta.url));
await build({absWorkingDir:dir,entryPoints:['src/firebase.mjs'],bundle:true,platform:'browser',target:['es2022'],format:'iife',
  globalName:'google88',legalComments:'inline',minify:true,outfile:'../dist/firebase88.js'});
