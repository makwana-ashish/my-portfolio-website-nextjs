# AEO completion review — December 8, 2026

Current branch: `aeo-entity`. The five explicit completion requests supersede the initial checkpoint decisions preserved below. No merge, push, deployment, release-folder sync or IndexNow submission.

Implemented: a plain-body third-person identity.definition paragraph directly after the About H1; the existing first-person introduction is unchanged. Home renders IdentityFacts immediately after the hero without the definition. Four expertise details and four case studies render a condensed summary through the same KeyTakeaway server component as blog posts. All summaries use existing intro/description content, so none were left empty; CONTENT_TODO.md records that outcome. Existing factual evidence questions remain open. The requested eleven-agent robots allow group and llms.txt Optional heading are included. Both llm aliases match their llms counterparts.

Validation: production build, TypeScript, export checks, entity/discovery assertions, approved title checks, 11 analytics tests and 26 theme contrast pairs pass. All ten changed-layout routes (Home, About and eight detail pages) were checked at 375px and 1280px with no horizontal overflow. About and representative project screenshots were visually inspected. No H1, slug or existing introduction text was changed. Summary-page editorial dates now record December 8.

## First three elements after the About H1 (document order)

1. `<p class="identity-definition">`: Ashish Makwana is the Co-Founder and CTO of Whitestork Software, based in Ahmedabad, India, where he leads SaaS, cloud and applied-AI product engineering.
2. `<p class="content-answer">`: As Co-Founder and CTO at Whitestork Software, I lead product architecture and engineering teams. Based in Ahmedabad, India, I work across SaaS platforms, real-time systems, AWS infrastructure and applied AI.
3. `<picture class="about-portrait">`: Portrait image element.

## Homepage section order

- Ashish Makwana · Co-Founder & CTO Good products. Strong systems. People first. (`hero wrap`)
- At a glance (`identity-panel wrap home-identity`)
- Ideas, brought to life. (`work`)
- Engineer at heart.Leader by practice. (`about`)
- SaaS, cloud & AI.From architecture to delivery. (`expertise`)
- Built on experience. (`experience`)
- Good questions.Straight answers. (`faq`)
- A few useful ideas.For the next decision. (`section wrap home-notebook`)
- Let’s build what’s next. (`contact`)

The credentials strip remains between the facts panel and Work; it is a div, not a section.

## Takeaway pages

- /expertise/saas-architecture/
- /expertise/ai-integration/
- /expertise/cloud-infrastructure/
- /expertise/engineering-leadership/
- /case-studies/negotio-ai/
- /case-studies/playpal/
- /case-studies/breathstate/
- /case-studies/pixies-garden/

## Complete exported robots.txt

```text
User-Agent: *
Allow: /

User-Agent: OAI-SearchBot
User-Agent: ChatGPT-User
User-Agent: GPTBot
User-Agent: ClaudeBot
User-Agent: Claude-SearchBot
User-Agent: Claude-User
User-Agent: PerplexityBot
User-Agent: Perplexity-User
User-Agent: Google-Extended
User-Agent: Applebot-Extended
User-Agent: bingbot
Allow: /

Sitemap: https://ashishmakwana.com/sitemap.xml
```

## Local screenshots

- [About 375px](/tmp/aeo-complete-about-375.png)
- [About 1280px](/tmp/aeo-complete-about-1280.png)
- [Home 375px](/tmp/aeo-complete-home-375.png)
- [Project 375px](/tmp/aeo-complete-project-375.png)

---

# Initial checkpoint — historical (superseded below)

Branch: `aeo-entity`, based on source `main` at `4375f00`. No push, merge, release-folder sync, deployment or IndexNow submission.

Implemented: shared identity data, preserved entity IDs, missing Person occupation/About link, compact server-rendered About facts, identity-backed home credentials and metadata, first-party case-study discovery order, unique discovery links and editorial update dates. Existing answer-first `answer` summaries remain the source for all eight detail pages; no redundant summary field or duplicate takeaway box.

Visible biography stays first-person. Only confirmed LinkedIn and GitHub profiles are included. No `TODO(owner)` markers remain or unconfirmed profile placeholders were added; existing CONTENT_TODO.md evidence questions remain outstanding.

Robots continues to allow all crawlers, including AI search bots, through its wildcard rule. Removed Host only. No separate training permission changes. llms.txt uses descriptive headings rather than the obsolete Optional convention. The same identity header is used by both text exports and their llm aliases.

