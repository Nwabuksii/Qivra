# VeloceQivra — Phase 1, Stage 1.1
## Requirements Specification

**Status:** Finalized draft for product planning  
**Product:** VeloceQivra by Veloce  
**Initial platform:** Android  
**Initial messaging focus:** WhatsApp personal accounts and WhatsApp Business  
**Primary differentiator:** Deep personalization of AI-generated communication

---

## 1. Product vision

VeloceQivra is a personalized AI communication assistant that helps people and businesses respond to messages in a style appropriate to the user, contact, and conversation.

It should learn from user-approved corrections and feedback, understand conversational context, and provide different levels of assistance—from drafting suggestions to automatic replies—while keeping the user in control.

### Product promise

**Your personality. Your conversations. Your AI.**

VeloceQivra should not merely produce generic chatbot responses. It should help users communicate in their own style, within the permissions and capabilities of the connected messaging platform.

## 2. Product goals

1. Generate relevant replies that reflect a user's communication style.
2. Allow users to configure behavior globally and, where supported by the integration and subscription, separately for individual contacts or conversations.
3. Learn from explicit feedback and corrections without silently making unwanted persistent changes.
4. Offer draft-only and automatic-reply workflows with clear user control.
5. Handle message bursts and conversational context intelligently.
6. Prioritize privacy, security, platform compliance, and account safety.
7. Support a path from personal use to business messaging.
8. Provide a sustainable subscription model with server-enforced entitlements and transparent usage limits.

## 3. Target users

### 3.1 Personal users
People who want help replying to friends, family, colleagues, and other contacts while retaining their own tone and preferences.

### 3.2 Business users
Individuals and organizations that need help responding to customer enquiries, sharing approved information, and escalating conversations to a human when needed.

### 3.3 Initial platform scope
- Android is the first client platform.
- WhatsApp is the first messaging integration target.
- Both personal WhatsApp and WhatsApp Business are product requirements.
- iOS and additional messaging platforms are future expansion targets.
- Integration feasibility must be evaluated separately for each account type.

## 4. Core product principles

- **User control:** Users choose whether the AI drafts or sends messages.
- **Explicit consent:** Connecting an account, importing eligible history, processing optional media, using voice features, and enabling auto-send require clear permission as applicable.
- **Privacy by design:** Collect and retain only data required for the chosen features.
- **Style without fabrication:** The AI may imitate communication style but must not invent facts, claim actions the user has not taken, or make unsupported promises.
- **Safety overrides customization:** Style settings cannot override security controls, consent requirements, platform rules, or emergency-handling rules.
- **Honest capability boundaries:** The UI must clearly distinguish supported functionality from unavailable or experimental features.
- **Reversible automation:** Users must be able to pause automation and disconnect an integration.
- **Measurable quality:** AI quality, latency, errors, and cost must be evaluated continuously.

## 5. Account connection and messaging integration

### 5.1 Required account types
The product should support:
- Personal WhatsApp accounts, if a secure and policy-compliant integration can provide the required capabilities.
- WhatsApp Business accounts through a suitable supported integration.

### 5.2 Integration selection criteria
Evaluate candidate methods against:
1. Required incoming-message access.
2. Authorized outgoing-message capabilities.
3. Support for personal and business account types.
4. Latency and reliability.
5. Authentication and permission model.
6. Platform terms and policy compliance.
7. Risk of account restriction or loss.
8. Supported message types and event delivery.
9. Operational cost and maintenance burden.
10. Ability to disconnect and revoke access cleanly.

### 5.3 Required integration behavior
Where the chosen integration supports it, the system should:
- Receive eligible incoming-message events.
- Identify the correct account and conversation.
- Send replies only after the relevant user permissions and automation rules are checked.
- Track delivery or failure status where the platform exposes it.
- Handle retries and duplicate events safely.
- Detect expired, revoked, or unhealthy connections.
- Allow users to disconnect and reconnect.
- Never expose credentials or tokens in client logs.

### 5.4 Capability validation
A successful proof of concept must demonstrate actual supported behavior using test accounts. Do not assume that WhatsApp Business APIs can read or automate every personal WhatsApp conversation.

If one integration cannot support both account types, investigate a separate supported path for each. If a required capability is not available safely, document the limitation and propose a fallback before implementation proceeds.

## 6. Personalization requirements

