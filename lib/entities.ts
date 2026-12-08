import { site } from './content';
export const personId = `${site.url}/#person`;
// Preserve the existing company-domain identity used by the homepage graph.
export const organizationId = `${site.company}/#organization`;
export function personEntity() {
  return { '@type': 'Person', '@id': personId, name: site.name, url: `${site.url}/`,
    jobTitle: 'Co-Founder & Chief Technology Officer', description: site.description,
    image: `${site.url}/images/portrait-800.webp`, sameAs: [site.linkedin, site.github],
    email: `mailto:${site.email}`, worksFor: { '@id': organizationId },
    address: { '@type': 'PostalAddress', addressLocality: 'Ahmedabad', addressRegion: 'Gujarat', addressCountry: 'IN' },
    alumniOf: { '@type': 'CollegeOrUniversity', name: 'Shree Swami Vivekananda College' },
    knowsAbout: ['SaaS architecture', 'Node.js', 'TypeScript', 'AWS', 'Microservices', 'LLM applications', 'Retrieval-augmented generation', 'AI agents', 'Engineering leadership'] };
}
export function organizationEntity() {
  return { '@type': 'Organization', '@id': organizationId, name: 'Whitestork Software', url: site.company, founder: { '@id': personId } };
}
export function websiteEntity() {
  return { '@type': 'WebSite', '@id': `${site.url}/#website`, url: `${site.url}/`, name: site.name, inLanguage: 'en', publisher: { '@id': personId } };
}
export function sharedEntities() { return [personEntity(), organizationEntity(), websiteEntity()]; }