Validation: production builds and existing export checks passed after each implementation commit; TypeScript, schema/discovery assertions, 15 approved title checks, 11 analytics tests and 26 declared theme contrast pairs pass. Local headless Chrome at 375px and 1280px: About measured CLS 0 during navigation; Home and About have no horizontal overflow. This is a local observation, not field Core Web Vitals. Screenshots show the panel after declining optional analytics.

Screenshots (local, not public assets):

- [375px](/tmp/aeo-about-375.png)
- [1280px](/tmp/aeo-about-1280.png)

Identity dates reflect the December 8 editorial additions; no build-time date fallback. Asset/feed links are checked for existence separately from HTML sitemap entries.

Visible H1 wording matches the prior release across all 28 exported HTML files. Approved metadata titles, canonical routes and slugs remain unchanged.

## Before: first 40 lines of llms.txt

```text
# Ashish Makwana

> Ashish Makwana, Co-Founder & CTO in Ahmedabad. Building SaaS platforms, cloud systems and AI products at Whitestork Software.

Canonical website: https://ashishmakwana.com/

## Profile
- Role: Co-Founder & Chief Technology Officer, Whitestork Software
- Location: Ahmedabad, Gujarat, India
- Experience: 10+ years building production software
- Email: ashish@whitestorksoft.com
- [LinkedIn](https://www.linkedin.com/in/ashishhmakwana/)
- [GitHub](https://github.com/makwana-ashish)
- [Whitestork Software](https://www.whitestorksoft.com)

## Pages
- [Portfolio](https://ashishmakwana.com/): Biography, work, expertise, experience and contact.
- [Full plain-text profile](https://ashishmakwana.com/llms-full.txt): Expanded portfolio content.

## Selected company case studies
- [Negotio AI](https://whitestorksoft.com/case-studies/negotio-ai/): An AI travel management platform for automated bookings, itinerary building and personalised recommendations.
- [PlayPal](https://whitestorksoft.com/case-studies/playpal/): A sports facility booking platform connecting real-time availability, venue management and community.
- [BreathState](https://whitestorksoft.com/case-studies/breathstate/): Guided breathwork for iOS, Android and Apple Watch, with mood check-ins, progress tracking and a Firebase backend.
- [Pixies Garden](https://whitestorksoft.com/case-studies/pixies-garden/): E-commerce growth across Shopify, Amazon and Walmart, connecting SEO, advertising, automation and reporting.

## Blog
- [Blog index](https://ashishmakwana.com/blog/)
- [RSS feed](https://ashishmakwana.com/feed.xml)
- [Amazon Ergo on Bedrock: What to Test Before Switching](https://ashishmakwana.com/blog/amazon-ergo-bedrock-saas-evaluation/): Evaluate Amazon Ergo on Bedrock for SaaS workflows: pricing, regional routing, tool reliability and a practical checklist before switching AI models.
- [White-Label Mental Health Platforms: A 2026 Buyer’s Guide](https://ashishmakwana.com/blog/white-label-mental-health-platform/): Evaluate white-label mental health software by client workflow, security evidence, organizational reporting, data portability and build-versus-buy tradeoffs.

## Explore the website
- [About Ashish Makwana — CTO & engineer](https://ashishmakwana.com/about/): SaaS architecture, cloud systems and engineering leadership with Ashish Makwana, Co-Founder and CTO at Whitestork Software in Ahmedabad.
- [Work with Ashish Makwana — SaaS, cloud & AI](https://ashishmakwana.com/work-with-me/): Discuss a SaaS product, AI integration, cloud architecture or engineering challenge with Ashish Makwana, Co-Founder and CTO at Whitestork Software.
- [Contact Ashish Makwana — project enquiries](https://ashishmakwana.com/contact/): Contact Ashish Makwana in Ahmedabad, India, about SaaS development, cloud systems, AI integration or technical collaboration through email or LinkedIn.
- [SaaS, AI, Cloud & Engineering Expertise](https://ashishmakwana.com/expertise/): Explore Ashish Makwana’s expertise in SaaS architecture, applied AI, cloud infrastructure and technical leadership, with practical considerations for product teams.
- [SaaS Architecture: Multi-Tenancy & APIs](https://ashishmakwana.com/expertise/saas-architecture/): SaaS architecture with Ashish Makwana: product boundaries, multi-tenancy, APIs and practical delivery planning using Node.js, TypeScript and cloud infrastructure.
- [AI Integration for SaaS: LLMs, RAG & Agents](https://ashishmakwana.com/expertise/ai-integration/): Explore Ashish Makwana’s approach to AI integration: LLM applications, retrieval-augmented generation, AI agents, evaluation and product workflow design.
- [Cloud Infrastructure for SaaS: AWS & CI/CD](https://ashishmakwana.com/expertise/cloud-infrastructure/): Cloud infrastructure and delivery planning with Ashish Makwana: AWS, Docker, Kubernetes, CI/CD and clear operational ownership for SaaS product teams.
- [Engineering Leadership & Technical Strategy](https://ashishmakwana.com/expertise/engineering-leadership/): Ashish Makwana’s approach to engineering leadership: technical strategy, mentoring, hiring, cross-functional collaboration and practical product delivery.
```

