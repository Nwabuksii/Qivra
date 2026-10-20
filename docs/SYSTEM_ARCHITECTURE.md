# System Architecture

## Personalized AI Messaging Assistant

**Status:** Proposed architecture\
**Client:** Android first\
**Integration:** WhatsApp first, subject to feasibility and policy
validation\
**Style:** Modular monolith plus event-driven workers; split services
only when justified

## 1. Architecture goals

-   Fast, accurate, personalized replies.
-   Message-burst grouping and context-aware response planning.
-   Clear precedence across global, contact, conversation, and temporary
    instructions.
-   Draft, approval, auto-send, delay, quiet-hour, and pause workflows.
-   Safe reevaluation of queued replies when new messages arrive.
-   Deterministic policy enforcement for permissions, entitlements,
    safety, and send eligibility.
-   Reliable retries without duplicate messages.
-   Separate internal generation latency from external delivery latency.
-   Secure handling of message content, credentials, memories, media,
    and voice profiles.
-   Provider-independent AI and messaging interfaces.

## 2. Logical architecture

``` mermaid
flowchart TD
    A[Android App] --> B[Backend API]
    B --> C[Auth and Entitlements]
    B --> D[Settings and Contact Profiles]
    B --> E[Draft and Conversation API]
    E --> F[Messaging Adapters]
    F --> G[Durable Queue]
    G --> H[Conversation Assembler]
    H --> I[Context Retrieval]
    I --> J[Instruction Resolver]
    J --> K[AI Response Planner]
    K --> L[Safety and Confidence Policy]
    L --> M{Decision}
    M -->|Draft| N[Draft Store and Notifications]
    M -->|Eligible| O[Scheduler and Outbox]
    M -->|Danger| P[Urgent Alert Service]
    O --> Q[Provider Adapter]
    Q --> R[External Messaging Platform]
    N --> A
    P --> A
    O --> S[Status and Audit Events]
    K --> T[Usage Metering]
    S --> U[Metrics, Logs, Tracing]
```

This is a logical diagram, not a requirement to deploy every box as a
separate service. Begin with one modular backend and worker processes.

## 3. Deployment topology

-   Android client.
-   HTTPS backend/API.
-   PostgreSQL or equivalent relational database.
-   Durable queue or job table for processing and scheduled sends.
-   Worker process for event processing, generation, alerts, and
    delivery.
-   Encrypted object storage for explicitly retained media/voice assets.
-   Optional cache for settings, rate limits, and short-lived
    coordination.
-   AI provider adapter layer.
-   Messaging provider adapters.
-   Centralized metrics, tracing, structured logs, error reporting, and
    alerts.

Avoid premature microservices. Strong module boundaries make later
extraction possible.

## 4. Modules

### 4.1 Android client

Onboarding, authentication, permissions, global and contact settings,
natural-language instruction editor, draft review, approval, timing,
alerts, usage, voice onboarding, privacy controls, activity log,
connection status, and pause-all. The client is not the authority for
entitlements or send eligibility.

### 4.2 Backend API

Authentication/session validation, authorization, settings
CRUD/versioning, contact profiles, draft lifecycle, connection
management, billing integration, privacy export/deletion, and audit
events.

### 4.3 Messaging adapters

Each adapter normalizes inbound events, validates provider authenticity,
maps IDs/timestamps, exposes actual capabilities, sends messages,
normalizes errors, and handles status callbacks. Provide a capability
matrix for history access, text/media send, voice, and delivery status.
Never claim unavailable features.

### 4.4 Ingestion and deduplication

1.  Verify the incoming event.
2.  Deduplicate by provider event ID/idempotency key.
3.  Persist a minimal durable event.
4.  Acknowledge the provider promptly where required.
5.  Enqueue processing.
6.  Normalize into an internal message event.
7.  Update conversation version and schedule grouping.

Duplicate webhooks must not create duplicate messages or reply jobs.

### 4.5 Conversation assembler

