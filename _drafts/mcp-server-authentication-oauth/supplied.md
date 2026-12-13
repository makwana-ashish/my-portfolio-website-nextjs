---
title: "MCP Server Authentication: OAuth 2.1 for Multi-Tenant SaaS (2026 CTO Guide)"
seo_title: "MCP Server Authentication: OAuth 2.1 for SaaS (2026)"
description: "How to secure a remote MCP server for a multi-tenant SaaS: OAuth 2.1 roles, Client ID Metadata Documents, tenant-bound tokens, tool scopes and step-up consent."
slug: /blog/mcp-server-authentication-oauth/
date: 2026-12-20
updated: 2026-12-20
author: Ashish Makwana
category: AI integration
tags: [MCP, OAuth 2.1, SaaS security, multi-tenancy, AI agents]
primary_keyword: MCP server authentication
secondary_keywords:
  - MCP OAuth
  - MCP authorization
  - remote MCP server security
  - MCP client ID metadata document
  - MCP multi-tenant
spec_version_referenced: "MCP specification 2026-07-28"
related:
  - /blog/mcp-server-for-saas/
  - /blog/multi-tenant-rag-saas/
  - /expertise/ai-integration/
  - /expertise/saas-architecture/
schema: BlogPosting + FAQPage (FAQ must match the visible Q&A section) + BreadcrumbList
---

<!--
EDITOR NOTES (remove before publishing)
- Word count target: ~2,600. Reading time ~12 min.
- Spec facts verified against the MCP Authorization specification, version 2026-07-28, on 13 Dec 2026. Re-check before publishing if the spec version changes.
- "Planwell" is the same fictional SaaS used in /blog/mcp-server-for-saas/. Keep it consistent.
- Add a link to this post from: /blog/mcp-server-for-saas/ (security section), /expertise/ai-integration/, /case-studies/negotio-ai/.
- Generate /blog/mcp-server-authentication-oauth.txt like the existing posts.
-->

# MCP Server Authentication: OAuth 2.1 for Multi-Tenant SaaS (2026 CTO Guide)

> **Before you build**
> Your MCP server is an OAuth **resource server**: it checks tokens, it does not issue them. For a SaaS, the hard part is not the OAuth flow. It is deciding **which tenant a token belongs to, which tools it can call, and how a customer admin revokes it**. Settle those three decisions first, then pick an authorization server.

In my [guide to building an MCP server for SaaS](/blog/mcp-server-for-saas/), security got one section. Since then, the question I hear most from founders and product teams is narrower: *"An AI agent is about to call our product on a customer's behalf. How do we know whose data it is touching?"*

This post answers that question for a **remote, multi-tenant MCP server**. It covers what the current MCP specification requires, what changed in 2026, and the SaaS-specific decisions that the specification deliberately leaves to you.

---

## What is MCP server authentication?

**MCP server authentication is the OAuth 2.1 process that lets an AI client, such as an assistant or agent, call a protected MCP server on behalf of a signed-in user.** The client never sees the user's password. It receives a short-lived access token that names the MCP server as its audience, and the server checks that token on every request before running any tool.

Two scope notes:

- Authorization in MCP is **optional** and applies to **HTTP-based** servers. A local server that runs over stdio should read credentials from its environment instead.
- The specification defines how the client obtains a token. It does **not** define how your product maps that token to a tenant, a role or a plan. That part is yours.

---

## The three roles, mapped to your SaaS

| OAuth 2.1 role | In MCP | In your SaaS | Owns |
|---|---|---|---|
| Resource server | MCP server | `mcp.planwell.com` | Validating tokens, enforcing scopes, running tools |
| Authorization server | Separate service or your auth stack | Auth0, WorkOS, Cognito, Keycloak or your own | Login, consent, issuing tokens |
| Client | AI app or agent | Claude, ChatGPT, an IDE, a customer's internal agent | Discovery, registration, PKCE, storing tokens |

The most common architecture mistake I see is the MCP server issuing its own tokens "just for now". Keep it a pure resource server. It is easier to secure, easier to audit and easier to replace later.

---

## How the flow works in 7 steps

<!--
IMAGE 1 — Sequence diagram
File: /assets/blog/mcp-server-authentication-oauth/mcp-oauth-flow.svg
Alt text: "MCP OAuth 2.1 authorization flow between an AI client, browser, MCP server and authorization server"
Style: match mcp-server-saas-architecture.svg from the previous post (same palette, font, stroke width).
Layout: 4 vertical swimlanes, left to right: AI client | Browser | MCP server (mcp.planwell.com) | Authorization server.
Numbered arrows 1–7 matching the list below. Highlight step 1 (401 + resource_metadata) and step 7 (audience + tenant check) in the accent colour.
Size: 1200×760, SVG, legible at 375px width (minimum 14px labels).
-->

