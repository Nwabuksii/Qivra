# MVP Roadmap and Engineering Plan

## Personalized AI Messaging Assistant

**Status:** Proposed execution plan\
**Launch order:** Android first; WhatsApp first, subject to feasibility
validation

## 1. Delivery strategy

Validate the core promise before attempting every platform and media
type: an assistant that understands a conversation, responds in the
user's chosen style, and gives precise control over whether, when, and
how it sends.

Priorities: 1. Global personalization. 2. Feedback-based learning. 3.
Message-burst understanding. 4. Fast, accurate text drafts. 5. Safe
approval and controlled auto-send where supported. 6. Contact-level
configuration and entitlement enforcement. 7. Scheduling, cancellation,
and duplicate prevention. 8. Privacy, reliability, and observable
performance.

Voice cloning, extensive media processing, advanced business tooling,
and additional platforms should not delay the core text MVP unless
validated as essential.

## 2. Confirmed direction versus proposals

### Confirmed product direction

-   Android first and WhatsApp first.
-   Deep customization is the primary differentiator; speed and accuracy
    follow.
-   Users learn the AI through corrections and feedback.
-   Previous-chat analysis is optional and permission-based.
-   Free tier uses global settings; paid features may add
    contact-specific customization.
-   Users can control timing, automation mode, conversational
    initiative, and media preferences.
-   Multiple incoming message blocks must be understood as a
    conversation.
-   New messages normally update a queued response while preserving its
    appointed send time.
-   Danger messages must not receive automatic replies; draft and alert
    the owner.
-   Quiet hours, alert intensity, repeat alarms, and contact rules are
    configurable.
-   One voice identity per user if personalized voice ships; replacement
    requires confirmation, re-authentication, owner notification, and
    verified deletion.

### Proposed implementation

Technology choices, stage gates, test targets, and sequencing below are
recommendations, not final commitments.

### Open decisions

Exact WhatsApp method, AI provider/model, hosting, plan prices, credit
quotas, voice provider, retention policy, launch media scope, budget,
and team size.

## 3. Milestones

### Milestone 0 --- Feasibility and risk spike

**Goal:** Validate critical platform assumptions before building the
full product.

Tasks: - Compare supported WhatsApp connection methods for
personal/business use. - Verify inbound events, outbound sending,
history access, delivery statuses, media types, and rate limits. -
Document capability differences by account/platform. - Test Android
background execution and alert limitations. - Benchmark candidate AI
models for latency and cost. - Review voice provider terms, consent,
deletion, and security if cloning is considered. - Define data
classification, retention, deletion, and incident-response
requirements. - Prototype event ingestion → generation → draft/send
decision.

Exit criteria: - Written capability matrix. - No critical dependency on
unsupported high-risk methods. - Baseline generation and external
delivery metrics. - Go/no-go decision for auto-send and voice features.

### Milestone 1 --- Secure foundation

Tasks: - Authentication, sessions, and revocation. - User/tenant
authorization. - Global settings API and versioning. -
Contact/conversation model. - Server-side entitlement model. - Encrypted
credential storage and connection lifecycle. - Audit events, structured
logs, metrics, and error reporting. - Android onboarding and navigation.

Exit criteria: - Cross-user access tests pass. - Settings versions
remain consistent. - Secrets are absent from client bundles/logs. -
Disconnect and revocation tested.

### Milestone 2 --- Personalized drafts

Tasks: - Global writing profile and common controls. - Natural-language
instruction parser that proposes a settings diff. - Confirmation for
persistent changes. - Feedback events for edits, approvals, rejections,
and explicit corrections. - Reviewable learned preferences. - Compact
context retrieval. - Message-burst grouping. - Response planner
supporting one or multiple blocks. - Draft inbox and editing. -
Evaluation set for style match, coherence, and correctness.

Exit criteria: - User can edit, approve, and reject. - Global/contact
scopes are isolated. - Message bursts are handled coherently. -
Persistent settings do not change silently. - Review-required drafts
explain the reason in user-safe language.

### Milestone 3 --- Controlled automation

Tasks: - Contact profiles and entitlement checks. - Per-contact paused,
draft-only, and automatic modes. - Pause-all. - Immediate-by-default
when enabled and no delay exists. - Exact delay, delay range, scheduled
time, quiet hours. - Grouping debounce and conversation versioning. -
Revalidate before send. - Durable outbox, job leases, idempotency,
retries, and reconciliation. - Manual-chat conflict handling. - Activity
states for queued, draft, sent, failed, cancelled, superseded.

Exit criteria: - Pause-all prevents queued sends. - New messages update
pending replies while preserving appointed time by default. - Race tests
avoid duplicate sends. - Ambiguous provider timeouts are reconciled
before retry. - Sends are refused if permission/integration is invalid.

