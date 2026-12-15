import {site} from '@/lib/content';
import {RssLink} from './rss-link';
export function FollowPosts(){
  // TODO(owner): Set NEWSLETTER_FORM_URL to a reviewed Buttondown/Kit form endpoint.
  const formUrl=process.env.NEWSLETTER_FORM_URL;
  return <section className="post-follow" aria-label="Follow new posts"><h2>Follow new posts</h2><p>More notes on SaaS architecture, cloud systems and applied AI.</p><div className="distribution-links"><RssLink/><a href={site.linkedin}>LinkedIn <span aria-hidden="true">↗</span></a></div>{formUrl&&<form action={formUrl} method="post"><label htmlFor="newsletter-email">Email address</label><input id="newsletter-email" type="email" name="email" autoComplete="email" required/><button type="submit">Subscribe</button></form>}</section>;
}
