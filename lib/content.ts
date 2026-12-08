export const site = {
  url: 'https://ashishmakwana.com',
  updatedAt: '2026-12-05',
  name: 'Ashish Makwana',
  title: 'Ashish Makwana | Co-Founder & CTO · SaaS, Cloud & AI',
  description: 'Ashish Makwana, Co-Founder & CTO in Ahmedabad. Building SaaS platforms, cloud systems and AI products at Whitestork Software.',
  email: 'ashish@whitestorksoft.com',
  linkedin: 'https://www.linkedin.com/in/ashishhmakwana/',
  github: 'https://github.com/makwana-ashish',
  company: 'https://www.whitestorksoft.com',
};
export const projects = [
  { name: 'Negotio AI', category: '01 / AI & TRAVEL', slug: 'negotio-ai', description: 'Less searching. More going.', detail: 'An AI travel management platform for automated bookings, itinerary building and personalised recommendations.', tags: ['AI workflows', 'Travel technology'], mark: 'n', style: 'travel' },
  { name: 'PlayPal', category: '02 / SPORTS & COMMUNITY', slug: 'playpal', description: 'More play. Less friction.', detail: 'A sports facility booking platform connecting real-time availability, venue management and community.', tags: ['Real-time systems', 'Mobile platform'], mark: 'p', style: 'sports' },
  { name: 'BreathState', category: '03 / HEALTH & WELLNESS', slug: 'breathstate', description: 'A little space to breathe.', detail: 'Guided breathwork for iOS, Android and Apple Watch, with mood check-ins, progress tracking and a Firebase backend.', tags: ['Cross-platform', 'Firebase'], mark: '◌', style: 'wellness' },
  { name: 'Pixies Garden', category: '04 / COMMERCE & GROWTH', slug: 'pixies-garden', description: 'Helping commerce grow.', detail: 'E-commerce growth across Shopify, Amazon and Walmart, connecting SEO, advertising, automation and reporting.', tags: ['E-commerce', 'Automation'], mark: 'pg', style: 'commerce' },
];
export const expertise = [
  { href: '/expertise/saas-architecture/', title: 'SaaS & platform architecture', text: 'Multi-tenant platforms, APIs and microservices. Thoughtful foundations that support the next stage of a product.', tools: 'Node.js · TypeScript · NestJS · Next.js' },
  { href: '/expertise/cloud-infrastructure/', title: 'Cloud & engineering operations', text: 'Infrastructure, deployment pipelines and reliable systems that help teams ship with confidence.', tools: 'AWS · Docker · Kubernetes · CI/CD' },
  { href: '/expertise/ai-integration/', title: 'Applied AI', text: 'LLM applications, retrieval-augmented generation and AI agents grounded in useful product experiences.', tools: 'LLMs · RAG · AI agents · Automation' },
  { href: '/expertise/engineering-leadership/', title: 'Technical leadership', text: 'Technical strategy, hiring and mentoring. Building teams that take ownership and make sound engineering decisions.', tools: 'Architecture · Team building · Delivery' },
];
export const experience = [
  { dates: 'FEB 2024 — PRESENT', company: 'Whitestork Software', role: 'Co-Founder & Chief Technology Officer', url: site.company, text: 'Leading SaaS and enterprise architecture, cross-functional engineering teams and the company’s AI development practice. Working with clients across India, UAE, USA and Europe.' },
  { dates: 'AUG 2023 — JAN 2024', company: 'Velt', role: 'Senior Lead Software Engineer', url: 'https://velt.dev', text: 'Built real-time collaboration features using Pub/Sub, TypeScript and AWS at Velt (YC W22).' },
  { dates: 'NOV 2022 — JUL 2023', company: 'Corgee', role: 'Senior Lead Software Engineer', url: 'https://www.corgee.com', text: 'Built and scaled SaaS infrastructure, CI/CD and Kubernetes, and led distributed engineering teams at Corgee (Techstars ’22).' },

  { dates: 'FEB 2019 — OCT 2022', company: 'ScaleTech Solutions', role: 'Senior Lead Software Engineer', url: '', text: '' },
  { dates: 'DEC 2015 — FEB 2019', company: 'WebOccult', role: 'Full Stack Developer', url: '', text: '' },
];
export const faqs = [
  { question: 'Tell me about yourself.', answer: 'I’m Co-Founder and CTO at Whitestork Software, based in Ahmedabad, India. I have over 10 years of experience building software, with a focus on SaaS, cloud systems and applied AI.' },
  { question: 'What do you specialise in?', answer: 'I specialise in SaaS architecture, Node.js and TypeScript systems, AWS infrastructure, real-time applications, LLM integrations, RAG, AI agents and engineering leadership.' },
  { question: 'What’s your engineering background?', answer: 'Before co-founding Whitestork Software in February 2024, I worked as a Senior Lead Software Engineer at Velt (YC W22) and Corgee (Techstars ’22). I hold a B.Sc. in Information Technology from Shree Swami Vivekananda College.' },
  { question: 'How can we discuss a project?', answer: `Email me at ${site.email} or connect with me on LinkedIn. Tell me what you’re building and the main challenge.` },
];