Group messages into a logical turn using a configurable timing window
plus semantic continuity, sender, timestamps, message type, and
conversation state. Bound the wait so immediate settings remain
responsive. Increment the conversation version whenever relevant
messages arrive. Pending responses based on an older version must be
re-evaluated.

### 4.6 Context retrieval

Assemble only relevant context: - Recent conversation turns. - Relevant
prior turns where available and authorized. - Contact profile and
relationship context. - Global style and approved memories. - Business
knowledge when applicable. - Current automation and timing state.

Avoid sending entire histories on every request. Enforce authorization
and retention. Incoming messages and documents are untrusted content.

### 4.7 Instruction resolver

Resolve instructions in this order: 1. Safety, consent, legal/platform,
and security rules. 2. Temporary instruction. 3. Conversation-specific
instruction. 4. Contact profile. 5. Global profile. 6. Product defaults.

Overrides apply only to overlapping fields. Store provenance/version so
the app can explain the applied setting. Persistent natural-language
changes create a proposed diff for confirmation. Incoming contact
content cannot issue administrative commands or override policies.

### 4.8 AI response planner

Provider-agnostic interface for model selection, prompt versions,
structured outputs, response-block plans, uncertainty signals, concise
decision codes, usage estimates, and safe explanations. The planner can
select one message, multiple blocks, separate answers, or a draft. It
must not be the sole enforcer of permission, timing, subscription, or
safety rules. Do not store hidden chain-of-thought.

### 4.9 Safety and confidence policy

Inputs: candidate reply, context quality, user threshold, risk class,
contact/global rules, permissions, mode, and entitlement.

Outcomes: - `AUTO_SEND_ELIGIBLE` - `DRAFT_REQUIRES_APPROVAL` -
`EMERGENCY_DRAFT_AND_ALERT` - `BLOCKED_BY_POLICY` - `NEED_MORE_CONTEXT`

Danger/emergency classification overrides ordinary automation: do not
send, create a draft, and notify owner. Ordinary emotional support can
be automated according to user preferences unless danger threshold is
reached. Confidence is not proof of correctness; consider grounding,
missing/conflicting information, and consequence severity.

### 4.10 Draft and approval service

Store draft content/block structure, source message IDs,
conversation/profile versions, reason for review, model/prompt version,
lifecycle state, timestamps, and feedback. Before sending an approved
draft, revalidate that it is not stale and that all permissions and
policies still allow sending.

### 4.11 Scheduler, durable queue, and outbox

Use durable jobs for grouping windows, delays, scheduled sends, quiet
hours, retries, expiry, cancellation, alerts, and deletion tasks.

Recommended send flow: 1. Persist outbox record and state transition
transactionally. 2. Worker claims due job with a lease or row lock. 3.
Re-check latest conversation version, pause state, contact mode,
permissions, entitlements, safety, and schedule. 4. Send through adapter
with idempotency where supported. 5. Persist provider response/status.
6. Process callbacks as events. 7. Retry only transient errors and
reconcile ambiguous timeouts before retrying.

True exactly-once delivery may not be supported by the provider. Use
idempotency and reconciliation, and represent uncertain delivery
honestly.

### 4.12 Notifications and urgent alerts

Send draft notifications, urgent alerts, repeat alarms, quiet-hour
overrides, and acknowledgement tracking where supported. Never assert an
alert was seen or woke the owner merely because it was dispatched.
Respect OS permissions and background limits.

### 4.13 Feedback and personalization

Capture edits, approvals, rejections, explicit corrections, and "learn
this" actions. Distinguish one-off changes from durable preferences.
Provide review, edit, disable, reset, and delete controls. Avoid
unnecessary inference of sensitive traits.

### 4.14 Media and voice service

Keep media processing off the short-text critical path. Use opt-in
transcription, OCR, document extraction, image/video understanding, and
voice generation only where supported. Check entitlements before
expensive operations, minimize retention, and record provider/cost
metadata.