1. **The client calls the MCP server without a token.** The server responds `401 Unauthorized` with a `WWW-Authenticate` header that points to its metadata and, ideally, the scopes this operation needs:

   ```http
   HTTP/1.1 401 Unauthorized
   WWW-Authenticate: Bearer resource_metadata="https://mcp.planwell.com/.well-known/oauth-protected-resource",
                            scope="projects:read"
   ```

2. **The client fetches the Protected Resource Metadata** (RFC 9728). MCP servers must publish it. It lists the authorization server(s) that the client should use.

3. **The client discovers the authorization server's endpoints** through OAuth Authorization Server Metadata (RFC 8414) or OpenID Connect Discovery. Your authorization server must support at least one of them.

4. **The client gets a client ID.** In 2026 this is usually a Client ID Metadata Document (explained in the next section).

5. **The user signs in and consents in the browser.** The client uses PKCE and sends a `resource` parameter set to your MCP server's canonical URI, for example `https://mcp.planwell.com`.

6. **The client exchanges the code for an access token.** It sends the PKCE verifier and the same `resource` value. The authorization server should also return an `iss` parameter that the client checks against the issuer it expected (RFC 9207). This protects against mix-up attacks.

7. **The client calls tools with `Authorization: Bearer <token>` on every request.** Your server validates the token, confirms that **you** are the audience, resolves the tenant and checks the scope for that specific tool.

Never put tokens in query strings. The specification forbids it, and query strings end up in logs.

---

## What changed in 2026: Client ID Metadata Documents

Older MCP tutorials tell you to support **Dynamic Client Registration** (DCR), where every AI client registers itself by calling a `/register` endpoint. The current specification (2026-07-28) changes the default:

- Authorization servers and clients **should** support **OAuth Client ID Metadata Documents (CIMD)**.
- DCR is **deprecated**. It is kept only for authorization servers that cannot support CIMD yet.
- Pre-registration (you issue a client ID manually) is still valid for clients you already know.

With CIMD, the client's ID **is an HTTPS URL**. That URL serves a JSON document describing the client: its name, logo and allowed redirect URIs. Your authorization server fetches and validates it during the login flow.

| Registration method | Use when | Trade-off for a SaaS |
|---|---|---|
| **Client ID Metadata Document** | Any AI client you have no prior relationship with (the common case) | No registration database to clean up. You must fetch remote URLs safely (see the checklist). |
| **Pre-registration** | Your own first-party agent, or an enterprise customer's internal client | Most control. Manual onboarding. |
| **Dynamic Client Registration** (deprecated) | Only when your authorization server cannot do CIMD yet | Thousands of orphaned client records, and an open endpoint to abuse |

**Practical advice:** if you are choosing an authorization server today, make CIMD support a requirement, not a nice-to-have. If your current provider only supports DCR, put rate limits and automatic expiry on registered clients, and plan the migration.

---

## The part the specification leaves to you: tenants

Everything above gets a valid token to your server. None of it tells you **which customer account** the agent is acting for. Here are the four decisions I make with product teams before any code is written.

<!--
IMAGE 2 — Decision diagram
File: /assets/blog/mcp-server-authentication-oauth/tenant-resolution-options.svg
Alt text: "Three ways to bind an MCP access token to a SaaS tenant: tenant claim, tenant-scoped resource URI, and server-side lookup"
Layout: three columns (Option A / B / C), each with a small token illustration on top, then two rows: "Best for" and "Watch out for". Highlight Option B as "Recommended for multi-workspace users".
Size: 1200×640, SVG.
-->

### Decision 1: How does a token map to a tenant?

| Option | How it works | Best for | Watch out for |
|---|---|---|---|
| **A. Tenant claim** | The authorization server adds `tenant_id` (or `org_id`) to the token | Users who belong to exactly one tenant | The claim must come from your user directory at login, never from the client |
| **B. Tenant-scoped resource URI** | Each tenant gets its own MCP endpoint, for example `https://mcp.planwell.com/t/acme`. The token's audience *is* that URI. | Users who belong to **several** workspaces (agencies, consultants) | More metadata documents to serve, one per tenant path |
| **C. Server-side lookup** | Token carries only the user (`sub`). The server looks up the user's current tenant. | Simple internal tools | Ambiguous for multi-tenant users. "Current tenant" can change between two tool calls. |

