import { site } from './content.ts';
import { identity, identityDescription, identityProfiles, personId } from './identity.ts';
export { personId } from './identity.ts';
// Preserve the existing company-domain identity used by the homepage graph.
export const organizationId = `${site.company}/#organization`;
export function personEntity() {
  return { '@type': 'Person', '@id': personId, name: site.name, url: `${site.url}/`,
    jobTitle: identity.jobTitle, description: identityDescription,
    mainEntityOfPage: `${site.url}/about/`,
    hasOccupation: { '@type': 'Occupation', name: identity.occupation, occupationLocation: { '@type': 'City', name: identity.city } },
    image: `${site.url}/images/portrait-800.webp`, sameAs: identityProfiles,
    email: `mailto:${site.email}`, worksFor: { '@id': organizationId },
    address: { '@type': 'PostalAddress', addressLocality: identity.city, addressRegion: identity.region, addressCountry: identity.countryCode },
    alumniOf: { '@type': 'CollegeOrUniversity', name: 'Shree Swami Vivekananda College' },
    knowsAbout: ['SaaS architecture', 'Node.js', 'TypeScript', 'AWS', 'Microservices', 'LLM applications', 'Retrieval-augmented generation', 'AI agents', 'Engineering leadership'] };
}
export function organizationEntity() {
  return { '@type': 'Organization', '@id': organizationId, name: identity.company, url: site.company, founder: { '@id': personId } };
}
export function websiteEntity() {
  return { '@type': 'WebSite', '@id': `${site.url}/#website`, url: `${site.url}/`, name: site.name, inLanguage: 'en', publisher: { '@id': personId } };
}
export function sharedEntities() { return [personEntity(), organizationEntity(), websiteEntity()]; }