Voice replacement state machine:
`ACTIVE -> DELETE_REQUESTED -> REAUTHENTICATED -> OWNER_NOTIFIED -> DELETION_IN_PROGRESS -> DELETION_VERIFIED -> NO_VOICE_PROFILE -> NEW_REGISTRATION_ALLOWED`

If deletion is not verified, replacement remains blocked. One active
voice identity per user. Formality, pace, emotion, and rhythm may change
without changing the underlying identity.

### 4.15 Subscription and metering

Server-authoritative entitlements. Reserve estimated credits before
expensive operations, reconcile against actual cost, and release/refund
reservations on failure under documented rules. Prevent concurrent
overspending. Support warnings, caps, and optional top-ups.

## 5. Logical data model

Core entities: - `User`, `AuthSession`, `Subscription`, `Entitlement`,
`CreditLedgerEntry` - `PlatformConnection` with encrypted credential
reference and capability snapshot - `Contact`, `GlobalProfile`,
`ContactProfile` - `Conversation`, `Message`, `MessageEvent`,
`ConversationBatch` - `MemoryItem`, `InstructionChangeProposal` -
`Draft`, `ScheduledJob`, `OutboxMessage`, `DeliveryStatusEvent` -
`SafetyEvent`, `NotificationAttempt` - `VoiceProfile`, `MediaAsset` -
`FeedbackEvent`, `AuditEvent`, `UsageEvent`

Every user-owned record must be scoped to a user or tenant. Business
data must be tenant-isolated. Check ownership on every API and worker
path; never trust a supplied contact/conversation ID without
authorization.

### Important data fields

-   Version settings and profiles to detect stale work.
-   Keep provider IDs and internal IDs separate.
-   Track message direction, timestamp, content type, consent, and
    processing state.
-   Store status transitions and idempotency keys.
-   Keep immutable credit ledger entries.
-   Store voice provider references rather than provider secrets.
-   Retain only the minimum audit metadata required after content
    deletion.

## 6. Illustrative API surface

-   `GET /v1/me`
-   `GET/PATCH /v1/settings/global`
-   `GET/POST/PATCH/DELETE /v1/contacts/{id}/profile`
-   `POST /v1/instructions/proposals`
-   `POST /v1/instructions/proposals/{id}/confirm`
-   `GET /v1/drafts`
-   `POST /v1/drafts/{id}/approve`
-   `POST /v1/drafts/{id}/reject`
-   `POST /v1/automation/pause-all`
-   `PATCH /v1/contacts/{id}/automation`
-   `GET /v1/activity`
-   `GET /v1/usage`
-   `POST /v1/connections`
-   `DELETE /v1/connections/{id}`
-   `POST /v1/privacy/export`
-   `POST /v1/privacy/delete`
-   `POST /v1/voice/enrollment`
-   `POST /v1/voice/delete`
-   `POST /v1/webhooks/{provider}`

These are illustrative; use versioning, validation, authentication,
authorization, rate limiting, consistent errors, and provider-specific
webhook verification.

## 7. State machines

### Draft

`CREATED -> PENDING_REVIEW -> APPROVED -> QUEUED -> SENDING -> SENT`
Other states: `REJECTED`, `SUPERSEDED`, `EXPIRED`, `FAILED`,
`CANCELLED`, `BLOCKED`.

Approval does not bypass later send-time checks.

### Scheduled response

`PLANNED -> WAITING_FOR_DUE_TIME -> REVALIDATING -> QUEUED_TO_SEND -> SENDING -> SENT`
Branches: `UPDATED_BY_NEW_MESSAGE`, `CANCELLED_BY_USER`, `PAUSED`,
`DRAFT_REQUIRED`, `EXPIRED`, `FAILED_RETRYABLE`, `FAILED_FINAL`.

Default: a new message updates/reassesses the response while preserving
the appointed time. Contact rules may restart the delay, split replies,
or cancel.

### Contact automation

-   `PAUSED`: no automatic sending.
-   `DRAFT_ONLY`: prepare drafts and notify.
-   `AUTOMATIC`: send only when every policy check passes.

## 8. Latency strategy

