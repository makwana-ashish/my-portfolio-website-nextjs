import {mkdir,writeFile} from 'node:fs/promises';
const slug=process.argv[2];
if(!slug||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))throw Error('Usage: npm run new-post -- kebab-case-slug');
const directory=new URL(`../_drafts/${slug}/`,import.meta.url);
await mkdir(directory,{recursive:true});
const date=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
await writeFile(new URL('article.md',directory),`---\ntitle: ""\nseo_title: ""\ndescription: ""\nslug: "${slug}"\ndate: "${date}"\nupdated: "${date}"\ntags: []\nseries: ""\nprimary_keyword: ""\nog_image: "/blog/${slug}.png"\ndraft: true\n---\n\n# Working title\n\n## Key takeaway\n\n## The problem\n\n## A practical approach\n\n## Questions and answers\n\n## References\n`,{flag:'wx'});
await mkdir(new URL(`../public/assets/blog/${slug}/`,import.meta.url),{recursive:true});
console.log(`Scaffolded _drafts/${slug}/article.md. This is an editorial draft, not auto-published. Review and convert to content/${slug}.json using the Post contract, then register it in lib/posts.ts. See docs/FEED_DISTRIBUTION.md.`);