## Before: robots.txt

```text
User-Agent: *
Allow: /

Host: https://ashishmakwana.com
Sitemap: https://ashishmakwana.com/sitemap.xml
```

## Before: About Person node

```json
{
  "@type": "Person",
  "@id": "https://ashishmakwana.com/#person",
  "name": "Ashish Makwana",
  "url": "https://ashishmakwana.com/",
  "jobTitle": "Co-Founder & Chief Technology Officer",
  "description": "Ashish Makwana, Co-Founder & CTO in Ahmedabad. Building SaaS platforms, cloud systems and AI products at Whitestork Software.",
  "image": "https://ashishmakwana.com/images/portrait-800.webp",
  "sameAs": [
    "https://www.linkedin.com/in/ashishhmakwana/",
    "https://github.com/makwana-ashish"
  ],
  "email": "mailto:ashish@whitestorksoft.com",
  "worksFor": {
    "@id": "https://www.whitestorksoft.com/#organization"
  },
  "address": {
    "@type": "PostalAddress",
    "addressLocality": "Ahmedabad",
    "addressRegion": "Gujarat",
    "addressCountry": "IN"
  },
  "alumniOf": {
    "@type": "CollegeOrUniversity",
    "name": "Shree Swami Vivekananda College"
  },
  "knowsAbout": [
    "SaaS architecture",
    "Node.js",
    "TypeScript",
    "AWS",
    "Microservices",
    "LLM applications",
    "Retrieval-augmented generation",
    "AI agents",
    "Engineering leadership"
  ]
}
```

## After: first 40 lines of llms.txt