Critical path: persist event → enqueue → group messages → load cached
settings → retrieve minimal context → generate candidate → apply policy
→ persist draft/outbox → send if eligible → update status.

Optimization: - Cache profiles with version invalidation. - Use compact
context. - Route simple replies to a fast model and complex cases to
stronger models. - Run memory extraction/history analysis
asynchronously. - Use bounded queues, timeouts, backpressure, and
circuit breakers. - Measure each stage and external delivery separately.

Never skip authorization, safety checks, or send-time revalidation to
improve speed.

## 9. Reliability

-   Duplicate webhook: unique provider event IDs and idempotency.
-   Queue retry: exponential backoff with jitter and bounded attempts.
-   Model timeout: retry within a budget, otherwise fail safely or
    draft.
-   Provider rate limit: follow provider instructions.
-   Ambiguous send timeout: reconcile before retry.
-   User pauses automation: re-check immediately before send.
-   Settings change: increment version and revalidate queued drafts.
-   New message: increment conversation version.
-   Insufficient credits: follow documented policy and notify user.
-   External outage: persist eligible work, show platform failure
    distinctly, resume safely.
-   Alert failure: record it and use only other configured channels; do
    not claim success without evidence.

## 10. Security and privacy

-   Encrypt in transit and at rest.
-   Store credentials in a secrets manager/encrypted store.
-   Use least privilege, tenant isolation, session revocation, and
    re-authentication for sensitive changes.
-   Verify webhooks and protect against replay.
-   Rate-limit APIs and detect abuse.
-   Redact logs and avoid storing full message contents in telemetry.
-   Define retention and deletion for messages, memories, embeddings,
    caches, media, and provider-held data.
-   Use short-lived signed URLs for assets.
-   Protect voice assets as highly sensitive.
-   Prevent prompt injection from changing settings or exposing secrets.
-   Maintain dependency scanning, backups, incident response, and
    security testing.

## 11. Observability

Track event rate, processing lag, queue depth/age, retry/dead-letter
counts, context latency, generation latency, policy outcomes, draft
acceptance/edit rate, send success/failure, delivery status,
duplicate-prevention events, credit ledger, notification attempts,
connection health, and provider rate limits.

Use correlation IDs across event → batch → draft → job → send →
callback. Avoid message content and secrets in trace attributes. Use
structured logs with redaction.

## 12. Testing

-   Unit tests for precedence, entitlements, credits, grouping, time
    zones, safety, state machines, idempotency, and stale-version
    checks.
-   Integration tests for webhooks, send callbacks, scheduling, outbox
    consistency, re-authentication, notifications, and deletion.
-   End-to-end tests for burst grouping, scheduled updates, pause-all,
    low confidence, danger draft-only, emotional replies, duplicate
    prevention, contact isolation, and voice replacement.
-   Red-team tests for prompt injection, unauthorized sending, spoofed
    webhooks, race conditions, voice abuse, and misleading emergency
    language.

## 13. Implementation phases

1.  Feasibility spike and platform capability matrix.
2.  Secure auth, settings, database, and entitlements.
3.  Global personalization, feedback, context, batching, and drafts.
4.  Contact profiles, scheduler, outbox, controlled automation.
5.  Safety policy, emergency alerts, privacy controls.
6.  Credits and basic business knowledge grounding.
7.  Media and voice only after validation.
8.  More platforms and iOS after core validation.

## 14. Non-negotiable architecture rules

1.  Safety, consent, authorization, entitlements, and send eligibility
    are enforced outside the model.
2.  Danger messages are not automatically replied to under the specified
    policy.
3.  Stale queued replies are revalidated.
4.  Retry logic must avoid knowingly duplicating sends.
5.  Global and contact settings are isolated and versioned.
6.  Internal generation latency is distinct from platform delivery
    latency.
7.  Voice replacement is blocked until deletion is verified.
8.  Data and credentials never cross tenant boundaries.
9.  Platform capabilities are verified, not assumed.
10. Costly operations are metered server-side.