**The multi-workspace problem is real and under-discussed.** A consultant in Planwell might belong to three client workspaces. With Option C, an agent asked to "close all overdue tasks" can act on whichever workspace the user last opened in the web app. That is a data-integrity incident waiting to happen.

Identity providers differ here. Some recommend one MCP URL where the user picks a tenant at consent and the tenant goes into the token (Option A). Others recommend encoding the organisation in the resource URI path (Option B). Both are valid. My test is simple: **if one user can belong to more than one tenant, prefer Option B.**

The MCP specification allows a path in the canonical server URI when it is needed to identify an individual server. **Option B uses that:** the token is bound by audience to one workspace, so a token minted for `/t/acme` cannot be replayed against `/t/globex`. The user picks the workspace once, during consent, and the boundary is enforced cryptographically, not by application state.

### Decision 2: Which scopes, and how fine-grained?

Map scopes to **tool groups**, not to your REST endpoints. Here is the scope map I would start Planwell with:

| Scope | Tools it unlocks | Risk |
|---|---|---|
| `projects:read` | `list_projects`, `get_project_summary` | Low |
| `tasks:read` | `search_tasks`, `get_task` | Low |
| `tasks:write` | `create_task`, `update_task_status` | Medium |
| `tasks:delete` | `bulk_close_tasks`, `delete_task` | High |
| `billing:read` | `get_invoice_summary` | Sensitive, admin only |

Put only the low-risk scopes in `scopes_supported` in your metadata. The specification describes that field as the minimum needed for basic functionality, with more requested later.

### Decision 3: Use step-up authorization as a safety gate

This is my favourite pattern, and it is built into the specification. When a token lacks a scope, the server returns `403` with `error="insufficient_scope"` and the scopes it needs:

```http
HTTP/1.1 403 Forbidden
WWW-Authenticate: Bearer error="insufficient_scope",
                         scope="tasks:delete",
                         resource_metadata="https://mcp.planwell.com/.well-known/oauth-protected-resource",
                         error_description="Deleting tasks needs your explicit approval"
```

The client then sends the user back to the consent screen for the extra scope. **Used deliberately, this is a human-in-the-loop checkpoint for destructive actions.** The agent can read and draft freely, but the first time it tries to delete, a person has to approve. Two rules:

- Return **all** missing scopes for an operation in one challenge, not one per retry.
- Respect scope hierarchies. If `tasks:write` implies `tasks:read` in your model, do not challenge for both.

### Decision 4: How does a customer admin revoke access?

Enterprise buyers will ask this in the security review. You need:

- A **"Connected AI apps"** screen per tenant listing the client name (from its metadata document), the user, the scopes and the last use.
- **Revoke** per app, per user, and **revoke all** per tenant.
- **Short access-token lifetimes** (5–15 minutes) so revocation takes effect quickly. Refresh tokens should be revocable at the authorization server.
- An admin policy toggle: *"Allow AI clients to request write scopes."* Many regulated customers will switch it off at first.

---

## Build or buy the authorization server?

| Choice | Choose it when | Avoid it when |
|---|---|---|
| **Managed identity provider** (Auth0, WorkOS, Okta, Cognito, Descope and others) | You need enterprise SSO, SCIM and CIMD quickly, and your team is small | Data residency rules or per-user pricing break your model |
| **Self-hosted** (Keycloak, Ory, Zitadel) | You need full control, on-premises or regional hosting | You lack the people to run and patch identity infrastructure |
| **Extend your existing SaaS auth** | You already run a standards-compliant OAuth 2.1 server | Your auth is session cookies plus API keys. Don't bolt OAuth onto that under deadline. |

Check each candidate for: OAuth 2.1 with PKCE (S256), RFC 8414 or OIDC discovery, **Client ID Metadata Documents**, resource indicators (RFC 8707) that set the token audience, the RFC 9207 `iss` response parameter, custom claims, and token revocation.

---

## Code: validating tokens and resolving the tenant (TypeScript)

This middleware sits in front of Planwell's MCP tool handlers. It uses the `jose` library to check the token against your authorization server's JWKS, then applies the tenant and scope rules from the decisions above. It assumes Option B (tenant-scoped resource URIs).