### Milestone 4 --- Safety, alerts, and privacy

Tasks: - User confidence threshold. - Risk classification and approval
routing. - Danger draft-only handling and immediate notification. -
Quiet hours, repeat alarms, priority rules, acknowledgement. -
Review/reset/delete learned preferences. - History-analysis consent and
scope where supported. - Export/deletion and retention jobs. -
Prompt-injection and authorization abuse tests.

Exit criteria: - Danger events produce no auto-reply. - Draft and alert
attempts are recorded. - Alert dispatch is not misrepresented as
acknowledgement. - Pause-all and disconnect work. - Deletion propagates
to derived data and caches.

### Milestone 5 --- Credits and business basics

Tasks: - Subscription integration and entitlements. - Credit ledger with
reservation, debit, reversal, and reconciliation. - Usage dashboard and
warnings. - Spending caps and hard limits. - Approved business knowledge
base. - Grounded responses for FAQs, prices, products, policies,
hours. - Human handoff for uncertain/high-risk enquiries.

Exit criteria: - Concurrent operations cannot overspend credits. - Every
costly operation checks entitlement. - Missing business facts lead to
uncertainty/handoff, not fabrication. - Users can view usage and limits.

### Milestone 6 --- Media and voice (conditional)

Tasks: - Opt-in image/document/audio processing. - Voice-note
transcription and generation. - If cloning is approved: enrollment
passage, consent, secure storage, one-profile lock, re-authentication,
owner notification, verified deletion, replacement. - Formal/informal
delivery controls without changing voice identity. - Media credit
metering and per-contact settings. - Abuse/security review.

Exit criteria: - Media processing requires consent and entitlement. -
Retention is defined. - Replacement is blocked until deletion is
verified. - Quality, latency, cost, and abuse controls meet agreed
thresholds.

### Milestone 7 --- Closed beta

Tasks: - Small cohort and clear capability disclosures. - Draft-only or
limited auto-send based on integration risk. - Monitor latency, edits,
failures, false emergency flags, credit cost, and account warnings. -
Collect feedback on naturalness and message grouping. - Feature flags,
staged rollout, rollback, incident response.

Exit criteria: - No unresolved critical security/privacy issue. -
Reliability and costs are within agreed limits. - No material pattern of
duplicate/unauthorized sends. - Personalization meets the agreed quality
threshold. - Support can handle disconnection, deletion, billing, and
incidents.

## 4. Workstream ownership

  -----------------------------------------------------------------------
  Workstream                          Responsibility
  ----------------------------------- -----------------------------------
  Product                             Scope, UX, priorities,
                                      entitlements, acceptance criteria

  Android                             Onboarding, settings, draft review,
                                      alerts, permissions

  Backend                             APIs, authorization, data model,
                                      profiles, billing integration

  Messaging integration               Feasibility, webhooks, send
                                      adapter, status reconciliation

  AI/personalization                  Context, response planning,
                                      feedback learning, evaluation

  Safety/privacy                      Risk rules, emergency handling,
                                      consent, retention, threat model

  QA/reliability                      Integration, concurrency, latency,
                                      security regression

  Operations                          Monitoring, incidents, provider
                                      health, queues, costs
  -----------------------------------------------------------------------

A small team can combine roles, but each responsibility must have an
owner.

## 5. Definition of done

Every feature includes: - Validation, authorization, and tenant scope
checks. - Loading, success, empty, and error states. - Logs/metrics
without unnecessary message content. - Unit tests and relevant
integration/end-to-end tests. - Concurrency/retry tests where sending or
jobs are involved. - Privacy and retention review. - Entitlement
enforcement where relevant. - Documentation of capabilities and
limitations. - Feature flag/rollback plan for risky functionality.

## 6. Initial test matrix

### Personalization

-   Global settings apply to eligible chats.
-   Contact override affects only that contact.
-   Conversation instruction affects only that conversation.
-   Temporary override expires correctly.
-   Ambiguous persistent instruction asks for confirmation.
-   Learning can be reviewed, disabled, reset, and deleted.

### Conversation grouping

-   Three quick messages can be understood as one thought.
-   Distinct questions can receive separate replies.
-   New message before scheduled send updates content but preserves time
    by default.
-   Contact rules can override grouping/scheduling.
-   Out-of-order events do not create duplicate replies.

### Automation

-   Immediate mode sends promptly when eligible.
-   Exact/ranged delay and quiet hours work correctly.
-   Pause-all blocks all pending automatic sends.
-   Manual-chat conflicts follow per-contact configuration.
-   Provider timeout does not trigger blind duplicate retry.
-   Delivery state remains distinct from send-request acceptance.

### Safety

-   Low confidence creates a draft.
-   Danger creates a draft and urgent notification attempt, but no
    auto-reply.