### 6.1 Global writing profile
Users should be able to configure:
- Preferred language and language mixing.
- Vocabulary, slang, and abbreviations.
- Capitalization and punctuation.
- Emoji frequency and selection preferences.
- Typical message length.
- Whether they use one message or multiple message blocks.
- Formality, warmth, directness, humour, and emotional expressiveness.
- Conversational initiative and preferred response style.

### 6.2 Contact- and conversation-specific profiles
Where technically supported, users should be able to define different styles and instructions for individual contacts or conversations.

Examples include:
- Casual with friends.
- Warm and informal with family.
- Concise and professional with colleagues.
- Polite and businesslike with customers.

### 6.3 Instruction scope and precedence
Apply instructions in this order:
1. Temporary override.
2. Conversation-specific instructions.
3. Contact-specific profile.
4. Global profile.
5. Product defaults.

Security, consent, platform restrictions, and safety policies always take precedence over this hierarchy.

### 6.4 Natural-language configuration
Users should be able to describe preferences in ordinary language, such as asking for shorter replies or fewer emojis. The system should translate the request into settings or instructions that the user can inspect.

Persistent changes should be previewed and confirmed before being saved when they materially change behavior.

## 7. Personality learning and conversation history

### 7.1 Feedback-based learning
- Users can edit AI-generated drafts.
- Users can optionally explain why a reply was incorrect or unnatural.
- The system may infer a preference from feedback but should avoid overreacting to a single ambiguous edit.
- Persistent preference changes should be inspectable and reversible.
- Users should be able to reset learned preferences.

### 7.2 Previous-conversation analysis
If the integration and platform permissions permit access:
- Ask for explicit consent before analyzing selected history.
- Let users choose which eligible conversations to analyze.
- Explain what will be derived from the history.
- Store only the information needed for the feature.
- Provide controls to inspect and delete derived preferences and imported data.

Do not promise historical chat access until the actual integration supports it.

## 8. Smart reply requirements

### 8.1 Context construction
A reply may use:
- The incoming message.
- Relevant, authorized conversation context.
- The applicable style profile and instructions.
- Approved personal or business knowledge.
- Current automation and safety settings.

Context from one contact must never leak into another contact's reply.

### 8.2 Message bursts
The system should recognize when several consecutive messages from the same person form one conversational turn. It should avoid replying separately to every fragment when a single considered response is more appropriate.

### 8.3 Response shape
The AI should select an appropriate format:
- One concise message.
- Several message blocks matching the user's habits.
- A short sequence of separate replies when appropriate.

### 8.4 Uncertainty
When a reply is ambiguous, insufficiently grounded, or outside configured confidence requirements:
- Create a draft and ask the user to review it.
- Request clarification where appropriate.
- Avoid automatically sending a speculative answer.

Confidence scores must be evaluated against observed quality; a model's self-reported confidence alone is not a sufficient guarantee.

### 8.5 Corrections and regeneration
Users should be able to edit, approve, reject, regenerate, or manually send a draft. Feedback collection should be transparent and configurable.

## 9. Automation and timing

### 9.1 Per-contact modes
Provide:
- **Paused:** Do not generate or send automatic replies for that contact; draft behavior should follow the user's explicit configuration.
- **Draft-only:** Generate suggestions but never send them automatically.
- **Automatic:** Allow sending only when all user, platform, subscription, and safety conditions are satisfied.

### 9.2 Global pause
A global pause-all control must override per-contact automation and queued jobs. The backend must recheck the pause state immediately before sending.

### 9.3 Timing
- If no delay is configured, process eligible replies as soon as practical.
- If a delay is configured, schedule the reply for the selected time.
- If a new message arrives while a reply is queued, normally reconsider the draft while preserving the appointed send time, unless the user configured a different rule.
- Cancel or invalidate stale jobs safely.
- Report failed or cancelled jobs accurately.

The app can optimize its own processing time but cannot guarantee external network delivery time.

## 10. Safety and human control

### 10.1 Sensitive or urgent messages
Detect potential emergencies, threats, serious distress, medical crises, and situations requiring personal judgment.

For likely urgent-danger cases:
- Do not automatically send a normal reply where the safety rules require escalation.
- Notify the user promptly.
- Offer an optional high-priority alarm if configured.
- Make it easy for the user to take over.

### 10.2 No false commitments
The assistant must not falsely claim that the user is coming, has called someone, has paid, has agreed to something, or has taken another action that has not been confirmed.

### 10.3 Safety tests
Test ambiguity, prompt injection, malicious instructions inside incoming messages, sensitive information, duplicate events, emergencies, and pause-all during queued jobs.

## 11. Privacy, security, and account controls

