import Link from 'next/link';
import {site} from '@/lib/content';
import {posts,type Post} from '@/lib/posts';
import {CopyPostLink} from './copy-post-link';
export function PostDistribution({post}:{post:Post}){
 const canonical=`${site.url}/blog/${post.slug}/`;
 const tracked=(network:string)=>{const url=new URL(canonical);url.searchParams.set('utm_source',network);url.searchParams.set('utm_medium','social');url.searchParams.set('utm_campaign',`share_${post.slug}`);return encodeURIComponent(url.href);};
 const title=encodeURIComponent(post.title);
 const networks=[['LinkedIn',`https://www.linkedin.com/sharing/share-offsite/?url=${tracked('linkedin')}`],['X',`https://twitter.com/intent/tweet?url=${tracked('x')}&text=${title}`],['Hacker News',`https://news.ycombinator.com/submitlink?u=${tracked('hackernews')}&t=${title}`],['Reddit',`https://www.reddit.com/submit?url=${tracked('reddit')}&title=${title}`]];
 const series=post.series?posts.filter(p=>p.series?.name===post.series?.name).sort((a,b)=>(a.series?.order??0)-(b.series?.order??0)):[];
 const index=series.findIndex(p=>p.slug===post.slug);
 return <><section className="post-distribution" aria-label="Share this post"><h2>Share this post</h2><div className="distribution-links">{networks.map(([name,href])=><a key={name} href={href}>{name}<span aria-hidden="true">↗</span></a>)}<CopyPostLink url={decodeURIComponent(tracked('copy'))}/></div></section>{series.length>1&&<section className="post-series" aria-label="Article series"><p className="eyebrow">PART {index+1} OF {series.length}</p><h2>{post.series?.name}</h2><nav aria-label="Series navigation">{index>0&&<Link href={`/blog/${series[index-1].slug}/`}>← Previous: {series[index-1].title}</Link>}{index<series.length-1&&<Link href={`/blog/${series[index+1].slug}/`}>Next: {series[index+1].title} →</Link>}</nav></section>}</>;
}