-   Ordinary emotional conversation follows settings unless danger
    threshold is reached.
-   Harmless mention of a hospital does not automatically imply
    emergency.
-   Financial/legal commitments follow approval policy.
-   Model output cannot override send permissions.

### Voice

-   One active profile per user.
-   Re-authentication before deletion.
-   Owner notification attempted.
-   Replacement blocked until deletion is verified.
-   Style changes do not change voice identity.
-   Consent and entitlement required.

### Privacy/security

-   User A cannot access User B's contacts, messages, drafts, voice
    assets, or credits.
-   Spoofed/replayed webhooks are rejected.
-   Prompt injection cannot change settings or reveal secrets.
-   Deletion reaches applicable caches and derived stores.
-   APIs and workers enforce the same authorization rules.
-   Secrets and sensitive content are not exposed in logs.

## 7. Personalization evaluation

Use a consented test set with casual, formal, humorous, affectionate,
emotional, business, ambiguous, multilingual/code-switching (if
supported), multi-message, and emergency scenarios.

Measure: - Style match. - Factual correctness and grounding. -
Conversation coherence. - Appropriate message-block count. - Uncertainty
handling. - Safety routing. - Latency and cost.

Do not judge only by approval rate. Use edits, explicit ratings,
structured review, and representative tests.

## 8. Proposed performance targets

-   p95 backend event acceptance below 500 ms.
-   p95 short-context generation below 5 seconds, excluding external
    delivery.
-   Due jobs start within 1 second under normal load.
-   Zero known duplicate sends in release-blocking retry/concurrency
    tests.
-   Every reply attempt has a correlation ID and traceable lifecycle.
-   External delivery latency is reported separately.

These are proposed targets, not guarantees; adjust after baselines and
sustained tests.

## 9. Release gates

**Integration readiness:** capability matrix, policy review, risks,
permission UX, failure tests.\
**Security readiness:** threat model, tenant isolation, secret handling,
re-auth, deletion tests, critical findings resolved or explicitly
accepted.\
**Quality readiness:** personalization evaluation, batching, safety
suite, latency/cost baseline, duplicate/stale-send tests.\
**Beta readiness:** support process, consent/privacy notices, credit
caps, feature flags, rollback, monitoring.

## 10. Main risks and mitigations

  -----------------------------------------------------------------------
  Risk                                Mitigation
  ----------------------------------- -----------------------------------
  WhatsApp cannot support intended    Validate early; ship only supported
  personal automation                 capabilities

  Generic replies                     Feedback learning, contact context,
                                      style evaluation, user controls

  Stale/incorrect reply               Confidence/risk routing,
                                      versioning, send-time revalidation

  Duplicate replies                   Durable outbox, idempotency,
                                      reconciliation, concurrency tests

  Slow generation                     Compact context, cached settings,
                                      model routing, background learning

  High voice/media costs              Credits, quotas, opt-in, cost
                                      visibility

  Voice misuse                        Consent, secure enrollment,
                                      one-profile lock, verified deletion

  Emergency alert failure             Track attempts, explain OS limits,
                                      never claim acknowledgement without
                                      proof

  Scope creep                         Ship core text flow first; gate
                                      media and new platforms

  Credit abuse                        Server-side entitlements and atomic
                                      ledger

  Privacy/legal breach                Minimization, retention/deletion,
                                      legal review, incident plan
  -----------------------------------------------------------------------

## 11. Launch and later priorities

### Initial launch

Android, validated WhatsApp capability set, global personalization,
feedback learning, coherent message grouping, draft review, safe
controlled automation, timing, pause controls, confidence routing,
urgent alerts, activity log, privacy controls, usage visibility.

### First updates

Improve style matching, expand contact customization, add grounded
business FAQ support, add media according to demand/cost, add
personalized voice after provider and security validation.

### Later

iOS, additional platform adapters, team workflows, multiple business
numbers, advanced analytics/CRM, richer proactive messaging.

## 12. Decisions needed before implementation commitment

1.  Exact WhatsApp integration and capability matrix.
2.  Backend framework and hosting.
3.  AI provider/model strategy.
4.  Voice cloning provider and release scope.
5.  Plan names, prices, credit allocations, and feature gates.
6.  Data retention/residency/deletion policy.
7.  Draft-only launch versus controlled auto-send from day one.
8.  Initial media types.
9.  Team size, budget, and schedule.
10. Legal review for privacy, platform, consumer, and voice
    requirements.

## 13. Final delivery principle

Do not launch everything at once. Validate the integration, build the
personalized text assistant and safe draft flow, prove coherent
message-burst handling, then add controlled automation. Expand to media,
voice, business tools, and other platforms only after technical,
privacy, cost, and safety requirements are met.
