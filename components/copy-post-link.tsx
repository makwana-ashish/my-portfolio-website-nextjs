'use client';
import {useState} from 'react';
export function CopyPostLink({url}:{url:string}){
 const [status,setStatus]=useState('');
 async function copy(){try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(url);}else{const field=document.createElement('textarea');field.value=url;field.style.position='fixed';field.style.opacity='0';document.body.append(field);field.select();const copied=document.execCommand('copy');field.remove();if(!copied)throw Error('Copy unavailable');}setStatus('Link copied');}catch{setStatus('Copy unavailable. Select the link below.');}}
 return <><button type="button" onClick={copy}>Copy link</button><span role="status">{status}</span>{status.startsWith('Copy unavailable')&&<a href={url}>{url}</a>}</>;
}
