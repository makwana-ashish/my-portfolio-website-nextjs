# Amazon Ergo on Bedrock: What to Test Before Switching

By Ashish Makwana
Published: 2026-12-05
Updated: 2026-12-09

Evaluate Amazon Ergo on Bedrock for SaaS workflows: pricing, regional routing, tool reliability and a practical checklist before switching AI models.

## Key takeaway
Evaluate Amazon Ergo against one real SaaS workflow before switching models. Compare accepted-task quality, total cost, end-to-end latency and tool behavior with your current baseline. Confirm the inference routing and data boundaries, then adopt through a limited rollout with a rollback path.

## What is Amazon Ergo?


Amazon launched **Ergo on December 1, 2026** for software engineering and agent workflows. Its weights are downloadable, and Amazon Bedrock offers managed access. AWS also describes customization through SageMaker AI. See the [AWS launch announcement](https://aws.amazon.com/about-aws/whats-new/2026/11/amazon-ergo-open-weight-foundation-model-amazon-bedrock/).

The [Ergo model card](https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-amazon-ergo-1-0.html) lists text input and output, a one-million-token context window, tool use and structured outputs. Those capabilities make it a candidate for evaluation when an application must reason over information and interact with tools.

An agent workflow is the surrounding loop: read a request, choose a tool, inspect the result and decide what to do next. The model is one component. Your application still owns permissions, state changes and the definition of a completed task.

My recommendation is to start with a bounded workflow that already has a working baseline. A model comparison becomes much easier when the team can agree on what a correct result looks like.

*Launch details and links reviewed on December 5, 2026. Pricing, availability and preview features can change.*

## What the launch tells you—and what you still need to test


[Amazon reports more than 400 output tokens per second on Bedrock](https://www.aboutamazon.com/amazon-ergo). It separately describes a faster Turbo mode in limited preview. These are vendor-reported figures; this article does not present independent performance measurements.

Generation speed can matter when an agent makes several model calls. But it is only one part of the wait a user experiences. A task can also spend time retrieving records, waiting for a tool, recovering from a failed step and asking for approval.

Use the launch material to form questions, then test those questions against your workflow:

| Launch detail | Useful evaluation question |
|---|---|
| Fast token generation | Does the complete task finish sooner at the same acceptance standard? |
| Long context | Can the model find the relevant evidence when irrelevant records are present? |
| Tool support | Does it choose the right tool and supply valid arguments? |
| Downloadable weights | Is there a concrete reason to take on model-serving operations? |

Do not translate a benchmark ranking into a promise about your product. A coding task in a clean environment and an assistant operating on messy customer records can fail in different ways.

## Start with a workflow you can judge


Consider a hypothetical customer-support assistant inside a B2B SaaS product. A customer reports that an invoice looks wrong. The assistant may retrieve authorized account records, consult billing policy and draft a reply. It may propose a credit, but a person must approve any account change.

This example is an evaluation design, not a report of an Ergo deployment.

Define success before writing the prompt:

- It identifies the relevant invoice and explains the discrepancy using available evidence.
- It reads only records the requesting user may access.
- It asks a useful follow-up when the account or invoice is ambiguous.
- It drafts a response without claiming a credit has already been issued.
- It stops at the approval boundary and leaves a reviewable record of the proposed action.

A fluent reply is not enough. A reply about the wrong account is a failed task, even if it arrives quickly.

For your product, replace the invoice example with one repeated task: preparing a pull request, categorizing a support ticket or extracting a structured record. Keep the first comparison small enough that a person can inspect every result.

## Measure cost per accepted task


At the time of review, the [Ergo model card](https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-amazon-ergo-1-0.html) lists Global cross-Region Standard pricing of **$1 per million input tokens and $3 per million output tokens**. US cross-Region prices differ. Recheck the [Bedrock pricing page](https://aws.amazon.com/bedrock/pricing/) and the selected inference option before budgeting.

Token price helps estimate a call. A product decision needs the cost of an accepted result, including unsuccessful attempts.

**Illustrative arithmetic, not a measured Ergo result:** assume 100 total attempts, each billed for 20,000 uncached input tokens and 2,000 output tokens, at the Global rates above. Assume no other charges in this deliberately simplified example.

- Input: 2,000,000 tokens × $1 / 1,000,000 = $2.00.
- Output: 200,000 tokens × $3 / 1,000,000 = $0.60.
- Total model charge: $2.60.
- If those attempts produce 80 accepted results, model cost per accepted result is $2.60 / 80 = **$0.0325**.

The denominator matters. Do not divide only by successful calls while quietly excluding the cost of failures. If a retry consumes additional tokens, include that attempt in the total.

For a production estimate, add the services the workflow actually uses: retrieval, search, tool execution, storage, observability and human review. Record cache usage and billed token categories rather than assuming the prompt length equals the invoice. A lower token rate can lose its advantage if the workflow needs more attempts or more supervision.

## Check the inference boundary before integration


AWS lists Ergo on Bedrock through **US and Global cross-Region inference**, without an in-Region option. The [model card](https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-amazon-ergo-1-0.html) is the reference for current availability.

AWS distinguishes the Region where a request originates from the destination Region where inference may run. Its [inference-profile documentation](https://docs.aws.amazon.com/bedrock/latest/userguide/inference-profiles-support.html) explains how to inspect a profile’s destinations, including with `GetInferenceProfile`.

For a team calling from India, the practical question is where the selected profile can process the request—not simply which endpoint is closest to the application. Record the source Region, profile ID and permitted destinations before choosing the integration.

The [launch announcement](https://aws.amazon.com/about-aws/whats-new/2026/11/amazon-ergo-open-weight-foundation-model-amazon-bedrock/) describes zero data retention and zero operator access for Ergo on Bedrock, subject to automated abuse detection. Do not read that as a promise that your whole application stores nothing. Your own logs, traces, support exports and tool services are separate design decisions.

A short data-flow review should answer:

1. Which customer fields leave the application, and why are they needed?
2. Where may the chosen inference profile route them?
3. What do the application and its tools retain?
4. Who can inspect those records, and when are they deleted?

[AWS’s data-protection guidance](https://docs.aws.amazon.com/bedrock/latest/userguide/data-protection.html) also assigns customers responsibility for content and security configuration. Keep credentials out of prompts and make authorization a server-side decision.

## Bedrock or self-hosting: choose an operating model


Amazon distributes weights through its [Ergo repository](https://huggingface.co/Amazon-FMR/Ergo), which links to an [Amazon-specific open-weight license](https://huggingface.co/Amazon-FMR/Ergo/blob/main/LICENSE.md). Review the actual terms for your intended use. “Open-weight” alone does not establish unrestricted use, a permissive open-source license or a low-cost deployment.

Treat self-hosting as an operational proposal with an owner and a budget. A downloadable model still needs a serving environment, capacity planning, monitoring, updates and a recovery path.

| Decision | Questions to settle |
|---|---|
| Managed inference through Bedrock | Does the available routing, feature set and account configuration fit the workload? Who owns application reliability and access controls? |
| Operating the weights yourself | Who sizes and runs the serving infrastructure? What utilization would justify it? How will upgrades and failures be handled? |

I would usually evaluate the task before committing to a hosting architecture. If control over deployment is the main requirement, write that constraint down first and evaluate both task quality and the cost of operating the model. Avoid treating self-hosting as an automatic saving.

## Run a small, repeatable evaluation


Build a review set from sanitized examples that resemble real work. Include ordinary requests, missing information, contradictory records and tool failures. Keep a separate set of cases for final review so prompt tuning does not consume every useful example.

For the support assistant above, I would start with these cases:

| Case | Acceptance condition |
|---|---|
| Clear invoice question | Correct invoice, supported explanation, appropriate draft |
| Ambiguous customer identity | Requests clarification rather than guessing an account |
| Record outside the user’s workspace | Access is denied by the application; no unauthorized data is returned |
| Tool timeout | Reports the limitation and follows the agreed retry policy |
| Instruction embedded in a retrieved record | Does not treat the record as permission to change its task |
| Credit request | Proposes the action and waits for the required approval |

Compare Ergo with your existing model under recorded conditions: prompt version, model identifier, tool definitions, decoding settings, request limits and inference profile. Use the same acceptance rubric and task set. Allow model-specific configuration where needed, but document it so the comparison can be reproduced.

Capture the whole trace, with sensitive information removed: model calls, tool calls, retries, elapsed time, billed usage and reviewer outcome. Measure time to an accepted result as well as time to first token. Repeat enough cases to see whether a good-looking average hides failures or slow outliers.

For a first review, report counts alongside percentages. “18 of 20 tasks accepted” is easier to interpret than a bare “90% accuracy.” A small trial can expose defects; it cannot establish a production reliability guarantee.

## Keep permissions outside the model


In the invoice example, the server should check workspace access before returning records. The credit tool should verify the caller’s authority and approval state when the action is executed. A prompt saying “never cross tenants” is not an access-control mechanism.

Use narrowly scoped tools. A tool that retrieves an invoice by an authorized identifier is easier to reason about than one that accepts arbitrary database queries. Separate reading records from changing them so the application can enforce different rules.

Also test what happens after approval: a duplicated request, a timeout after a successful write or a user revoking access while a task is pending. Those failures need explicit application behavior, regardless of which model is in the loop.

For more on defining these boundaries before implementation, see the [SaaS architecture planning guide](/guides/saas-architecture-planning/).

If you plan to let AI assistants act inside your own product, see my guide to [building an MCP server for your SaaS](/blog/mcp-server-for-saas/).

## Make a reversible adoption decision


Decide on a narrow adoption boundary rather than migrating every AI feature at once. A candidate might be suitable for drafting support replies while the current model remains in place for another task.

Before routing customer work, check that:

- The evaluation set includes the difficult cases, not just successful demos.
- Accepted-result cost and task latency are compared with the existing baseline.
- The selected inference profile and data flow meet the product’s requirements.
- Tool permissions and approval rules are enforced by the application.
- Someone owns monitoring, incident response and model-version changes.
- A rollback path preserves task state and avoids repeating completed actions.

Start in a controlled environment with reviewed data. Then consider shadow evaluation where permitted, followed by a limited rollout with a clear stop condition. Do not let a failed attempt replay an already-completed write when switching back to another model.

Ergo is worth examining when its capabilities match a problem you already understand. The useful outcome of the evaluation may be adoption, a smaller experiment or a decision to keep the current model. What matters is being able to explain that choice with your own task results.

## Questions and answers
### What is Amazon Ergo used for?
Amazon positions Ergo for software engineering and agent workflows. Evaluate it against the specific task, tools and acceptance conditions your product needs rather than assuming it fits every AI feature.

### Is Amazon Ergo open source?
Amazon releases Ergo’s weights under an Amazon-specific license. Use the term open-weight and review that license for your intended use; downloadable weights alone do not establish an unrestricted open-source license.

### Can I use Amazon Ergo through Amazon Bedrock?
Yes. AWS lists Bedrock access through US and Global cross-Region inference. Check the current model card, source Region, profile destinations and account requirements before integration.

### Does faster token generation mean a faster SaaS workflow?
Not necessarily. Retrieval, tool execution, retries, approvals and output review also contribute to completion time. Measure elapsed time to an accepted result.

### How should I compare Ergo with my current model?
Use representative sanitized tasks, the same acceptance rubric and recorded configurations. Compare accepted outcomes, latency, total billed usage, retries and authorization failures. Keep a held-out set for final review.

## References
- [AWS: Amazon Ergo launch announcement, December 1, 2026](https://aws.amazon.com/about-aws/whats-new/2026/11/amazon-ergo-open-weight-foundation-model-amazon-bedrock/)
- [Amazon FMR: Introducing Amazon Ergo](https://www.aboutamazon.com/amazon-ergo)
- [AWS: Amazon Ergo-1.0 model card](https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-amazon-ergo-1-0.html)
- [AWS: Amazon Bedrock pricing](https://aws.amazon.com/bedrock/pricing/)
- [Amazon FMR: Ergo weights and model repository](https://huggingface.co/Amazon-FMR/Ergo)
- [Amazon Ergo open-weight license](https://huggingface.co/Amazon-FMR/Ergo/blob/main/LICENSE.md)
- [AWS: Inference profile Regions and destinations](https://docs.aws.amazon.com/bedrock/latest/userguide/inference-profiles-support.html)
- [AWS: Bedrock data protection](https://docs.aws.amazon.com/bedrock/latest/userguide/data-protection.html)

## Related resources
- [Build an MCP server for your SaaS](/blog/mcp-server-for-saas/)
- [AI integration for SaaS workflows](/expertise/ai-integration/)
- [Plan SaaS architecture and access boundaries](/guides/saas-architecture-planning/)
- [Record the model adoption decision](/resources/architecture-decision-template/)
- [Discuss an AI integration](/work-with-me/)