Requirements include:
- Secure authentication and session handling.
- Encryption in transit and appropriate protection at rest.
- Server-side access checks and strict separation between users.
- Secure token and secret storage.
- Minimal, redacted logs.
- Configurable retention and clear deletion procedures.
- Account disconnection and revocation.
- User-visible activity history.
- Rate limiting and abuse prevention.
- Backend enforcement of subscription entitlements.
- Incident monitoring and response procedures.

No system should claim perfect security. Risks and limitations must be documented and tested.

## 12. Subscription and commercial requirements

The product should support a free tier and paid plans, with exact prices and quotas decided after model-cost and usage research.

Potential entitlement dimensions include:
- Number of contact profiles.
- AI usage and rate limits.
- Access to conversation-history analysis.
- Advanced automation controls.
- Voice and media capabilities.
- Storage and history retention.
- Business knowledge base and reporting features.

Payment status and entitlements must be verified server-side. Payment webhooks must be idempotent, and failed payments, cancellations, renewals, and refunds must be handled consistently.

Paystack may be evaluated for Nigerian customers; the final provider choice is not yet fixed.

## 13. Business requirements

For the business edition, plan for:
- Organization workspaces and roles.
- Approved FAQs, product information, prices, and policies.
- Grounded answers based on approved knowledge.
- Business hours and out-of-hours behavior.
- Human handoff and conversation takeover.
- Reporting for response times, handoffs, unanswered questions, satisfaction, and cost.
- Future team assignment and integrations.

Business features must not be allowed to leak personal user data or invent business policies.

## 14. Initial MVP requirements

The initial MVP should aim to include:
1. Android registration and onboarding.
2. One validated messaging integration path, with personal and business account support implemented only where each path is confirmed feasible.
3. Global writing-style customization.
4. Personalized reply generation.
5. Draft review, editing, approval, and rejection.
6. Feedback-based preference learning.
7. Contact-specific profiles if supported by the integration and launch plan.
8. Immediate or scheduled replies where supported.
9. Automatic, draft-only, paused, and global pause-all controls.
10. Basic urgent-message escalation.
11. Secure backend, activity history, and usage tracking.
12. Basic subscription and entitlement handling.
13. Privacy controls, monitoring, and release-readiness testing.

Voice imitation, advanced media understanding, additional messaging platforms, iOS, and the full business team experience are post-MVP unless later scope review explicitly changes the priority.

## 15. Non-functional requirements

The team must define measurable targets during architecture and MVP planning for:
- Reply-generation and end-to-end latency.
- Availability and error rates.
- Duplicate-send prevention.
- Recovery from transient failures.
- AI quality and style similarity.
- Cost per active user and per generated reply.
- Data retention and deletion completion.
- Security testing and incident response.
- Accessibility and Android device compatibility.

Do not invent performance targets before measuring the chosen integration and model stack. Establish baseline measurements and then set release thresholds.

## 16. Dependencies and open decisions

The following are deliberately not considered finalized:
- The exact integration method for personal WhatsApp.
- The exact integration method for WhatsApp Business.
- Whether one or separate integration paths are required.
- Android framework and backend technology.
- AI provider/model and fallback strategy.
- Hosting, database, and queue infrastructure.
- Subscription names, prices, quotas, and payment provider.
- Voice provider and supported voice features.
- Quantitative performance and quality thresholds.
- Final list of MVP screens.

These decisions should be made in the appropriate later stages, using proof-of-concept results and cost estimates rather than assumptions.

## 17. Stage 1.1 acceptance checklist

Stage 1.1 is ready to be marked complete when:
- [x] Product vision and target audiences are documented.
- [x] Android-first and WhatsApp-first direction is documented.
- [x] Both personal WhatsApp and WhatsApp Business are requirements.
- [x] Integration selection prioritizes functionality, speed, security, and account safety.
- [x] Personalization, learning, drafts, and automation requirements are documented.
- [x] Safety, privacy, and user-control requirements are documented.
- [x] MVP and future expansion are separated.
- [x] Unknown platform capabilities are explicitly marked for validation.
- [ ] The user approves this requirements specification as the working baseline.

## 18. Next stage

**Phase 1, Stage 1.2 — MVP scope**

Use this specification to classify each feature as:
- Must have for the first MVP.
- Should have if feasible within the initial release.
- Post-MVP.
- Blocked pending integration feasibility.

Do not start production implementation of platform-dependent features until the required capabilities have been demonstrated in a proof of concept.
