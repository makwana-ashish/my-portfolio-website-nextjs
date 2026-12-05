import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import theme from '../design/tokens.json' with { type: 'json' };
const c=theme.colors;
function luminance(hex) {
  const channels=hex.slice(1).match(/../g).map(value=>parseInt(value,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
  return channels[0]*.2126+channels[1]*.7152+channels[2]*.0722;
}
function contrast(a,b) {const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
const textPairs=[];
for (const background of ['paper','surface','surface-2']) for (const foreground of ['ink','text','muted','accent','accent-strong']) textPairs.push([foreground,background]);
textPairs.push(['on-accent','accent'],['on-accent','accent-strong'],['ink','accent-soft'],['on-deep','deep'],['on-deep-heading','deep'],['on-deep-accent','deep'],['on-deep-eyebrow','deep'],['travel-text','travel-surface'],['wellness-text','wellness-surface'],['commerce-text','commerce-surface'],['sports-text','sports-surface']);
for (const [foreground,background] of textPairs) {
 const ratio=contrast(c[foreground],c[background]);assert.ok(ratio>=4.5,`${foreground} on ${background}: ${ratio.toFixed(2)} fails normal-text AA`);
}
for(const [foreground,background] of [['focus','paper'],['focus','surface'],['on-deep-accent','deep'],['success','paper']])assert.ok(contrast(c[foreground],c[background])>=3,`${foreground} on ${background} fails non-text contrast`);
const css=await readFile(new URL('../app/globals.css',import.meta.url),'utf8');
assert.ok(!/#[0-9a-f]{3,8}\b/i.test(css),'Component CSS must use semantic color tokens');
assert.ok(!/--green\b/.test(css),'Old palette-specific token remains');
const used=[...css.matchAll(/var\(--([\w-]+)\)/g)].map(m=>m[1]);
for(const token of used)assert.ok(token in c,`Undefined color token ${token}`);
const sheet=await readFile(new URL('../app/tokens.css',import.meta.url),'utf8');
for(const [name,value] of Object.entries(c))assert.ok(sheet.includes(`--${name}:${value};`),`Generated CSS out of date: ${name}`);
console.log(`PASS: ${textPairs.length} text/background pairs meet WCAG AA; focus/status contrast and CSS token coverage pass.`);
console.log(`Accent on paper: ${contrast(c.accent,c.paper).toFixed(2)}:1; white on accent: ${contrast(c['on-accent'],c.accent).toFixed(2)}:1; muted on surface: ${contrast(c.muted,c.surface).toFixed(2)}:1.`);
