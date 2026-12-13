# MCP Server for SaaS: When to Build One and How (2026 CTO Guide)

By Ashish Makwana
Published: 2026-12-09
Updated: 2026-12-13

Should your SaaS ship an MCP server? A practical guide to MCP vs API, architecture, OAuth, tenant isolation and planning a read-only pilot.

## Key takeaway
Build an MCP server for your SaaS if customers want to use your product from AI assistants, and your data or actions matter inside their daily work. Run it as a remote server over Streamable HTTP, protect it with OAuth, and expose a small set of task-shaped tools, not your whole API. Start read-only, then add writes.

## Before you build


Customers have started asking a new question in sales calls: **“Does it work with Claude?”** Sometimes it is ChatGPT, Cursor or Copilot. The useful follow-up is which task they want the assistant to complete.

The **Model Context Protocol (MCP)** gives AI applications a common way to discover and use outside tools and data. This guide is for SaaS founders, CTOs and engineering leads deciding whether their product needs that interface.

I’ll use **Planwell, a fictional project-management SaaS**, to work through the decision, architecture, security and build scope. The technical baseline is [MCP specification 2026-07-28](https://blog.modelcontextprotocol.io/posts/2026-07-28/).

> **Key terms**
>
> - **Host:** the AI application the customer uses.
> - **Client:** the connector inside that application.
> - **Server:** your product’s MCP interface.
> - **Tool:** an action the model can request.
> - **Streamable HTTP:** the transport for a remotely hosted MCP endpoint.
> - **OAuth resource server:** the service that checks access tokens before returning protected data.

## What is an MCP server?


**An MCP server is a program that exposes your product’s data and actions to AI applications in a standard format they all understand.** Each target client still needs compatible transport, authorization and feature support.

Three parts work together: the **host** is the AI app, the **client** sends MCP requests, and **your server** decides what the caller can see and do.

The [official server guide](https://modelcontextprotocol.io/docs/2026-07-28/learn/server-concepts) describes three building blocks:

- **Tools:** actions the model chooses, such as `create_task`.
- **Resources:** read-only context the application loads, such as a project brief.
- **Prompts:** reusable templates the user selects, such as a weekly-status workflow.

**What this means for you:** Your MCP server decides what an AI can see and do. Treat it like a new product surface, not a side project.

## MCP vs API: does an MCP server replace your REST API?


**No. An MCP server sits on top of your existing API or service layer.** Your API serves developers who write code. Your MCP server serves AI models that decide at runtime which action to take.

Here's how the two compare for a typical SaaS:

| Aspect | REST API | MCP server |
|---|---|---|
| Who calls it | Code a developer wrote | An AI model, acting for a user |
| How it's discovered | Docs, or an OpenAPI file | The client asks the server for its tools at runtime |
| Who picks the next call | Your app's logic, fixed in code | The AI model, based on the user's request |
| Auth | Whatever you chose (API keys, OAuth) | OAuth for protected HTTP servers; authorization is optional at protocol level |
| Best for | Predictable integrations and apps | Open-ended requests inside AI assistants |

The biggest difference is the caller. An AI model reads your tool descriptions and chooses. That's why tool design matters more than endpoint count (more on that in [Architecture](#architecture)).

One thing has changed recently. Older articles describe MCP as stateful, with a handshake and a session ID. The [2026-07-28 spec](https://blog.modelcontextprotocol.io/posts/2026-07-28/) removed both. Every request now carries its own protocol version and client details. That means any server instance can answer any request behind a normal load balancer, just like your API.

Protocol statelessness does not make your application stateless. Tenant permissions, audit history, background jobs and duplicate-write protection still need explicit ownership and storage.

**What this means for you:** keep your API. Build the MCP server as a thin, well-designed layer that calls your existing service code.

## Does your SaaS need an MCP server? (5-question checklist)


**You need one when customers want your product inside their AI workflows and you can name clear jobs for an agent to do.** Answer these five questions honestly:

1. **Are customers or prospects asking** for Claude, ChatGPT or Copilot integrations, in sales calls, support tickets or RFPs?
2. **Do users repeat the same look-ups or updates** that one sentence could replace? ("What's overdue in the Q1 launch project?")
3. **Is your data more useful next to other tools?** For example, combining Planwell tasks with email and calendar in one AI conversation.
4. **Do you already have a stable API** with per-user permissions you trust?
5. **Can you name 5–10 specific tasks** an AI should do in your product?


> ✅ **Rule of thumb:** 3+ yes answers, start a read-only pilot. 1–2, talk to customers first. 0, wait. Whatever your score, question 4—permissions—has to be a yes before you ship.

## Architecture: thin API wrapper vs task-shaped tools


**Design tools around user tasks, not around your endpoints.**

A large catalog consumes more context and creates overlapping choices. Similar names such as `get_task`, `get_task_by_id` and `get_tasks_v2` make selection harder. Return only the fields needed for the task, then measure whether the smaller catalog improves completion.

Here's the difference for Planwell:

| Thin wrapper (avoid) | Task-shaped tool (prefer) |
|---|---|
| `list_tasks` + `get_task` + `get_comments`, called in a loop | `summarize_overdue_tasks(projectId)` |
| `update_task` with 25 optional fields | `reschedule_task(taskId, newDueDate, reason)` |
| `search` returning full JSON records | `find_tasks(query)` returning title, owner, status and link |

The task-shaped versions do more work on your server, where you control speed, permissions and cost. The goal is fewer calls and clearer results; measure task completion and wrong-tool choices in the pilot.

[![MCP request flow through token validation, tenant permissions and the SaaS service layer](/assets/blog/mcp-server-for-saas/mcp-server-saas-architecture.svg)](/assets/blog/mcp-server-for-saas/mcp-server-saas-architecture.svg)

[Open the architecture diagram at full size](/assets/blog/mcp-server-for-saas/mcp-server-saas-architecture.svg).

**Request flow:** the client sends an authenticated request over Streamable HTTP. The server validates access, resolves tenant membership, authorizes the project and calls the existing service layer. Audit records capture the outcome without secrets.

### Local (stdio) vs remote MCP servers

MCP defines two standard transports in the [current spec](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports):

- **stdio:** the AI app starts your server as a program on the user's own machine. This suits developer tools and command-line products. Credentials come from the local environment, not OAuth.
- **Streamable HTTP:** your server runs on the internet at one URL, such as `https://mcp.planwell.example/mcp`. For a hosted SaaS, this usually avoids a local installation.

The older HTTP+SSE transport is deprecated. Don't start new work on it.

### Choosing tools, resources and prompts

Start with task-shaped tools. Add resources for project context and prompts for repeatable workflows when the target clients support them.

## MCP server security


**Protect your MCP boundary like an API used by an unpredictable caller.** Authorization is optional in MCP itself; private SaaS data needs an authenticated, authorized boundary.

- **Use OAuth for private data.** Act as an OAuth 2.1 resource server and publish Protected Resource Metadata ([RFC 9728](https://datatracker.ietf.org/doc/html/rfc9728)) so clients can discover your authorization server.
- **Validate audience and expiry.** Accept only tokens intended for your MCP endpoint. Use separate credentials for downstream services instead of forwarding the incoming token.
- **Verify tenant membership.** Derive it from verified claims or a trusted lookup, never an unchecked tool argument. Check project access on every call.
- **Use narrow scopes.** Separate read and write access. Missing scopes should produce HTTP 403 and a Bearer `insufficient_scope` challenge with the required scopes.
- **Control consequential writes.** Separate deletion and bulk changes, enforce approval policy server-side, and make retries safe. Tool descriptions do not enforce confirmation.
- **Treat output as untrusted data.** Comments and documents can contain prompt injection. Return bounded fields, exclude secrets and limit the actions a manipulated model can reach.
- **Rate-limit and audit.** Track user, tenant, tool and outcome. Redact tokens and sensitive payloads, and control log access and retention.

> **Test this boundary:** a valid user requests a project in another tenant. The request must fail before any read or write, even when the project ID exists.

Use the [authorization specification](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization) and [security guide](https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices) to review token handling and integration threats.

## How to build an MCP server for your SaaS


**Start with a small set of user jobs and a working permission model.** Then build the narrowest integration that completes those jobs:

1. **Pick five useful tasks** from support requests, customer interviews or existing workflows.
2. **Design task-shaped tools** with strict schemas, clear descriptions and bounded outputs.
3. **Reuse your identity provider.** Publish protected resource metadata and define read/write scopes.
4. **Choose an official SDK** and pin the version you test.
5. **Test target clients** against staging: tool selection, denied access, empty results, retries and failure recovery.
6. **Add redacted audit logs** and rate limits before involving customers.
7. **Launch read-only**, inspect completed tasks and failed calls, then add controlled writes.

### One Planwell tool in TypeScript

The [SDK’s HTTP guide](https://github.com/modelcontextprotocol/typescript-sdk/blob/main/docs/serving/http.md) uses a per-request factory. Authentication middleware verifies the bearer token before handing its result to the MCP handler:

**Requires `@modelcontextprotocol/server` 2.1 or later.** The [2.1 changelog](https://github.com/modelcontextprotocol/typescript-sdk/blob/main/packages/server/CHANGELOG.md#210) records the addition of `scopeChallenge`.

```typescript
import { createMcpHandler, McpServer, requireScopes } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';
// Your application services: membership lookup, authorization and scoped reads.
import { membershipFor, assertProjectAccess, getOverdueTasks } from './planwell-service.js';

export const handler = createMcpHandler(() => {
  const server = new McpServer({ name: 'planwell', version: '1.0.0' });
  server.registerTool('summarize_overdue_tasks', {
    description: 'List overdue tasks in one project when a user asks what is late.',
    inputSchema: z.object({
      projectId: z.string().min(1),
      limit: z.number().int().min(1).max(25).default(10),
    }),
    scopeChallenge: requireScopes('planwell:read'),
  }, async ({ projectId, limit }, ctx) => {
    const authInfo = ctx.http?.authInfo;
    if (!authInfo) throw new Error('Authentication required');
    const { userId, tenantId } = await membershipFor(authInfo);
    await assertProjectAccess({ userId, tenantId, projectId });
    const tasks = await getOverdueTasks({ userId, tenantId, projectId, limit });
    const summary = tasks.map(({ title, owner, dueDate }) => ({ title, owner, dueDate }));
    return { content: [{ type: 'text', text: JSON.stringify(summary) }] };
  });
  return server;
});
```

Mount verified authentication and host/origin checks before `handler.fetch`; the SDK passes authentication through but does not validate a token itself. The three Planwell functions are application services: resolve the caller’s membership, enforce project access and query only that tenant’s data.

## Cost and timeline


**For planning, allow 2–4 weeks for a read-only pilot when the API and identity provider are ready.** Write actions and production controls expand the scope.

These are illustrative planning assumptions, not historical project ranges: one backend engineer at 40 hours a week, a small tool catalog and existing permissions. Budget QA and security review separately.

| Scope | Engineering effort | Calendar allowance | Engineering cost calculation |
|---|---|---|---|
| Read-only pilot: about five tools, OAuth and client tests | 80–160 hours | 2–4 weeks | 80–160 × your hourly rate |
| Read/write release: adds scoped writes, approvals and retry safety | 160–320 hours total | 4–8 weeks total | 160–320 × your hourly rate |
| Production rollout: adds operational hardening and remediation | 320–480 hours total | 8–12 weeks total | 320–480 × your hourly rate |

Each row is the total for that scope. Don't add the rows together. Use your own engineering rate, then add QA, security review, hosting and maintenance. Permission redesign, enterprise sign-in or extensive client compatibility work can exceed these allowances.

MCP’s [minimum twelve-month deprecation window](https://blog.modelcontextprotocol.io/posts/2026-07-28/) helps upgrade planning. Keep time for spec, SDK and client checks after launch.

## Measuring success


**Measure completed customer tasks, not call volume alone.** Track:

- **Task success:** did the workflow produce the intended result?
- **Wrong-tool selections:** which descriptions or schemas need work?
- **Active connections:** do connected accounts keep using the integration?
- **Support demand:** which repeated lookup requests decline?
- **Retention:** do connected accounts behave differently from comparable accounts?

Treat retention differences as a signal to investigate, not proof that MCP caused the change.

## Key takeaways


- An MCP server is a new front door for AI assistants. It sits on top of your API; it doesn't replace it.
- Build one when customers ask for AI integrations and you can name 5–10 clear tasks.
- Use a remote server over Streamable HTTP, OAuth with small scopes, and tenant membership verified through trusted authorization context.
- Design a few task-shaped tools instead of copying every endpoint.
- Launch read-only first, watch the logs, then add write actions.

## Questions and answers
### What is an MCP server in simple terms?
An MCP server exposes your product’s data and actions to AI applications through a common protocol. You choose which capabilities to expose and enforce the caller’s permissions. Compatible clients can discover those capabilities, but transport, authorization and feature support still need to match.

### Is an MCP server just a wrapper around my API?
It reuses your API or service layer, but should expose tasks rather than copy every endpoint. A tool such as “summarize overdue tasks” can combine several authorized service calls and return a short result. Keep names distinct, inputs strict and permissions enforced by the service layer.

### Should my MCP server be remote or local?
For most SaaS products, remote. A remote server runs over Streamable HTTP at one URL, so customers connect from their AI app without installing anything, and you control updates and security. Local servers use stdio and run on the user's machine. They suit developer tools and command-line products that need access to local files or environments.

### Is MCP secure enough for enterprise SaaS?
It can be, when the integration enforces OAuth, token audience checks, tenant membership and resource permissions. Add narrow scopes, controlled writes, redacted audit logs and rate limits. Treat tool output as possible prompt injection; protocol support alone does not make an application secure.

### How long does it take to build an MCP server?
Plan for about 2–4 weeks for a read-only pilot with about five tools, if your API and sign-in system are ready. For a production rollout with write actions, allow 8–12 weeks under the same planning assumptions. Permission redesign, enterprise sign-in and wider client testing can take longer.

### Do I need an MCP server if I already have a public API?
Yes, if customers need your product inside supported AI workflows. Your API remains the foundation for developers. An MCP layer makes selected capabilities discoverable to AI clients while your service layer continues to enforce permissions, business rules and data boundaries.

## References
- [The 2026-07-28 Specification](https://blog.modelcontextprotocol.io/posts/2026-07-28/)
- [Understanding MCP servers](https://modelcontextprotocol.io/docs/2026-07-28/learn/server-concepts)
- [Transports, specification 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports)
- [Authorization, specification 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization)
- [Security best practices](https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices)
- [MCP TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk)
- [Bringing MCP 2026-07-28 to Claude](https://claude.com/resources/articles/bringing-mcp-2026-07-28-to-claude)
- [RFC 9728: OAuth 2.0 Protected Resource Metadata](https://datatracker.ietf.org/doc/html/rfc9728)
- [TypeScript SDK: serve over HTTP](https://github.com/modelcontextprotocol/typescript-sdk/blob/main/docs/serving/http.md)
- [TypeScript SDK: require authorization](https://github.com/modelcontextprotocol/typescript-sdk/blob/main/docs/serving/authorization.md)

## Related resources
- [MCP authentication and tenant-bound tokens](/blog/mcp-server-authentication-oauth/)
- [Multi-tenant RAG isolation and permissions](/blog/multi-tenant-rag-saas/)
- [Discuss your SaaS architecture](/work-with-me/)
- [Explore AI integration](/expertise/ai-integration/)
- [Amazon Ergo on Bedrock: what to test before switching](/blog/amazon-ergo-bedrock-saas-evaluation/)