```text
# Ashish Makwana

> Ashish Makwana is the Co-Founder & CTO of Whitestork Software, based in Ahmedabad, India, where he leads SaaS, cloud and applied-AI product engineering.

Last updated: 2026-12-08

### Key facts
- Name: Ashish Makwana
- Role: Co-Founder & CTO, Whitestork Software
- Company: [Whitestork Software](https://www.whitestorksoft.com)
- Location: Ahmedabad, Gujarat, India
- Experience: 10+ years building production software
- Focus: SaaS architecture, Cloud infrastructure, Applied AI, Engineering leadership
- Official website: [Ashish Makwana](https://ashishmakwana.com/)
- Email: ashish@whitestorksoft.com
- Official profiles:
  - [LinkedIn](https://www.linkedin.com/in/ashishhmakwana/)
  - [GitHub](https://github.com/makwana-ashish)

## Case studies
- [Negotio AI: AI Travel Planning & Booking](https://ashishmakwana.com/case-studies/negotio-ai/): Negotio AI combines AI-assisted travel enquiries, hotel-rate negotiation, booking workflows and itinerary planning at Whitestork Software.
- [PlayPal: Sports Booking & Venue Management](https://ashishmakwana.com/case-studies/playpal/): PlayPal connects sports facility booking, real-time availability, venue management and community in a mobile platform.
- [BreathState: Breathwork for Mobile & Apple Watch](https://ashishmakwana.com/case-studies/breathstate/): Explore BreathState, a Whitestork Software portfolio product for guided breathwork, mood check-ins and progress tracking across mobile and Apple Watch.
- [Pixies Garden: Shopify E-commerce Growth](https://ashishmakwana.com/case-studies/pixies-garden/): Pixies Garden connects Shopify, Amazon and Walmart commerce with SEO, advertising, workflow automation and reporting.

## Pages and guides
- [About Ashish Makwana — CTO & engineer](https://ashishmakwana.com/about/): SaaS architecture, cloud systems and engineering leadership with Ashish Makwana, Co-Founder and CTO at Whitestork Software in Ahmedabad.
- [Work with Ashish Makwana — SaaS, cloud & AI](https://ashishmakwana.com/work-with-me/): Discuss a SaaS product, AI integration, cloud architecture or engineering challenge with Ashish Makwana, Co-Founder and CTO at Whitestork Software.
- [Contact Ashish Makwana — project enquiries](https://ashishmakwana.com/contact/): Contact Ashish Makwana in Ahmedabad, India, about SaaS development, cloud systems, AI integration or technical collaboration through email or LinkedIn.
- [SaaS, AI, Cloud & Engineering Expertise](https://ashishmakwana.com/expertise/): Explore Ashish Makwana’s expertise in SaaS architecture, applied AI, cloud infrastructure and technical leadership, with practical considerations for product teams.
- [SaaS Architecture: Multi-Tenancy & APIs](https://ashishmakwana.com/expertise/saas-architecture/): SaaS architecture with Ashish Makwana: product boundaries, multi-tenancy, APIs and practical delivery planning using Node.js, TypeScript and cloud infrastructure.
- [AI Integration for SaaS: LLMs, RAG & Agents](https://ashishmakwana.com/expertise/ai-integration/): Explore Ashish Makwana’s approach to AI integration: LLM applications, retrieval-augmented generation, AI agents, evaluation and product workflow design.
- [Cloud Infrastructure for SaaS: AWS & CI/CD](https://ashishmakwana.com/expertise/cloud-infrastructure/): Cloud infrastructure and delivery planning with Ashish Makwana: AWS, Docker, Kubernetes, CI/CD and clear operational ownership for SaaS product teams.
- [Engineering Leadership & Technical Strategy](https://ashishmakwana.com/expertise/engineering-leadership/): Ashish Makwana’s approach to engineering leadership: technical strategy, mentoring, hiring, cross-functional collaboration and practical product delivery.
- [Case Studies: SaaS, AI & Cloud Projects](https://ashishmakwana.com/case-studies/): Explore selected Whitestork Software products across AI travel, sports booking, wellness and commerce, with product context and links to the company case studies.
- [Engineering Guides: SaaS & Static Publishing](https://ashishmakwana.com/guides/): Practical field guides for planning a SaaS platform and publishing with Next.js. Worked examples, decision tables, AI boundaries and release checklists.
- [SaaS Architecture Planning Guide: Tenancy & AI](https://ashishmakwana.com/guides/saas-architecture-planning/): Plan a SaaS platform with tenant isolation, AI access boundaries, cost controls and a testable first release. Includes decision tables and a worked example.
- [Next.js Static Publishing: GitHub Pages & SEO](https://ashishmakwana.com/guides/static-publishing/): Build a reliable Next.js publishing workflow for GitHub Pages: route generation, metadata, AI discovery, release checks, deployment boundaries and rollback.
- [Engineering resources & practical templates](https://ashishmakwana.com/resources/): Reusable resources from Ashish Makwana: an architecture decision template and a weekly technical blog publishing checklist for engineering teams.
- [Architecture decision record template](https://ashishmakwana.com/resources/architecture-decision-template/): A reusable architecture decision record template covering context, constraints, alternatives, consequences, ownership and the conditions for review.
```

## After: robots.txt

```text
User-Agent: *
Allow: /

Sitemap: https://ashishmakwana.com/sitemap.xml
```

## After: About Person node

```json
{
  "@type": "Person",
  "@id": "https://ashishmakwana.com/#person",
  "name": "Ashish Makwana",
  "url": "https://ashishmakwana.com/",
  "jobTitle": "Co-Founder & Chief Technology Officer",
  "description": "Ashish Makwana is the Co-Founder & CTO of Whitestork Software, based in Ahmedabad, India, where he leads SaaS, cloud and applied-AI product engineering.",
  "mainEntityOfPage": "https://ashishmakwana.com/about/",
  "hasOccupation": {
    "@type": "Occupation",
    "name": "Chief Technology Officer",
    "occupationLocation": {
      "@type": "City",
      "name": "Ahmedabad"
    }
  },
  "image": "https://ashishmakwana.com/images/portrait-800.webp",
  "sameAs": [
    "https://www.linkedin.com/in/ashishhmakwana/",
    "https://github.com/makwana-ashish"
  ],
  "email": "mailto:ashish@whitestorksoft.com",
  "worksFor": {
    "@id": "https://www.whitestorksoft.com/#organization"
  },
  "address": {
    "@type": "PostalAddress",
    "addressLocality": "Ahmedabad",
    "addressRegion": "Gujarat",
    "addressCountry": "IN"
  },
  "alumniOf": {
    "@type": "CollegeOrUniversity",
    "name": "Shree Swami Vivekananda College"
  },
  "knowsAbout": [
    "SaaS architecture",
    "Node.js",
    "TypeScript",
    "AWS",
    "Microservices",
    "LLM applications",
    "Retrieval-augmented generation",
    "AI agents",
    "Engineering leadership"
  ]
}
```
