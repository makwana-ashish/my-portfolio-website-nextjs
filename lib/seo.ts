import { site } from './content';

// Some profile titles already name the author; append branding only once.
export function documentTitle(title: string): string {
  return title.includes(site.name) ? title : `${title} | ${site.name}`;
}
