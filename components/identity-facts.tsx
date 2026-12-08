import { identity } from '@/lib/identity';

// Server-rendered facts shared by the About page and homepage.
export function IdentityFacts({ className = '' }: { className?: string }) {
  return <section className={`identity-panel ${className}`.trim()} aria-labelledby="identity-facts-heading">
    <h2 id="identity-facts-heading">At a glance</h2>
    <dl className="identity-facts" aria-label="At a glance">
      <div><dt>Role</dt><dd>{identity.role}</dd></div>
      <div><dt>Company</dt><dd><a href={identity.companyUrl}>{identity.company}</a></dd></div>
      <div><dt>Location</dt><dd>{identity.city}, {identity.region}, {identity.country}</dd></div>
      <div><dt>Experience</dt><dd>{identity.yearsExperience} years building production software</dd></div>
      <div><dt>Focus</dt><dd><ul>{identity.focus.map(focus=><li key={focus}>{focus}</li>)}</ul></dd></div>
      <div><dt>Profiles</dt><dd><ul>{identity.profiles.map(profile=><li key={profile.url}><a href={profile.url}>{profile.label}</a></li>)}</ul></dd></div>
    </dl>
  </section>;
}
