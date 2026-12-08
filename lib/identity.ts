// Confirmed identity facts shared by public copy, structured data and discovery files.
export const identity = {
  name: 'Ashish Makwana',
  role: 'Co-Founder & CTO',
  jobTitle: 'Co-Founder & Chief Technology Officer',
  occupation: 'Chief Technology Officer',
  company: 'Whitestork Software',
  companyUrl: 'https://www.whitestorksoft.com',
  city: 'Ahmedabad',
  region: 'Gujarat',
  country: 'India',
  countryCode: 'IN',
  yearsExperience: '10+',
  focus: ['SaaS architecture', 'Cloud infrastructure', 'Applied AI', 'Engineering leadership'],
  site: 'https://ashishmakwana.com',
  email: 'ashish@whitestorksoft.com',
  profiles: [
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/ashishhmakwana/' },
    { label: 'GitHub', url: 'https://github.com/makwana-ashish' },
  ],
  // Editorial date of the confirmed facts, never replaced by a build timestamp.
  updatedAt: '2026-12-08',
} as const;
export const personId = `${identity.site}/#person`;
export const identityDescription = `${identity.name} is the ${identity.role} of ${identity.company}, based in ${identity.city}, ${identity.country}, where he leads SaaS, cloud and applied-AI product engineering.`;
export const identityProfiles = identity.profiles.map(profile => profile.url);