```ts
// mcp-auth.ts
import { createRemoteJWKSet, jwtVerify, type JWTPayload } from "jose";

const ISSUER = "https://auth.planwell.com";
const JWKS = createRemoteJWKSet(new URL(`${ISSUER}/.well-known/jwks.json`));
const MCP_BASE = "https://mcp.planwell.com";

// Tool → required scope. Unlisted tools are denied by default.
const TOOL_SCOPES: Record<string, string> = {
  list_projects: "projects:read",
  search_tasks: "tasks:read",
  create_task: "tasks:write",
  bulk_close_tasks: "tasks:delete",
};

// Broader scopes imply narrower ones.
const IMPLIES: Record<string, string[]> = {
  "tasks:write": ["tasks:read"],
  "tasks:delete": ["tasks:write", "tasks:read"],
};

export class AuthError extends Error {
  constructor(public status: 401 | 403, public header: string) { super(header); }
}

function metadataUrl(tenantSlug: string) {
  return `${MCP_BASE}/.well-known/oauth-protected-resource/t/${tenantSlug}`;
}

function hasScope(granted: Set<string>, needed: string) {
  if (granted.has(needed)) return true;
  return [...granted].some((s) => IMPLIES[s]?.includes(needed));
}

export async function authorizeToolCall(opts: {
  authorization?: string;   // raw Authorization header
  tenantSlug: string;       // from the request path /t/:tenantSlug
  tool: string;
}) {
  const resource = `${MCP_BASE}/t/${opts.tenantSlug}`;
  const challenge = (extra = "") =>
    `Bearer resource_metadata="${metadataUrl(opts.tenantSlug)}"${extra}`;

  const token = opts.authorization?.match(/^Bearer (.+)$/)?.[1];
  if (!token) throw new AuthError(401, challenge(`, scope="projects:read"`));

  let payload: JWTPayload;
  try {
    ({ payload } = await jwtVerify(token, JWKS, {
      issuer: ISSUER,
      audience: resource,              // token must be minted for THIS tenant endpoint
    }));
  } catch {
    throw new AuthError(401, challenge(`, error="invalid_token"`));
  }

  // Defence in depth: the directory, not the client, decides membership.
  const userId = String(payload.sub);
  const tenant = await lookupMembership(userId, opts.tenantSlug); // your DB
  if (!tenant || tenant.suspended) {
    throw new AuthError(403, challenge(`, error="insufficient_scope", error_description="No access to this workspace"`));
  }

  const needed = TOOL_SCOPES[opts.tool];
  if (!needed) throw new AuthError(403, challenge(`, error="insufficient_scope", error_description="Unknown tool"`));

  const granted = new Set(String(payload.scope ?? "").split(" ").filter(Boolean));
  if (!hasScope(granted, needed)) {
    throw new AuthError(403, challenge(`, error="insufficient_scope", scope="${needed}"`));
  }

  if (needed.endsWith(":write") || needed.endsWith(":delete")) {
    if (!tenant.policy.allowAiWrites) {
      throw new AuthError(403, challenge(`, error="insufficient_scope", error_description="Your admin has disabled AI write access"`));
    }
  }

  return {
    tenantId: tenant.id,            // pass this to every query; never accept it from tool arguments
    userId,
    clientId: String(payload.client_id ?? payload.azp ?? "unknown"),
    scopes: granted,
  };
}

declare function lookupMembership(userId: string, tenantSlug: string): Promise<
  { id: string; suspended: boolean; policy: { allowAiWrites: boolean } } | null
>;
```

Three details matter more than the rest:

1. **`audience: resource`** rejects tokens minted for another tenant or another service.
2. **`tenantId` comes from your database**, never from a tool argument. A prompt-injected agent can put any tenant name it likes into a tool argument.
3. **Tools not in the map are denied.** When a developer adds a new tool, it does nothing until someone assigns it a scope.

---

## Security checklist for a remote MCP server

1. Validate issuer, signature, expiry **and audience** on every request.
2. Reject tokens issued for any other resource. **Never pass the client's token through** to downstream APIs. Use your own service credentials for internal calls.
3. Require PKCE with S256 at the authorization server.
4. Keep access tokens short-lived (5–15 minutes). Make refresh tokens revocable.
5. When fetching Client ID Metadata Documents, allow HTTPS only, block private and link-local IP ranges (to prevent SSRF), set size limits and timeouts, and cache responsibly.
6. Show the client's name and redirect domain clearly on the consent screen so users can spot a look-alike client.
7. Rate-limit per **tenant and client**, not only per IP. Agents can loop.
8. Write an audit record for every tool call: timestamp, tenant, user, client ID, tool, scope used, result and a request hash. Customers will ask for this export.
9. Set `Cache-Control: no-store` on token responses, and never log `Authorization` headers.
10. Run a cross-tenant test in CI: a token for tenant A calling tenant B's endpoint must return 401 or 403, every build.

---

