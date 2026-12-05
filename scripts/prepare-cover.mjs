import { copyFile, mkdir, access } from 'node:fs/promises';
import { resolve, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
const args = process.argv.slice(2);
function arg(name) { const i=args.indexOf(name); return i>=0 ? args[i+1] : undefined; }
const slug=arg('--slug'), input=arg('--input'), version=arg('--version'), alt=arg('--alt');
if(!slug || !input || !version || !alt || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || !/^[1-9][0-9]*$/.test(version)) {
  throw new Error('Usage: node scripts/prepare-cover.mjs --slug <article-slug> --input <generated-image-path> --version <integer> --alt <descriptive-text>');
}
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const source=resolve(input); const extension=extname(source).toLowerCase();
if(!['.png','.jpg','.jpeg','.webp'].includes(extension)) throw new Error('Use a PNG, JPEG or WebP master.');
const meta=await sharp(source).metadata();
if(!meta.width || !meta.height || Math.abs(meta.width/meta.height-1200/630)>0.06) throw new Error('Cover must have a landscape aspect ratio near 1200:630; revise the composition rather than cropping text.');
const master=resolve(root,`assets/covers/${slug}-v${version}${extension}`);
const webp=resolve(root,`public/images/${slug}-v${version}.webp`);
for(const target of [master,webp]) {
  try { await access(target); } catch(error) { if(error.code==='ENOENT') continue; throw error; }
  throw new Error(`Already exists; choose a new version: ${target}`);
}
await mkdir(dirname(master),{recursive:true});await mkdir(dirname(webp),{recursive:true});
await copyFile(source,master);
await sharp(source).resize({width:1600,withoutEnlargement:true}).webp({quality:88}).toFile(webp);
const result=await sharp(webp).metadata();
console.log(JSON.stringify({master,hero:{src:`/images/${slug}-v${version}.webp`,alt,width:result.width,height:result.height}},null,2));