## Common mistakes

- **Treating the API key as the MCP credential.** API keys have no user, no consent and no audience. Fine for a prototype, not for production agents.
- **One giant `full_access` scope.** It makes consent meaningless and step-up impossible.
- **Reading the tenant from the prompt or tool arguments.** The tenant must come from the token and your directory.
- **Long-lived access tokens "to avoid re-login".** Use refresh tokens instead.
- **Building DCR in 2026.** It's deprecated. Start with Client ID Metadata Documents.

---

## Key takeaways

- An MCP server is an OAuth 2.1 **resource server**. Let a real authorization server issue tokens.
- Clients must send a `resource` parameter, and your server must check that **it** is the token's audience.
- **Client ID Metadata Documents** are now the recommended registration method. Dynamic Client Registration is deprecated.
- For multi-workspace users, **bind each token to a tenant-scoped resource URI** so a token for one workspace cannot be used on another.
- Use **step-up authorization** to put a human approval in front of destructive tools.
- Give customer admins a connected-apps screen, revocation, a write-access policy and audit exports. Without these you won't pass an enterprise security review.

---

## Questions & answers

### Does my MCP server need OAuth if it only runs locally?
No. Local servers that use the stdio transport should take credentials from the environment, such as an API key in a config file. The OAuth specification applies to remote, HTTP-based MCP servers.

### Can the MCP server issue its own tokens?
The specification allows the authorization server to be hosted together with the resource server. In practice, keep them separate. Your MCP server stays a simple token validator, and you can change identity providers without touching tool code.

### What is a Client ID Metadata Document?
It is a JSON document, hosted at an HTTPS URL, that describes an OAuth client: its name, redirect URIs and other metadata. The URL itself is used as the `client_id`. Your authorization server fetches it during login, so AI clients don't need to register in advance.

### How do I stop an agent from acting on the wrong customer account?
Bind the token to the tenant. Either issue tokens whose audience is a tenant-specific MCP endpoint, or include a tenant claim taken from your user directory. Then resolve the tenant on the server for every call, and never accept a tenant ID as a tool argument.

### How long should MCP access tokens last?
Typically 5 to 15 minutes, with refresh tokens for longer sessions. Short lifetimes make revocation effective. Refresh tokens are at the authorization server's discretion, so clients must not assume they will receive one.

### What should an enterprise customer be able to see?
A list of connected AI clients per user, the scopes each one holds, when each was last used, a revoke button, a policy that blocks write scopes, and an exportable log of every tool call.

---

## References

- Model Context Protocol, *Authorization* specification, version 2026-07-28 — modelcontextprotocol.io/specification/2026-07-28/basic/authorization
- RFC 9728, OAuth 2.0 Protected Resource Metadata
- RFC 8707, Resource Indicators for OAuth 2.0
- RFC 8414, OAuth 2.0 Authorization Server Metadata
- RFC 9207, OAuth 2.0 Authorization Server Issuer Identification
- IETF draft, OAuth Client ID Metadata Document (draft-ietf-oauth-client-id-metadata-document)
- OAuth 2.1 (draft-ietf-oauth-v2-1)
- RFC 6750, OAuth 2.0 Bearer Token Usage (insufficient_scope)
- OWASP Top 10 for Large Language Model Applications
- WorkOS AuthKit documentation — MCP token verification (encoding the organisation in the resource URI)
- Descope documentation — Multi-tenant MCP server (single URL with tenant selection at consent)

---

*Planning an MCP server or AI integration for your SaaS? I help product teams design the auth, tenancy and tool boundaries before they ship. [Work with me](/work-with-me/) or read more about my [AI integration work](/expertise/ai-integration/).*

<!--
OPEN GRAPH IMAGE
File: /assets/og/blog/mcp-server-authentication-oauth.png (1200×630)
Use the existing branded OG template. Title on 2 lines: "MCP Server Authentication" / "OAuth 2.1 for Multi-Tenant SaaS". Small label: "2026 CTO Guide". Visual: a padlock connected to three small workspace tiles (Acme, Globex, Initech), one highlighted.
Alt text: "MCP Server Authentication: OAuth 2.1 for Multi-Tenant SaaS — Ashish Makwana"

LINKEDIN HOOK (first line)
"Dynamic Client Registration is now deprecated in the MCP spec. If your SaaS is building an MCP server, here's what replaced it — and the tenant problem nobody's talking about."
Link in first comment: https://ashishmakwana.com/blog/mcp-server-authentication-oauth/?utm_source=linkedin&utm_medium=social&utm_campaign=post_mcp_auth
-->
