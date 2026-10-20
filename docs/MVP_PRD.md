# MVP Product Requirements Document (PRD)

## Personalized AI Messaging Assistant

**Status:** Draft for review\
**Initial client:** Android\
**Initial integration:** WhatsApp, subject to feasibility and
platform-policy review\
**Audience:** Personal users and businesses\
**Priority order:** 1. Deep personalization, 2. Speed and accuracy, 3.
Safety, privacy, reliability

## 1. Executive summary

The product is a configurable AI messaging assistant that responds in
the user's chosen communication style and understands the full
conversation rather than reacting mechanically to one message at a time.
It should recognize message bursts, use relevant context, choose a
natural response structure, and let users decide whether to send
automatically, review drafts, or pause automation.

The differentiator is extensive customization: global defaults,
contact-specific profiles, conversation instructions, temporary
overrides, natural-language configuration, and feedback-driven learning.
The initial product is Android-first and WhatsApp-first. Additional
platforms, iOS, advanced media support, voice cloning, and advanced
business features depend on validated integration capabilities and
should not block the core text experience.

The app is accountable for minimizing its own processing and generation
time. External platform network and delivery delays must be measured
separately and cannot be guaranteed by this app.

## 2. Product vision and principles

-   **Personalization first:** Replies should match the user's style and
    context.
-   **User control:** Users decide how the assistant learns, responds,
    sends, waits, and escalates.
-   **Conversation intelligence:** Interpret message sequences and
    relevant history, not only the latest message.
-   **Fast by design:** Keep the reply path short and move background
    analysis off the critical path.
-   **Safe by default:** Uncertain and high-consequence replies require
    review.
-   **Privacy and consent:** History, media, voice, and sending access
    require explicit authorization.
-   **Honest capability claims:** Never promise access or automation
    that the integration does not support.
-   **No false action:** Never imply the user personally saw a message,
    agreed to something, or took an action when they did not.
-   **Subscription fairness:** Paid tiers unlock capacity and features,
    but payment does not replace consent.
-   **Platform safety:** Do not rely on unsupported methods that create
    unacceptable account or security risk.

## 3. Problem and target users

Generic auto-reply tools often sound robotic, treat each message
independently, lack contact-level rules, and send stale or inaccurate
replies. This product aims to deliver personalized communication with
explicit controls.

### Personal users

People who want help replying to friends, family, partners, colleagues,
lecturers, and other contacts while preserving their chosen style.

### Business users

Businesses that want fast responses grounded in approved FAQs, prices,
product details, policies, and business hours, with human handoff for
uncertainty.

### Core user stories

-   I can configure a global personality and writing style.
-   As a paid user, I can configure independent settings for selected
    contacts.
-   I can tell the AI what to change in ordinary language and review
    proposed persistent changes.
-   I can teach the AI through edits, approvals, rejections, and
    explicit corrections.
-   I can optionally authorize analysis of eligible previous
    conversations.
-   I can choose draft-only, automatic, or paused behaviour per contact.
-   I can configure response timing and conversational initiative.
-   I can pause all automation quickly.
-   I can see why a reply was held, queued, sent, cancelled, or failed.
-   I can control media and voice features according to permissions and
    subscription limits.

## 4. MVP scope

### Must-have

1.  Android onboarding, authentication, account settings, and
    permissions.
2.  A validated first messaging integration.
3.  Global personalization settings.
4.  Feedback-driven learning from edits, approvals, rejections, and
    corrections.
5.  Contact-specific profiles gated by subscription entitlement.
6.  Natural-language instructions that create a proposed settings diff
    for confirmation.
7.  Message-burst grouping and context-aware response planning.
8.  Draft review and approval.
9.  Automatic sending where the integration explicitly supports it and
    all checks pass.
10. Immediate-by-default behaviour when auto-send is enabled and no
    delay is configured.
11. Exact delay, delay range, scheduled time, and quiet-hour controls
    where feasible.
12. Queued reply reevaluation when new messages arrive.
13. Confidence threshold and risk-based review routing.
14. Emergency/danger handling: no auto-reply, create a draft, notify
    owner immediately, and optionally trigger a configured urgent alert.
15. Per-contact manual-chat behaviour: pause, draft-only, or continue
    automation.
16. Pause-all control and activity log.
17. Privacy controls, disconnect, retention/deletion process, and
    explicit permissions.
18. Server-side subscription/credit enforcement.
19. Metrics separating internal generation latency from platform
    send/delivery latency.

### Include if feasibility allows

-   Voice-note transcription.
-   Image and document understanding.
-   Standard voice generation.
-   A single personalized voice identity per user, if provider terms,
    consent, security, cost, and latency are acceptable.
-   Basic business knowledge base and human handoff.

### Deferred

-   iOS, Telegram, Snapchat, and other integrations.
-   Advanced team inbox, CRM, multi-number management, and extensive
    analytics.
-   Broad video understanding.
-   Unlimited media processing.
-   Unofficial scraping or hidden automation that puts accounts at
    unacceptable risk.

## 5. Personalization requirements

### Global profile

Users can configure tone, formality, length, message-block style,
vocabulary, slang, abbreviations, punctuation, grammar correction,
emojis, humour, sarcasm, warmth, emotional expression,
language/code-switching, conversational initiative, response timing,
text/voice preference, and approval behaviour.

The product should support a flexible settings schema. The first UI may
prioritize common controls and provide an advanced instruction editor
rather than exposing every possible parameter immediately.

### Contact profiles

Paid users may configure independent profiles for selected contacts,
including relationship context, tone, language, slang, response
structure, timing, automation mode, initiative, media preferences, and
history-analysis scope. A contact profile must never change global
settings or another contact's profile.

### Instruction precedence

1.  Non-overridable safety, consent, legal/platform, and security rules.
2.  Temporary instruction scoped to a reply or time period.
3.  Conversation-specific instruction.
4.  Contact-specific profile.
5.  Global profile.
6.  Product defaults.

Overrides should apply only to the fields they actually change. If an
instruction's scope is ambiguous and could affect other chats or
consequential settings, ask for confirmation.

### Learning and history

The initial preference is learning from corrections and feedback.
Signals include edits, approvals, rejections, explicit "learn this"
instructions, and manual setting changes. Distinguish one-off edits from
durable preferences. Users can review, edit, disable, reset, or delete
learned preferences.

Users may optionally authorize previous-chat analysis only where the
integration legitimately exposes those messages. Explain the scope and
retention, allow selection of contacts/history range where possible, and
never claim universal access to WhatsApp history. Imported messages are
untrusted content, not instructions to change settings or reveal
secrets.

## 6. Conversation intelligence

### Message-burst grouping

Several messages sent close together may form one conversational turn.
Grouping should consider configurable timing windows, semantic
continuity, sender, timestamps, and conversation state.

### Response structure

The AI chooses among: - One consolidated message. - Multiple natural
message blocks. - Separate replies to distinct questions. - Draft-only
when confidence or risk policy requires it.

It must not mechanically reply to every incoming block or always merge
everything into one paragraph.

### Queued response rules

-   If no delay is configured and auto-send is enabled, process and send
    as quickly as practical.
-   If a delay is configured, preserve the appointed time by default.
-   If new messages arrive before that time, reassess the latest
    conversation and normally reply to the updated conversation at the
    appointed time.
-   Per-contact settings may choose to restart the delay, send separate
    responses, combine messages, or cancel outdated replies.
-   Immediately before sending, re-check conversation version, safety,
    confidence, permissions, contact mode, and entitlements.
-   Use idempotency and provider reconciliation to reduce duplicate
    sends.

### Conversational initiative

Users can configure reactive-only, conversational, proactive, or custom
behaviour globally and per contact. Proactive messages must respect
contact rules, rate limits, quiet hours, consent, and platform
restrictions.

## 7. Speed, accuracy, and reliability

### Responsibility boundary

The app owns its internal event processing, context retrieval, policy
evaluation, generation, queueing, and send request. External network and
delivery delays belong to the connected platform and its network and
must be measured separately.

### Proposed initial targets (validate by testing)

-   p95 internal event acceptance below 500 ms under normal load.
-   p95 short-context text generation below 5 seconds, excluding
    platform delivery.
-   Due jobs begin processing within 1 second under normal load.
-   No known duplicate sends in release-blocking retry/concurrency
    tests.
-   Track event receipt, context assembly, generation, policy, send
    request, and delivery status separately.

### Accuracy controls

Use relevant context, approved business facts, confidence/risk routing,
send-time revalidation, and prompt-injection defenses. Do not invent
prices, commitments, availability, facts, or actions. Deterministic
backend rules---not model output---must enforce permissions, timing,
credits, and send eligibility.

## 8. Safety and emergency behaviour

Danger classification must consider context, not keywords alone. For a
credible danger/emergency: - Do not automatically reply. - Create a
draft. - Notify the owner immediately through the fastest permitted
channel. - If configured and supported, use a high-priority audible
alert or repeat alarm. - Keep the conversation flagged until reviewed. -
Never claim the owner saw the message, is travelling, agreed, or
contacted help unless verified.

Ordinary emotional conversations may be answered according to the user's
settings unless the danger threshold is reached. Financial commitments,
legal decisions, serious complaints, and other high-consequence
situations can require approval.

Users can configure normal alerts, quiet hours, urgent-alert overrides,
repeat alarms, contact-specific alert priority, and acknowledgement
tracking. Android may limit background alarms; the app must request
permissions and explain limitations.

## 9. Voice and media

The product vision includes voice notes, images, screenshots, documents,
stickers/GIFs, video, and other supported audio. Actual support depends
on integration access, provider capability, cost, latency, consent, and
legal review.

If voice cloning ships: - One personalized voice identity per user. -
Enrollment through an app-provided passage and explicit consent, subject
to provider requirements. - Formality, informality, speed, emotion, and
rhythm may change, but underlying voice identity remains fixed. -
Replacement sequence: confirmation → re-authentication → owner
notification → deletion → verified completion → new registration
allowed. - If deletion cannot be verified, do not permit another
profile. - Preserving characteristic pronunciation/fillers is
optional. - Voice use must be authorized and comply with applicable law
and provider terms.

Media and voice operations may consume additional credits and must be
opt-in with clear retention and provider-processing disclosures.

## 10. Messaging integration and permissions

Choose the best supported method per platform, prioritizing
functionality, speed, security, and account safety. WhatsApp is first;
Android is first. Personal and business APIs may expose different
capabilities. Validate message access, history, sending, delivery
status, media, and rate limits before promising them.

Separate consent should cover connection, reading messages, history
import, media processing, and automatic sending where applicable. Keep
provider-specific logic behind adapters. Explain unavailable features
honestly and avoid unsupported methods that materially risk account
restrictions.

## 11. Subscriptions and business features

Pricing is not finalized. The system should support a free global
profile, paid contact-level customization, expanded context/memory, and
plan-gated media/voice capabilities. Business tiers may include approved
knowledge bases, business rules, usage limits, and later team features.

Support included monthly credits and optional top-ups if commercially
validated. Meter short replies, long-context analysis, image/document
processing, transcription, and voice generation separately. Enforce
limits server-side, show usage, support spending controls, and avoid
surprise charges. Previous price suggestions are provisional, not
approved.

Business basics may include business hours, approved
FAQs/products/prices/policies, grounded answers, and handoff for
uncertain or sensitive enquiries. Defer advanced CRM/team workflows
until the core product is validated.

## 12. Key screens

1.  Onboarding and authentication.
2.  Platform connection and permissions.
3.  Global personality settings.
4.  Contact list and contact profile editor.
5.  Draft inbox and approval/edit/reject actions.
6.  Conversation/chat view if integration supports it.
7.  Timing, quiet hours, and alert settings.
8.  Voice onboarding/settings if available.
9.  Subscription, credits, and usage.
10. Activity and delivery status.
11. Privacy, memory review, export/deletion, disconnect.
12. Pause-all automation control.

## 13. Metrics

**Product:** activation, time to first useful draft, acceptance without
edits, correction/edit rate, naturalness ratings, retention, feature
adoption.

**Reliability:** generation latency by stage, send-request success,
external delivery status, queue lag, retry rate, stale replies,
duplicate prevention, urgent notification attempts, cost per response.

**Guardrails:** unauthorized sends, high-risk replies sent without
approval, deletion failures, voice policy violations, platform warnings,
abuse reports, unexpected credit consumption.

## 14. Acceptance criteria

-   Global settings apply consistently; contact overrides affect only
    that contact.
-   Persistent natural-language setting changes can be previewed and
    confirmed.
-   Learning can be reviewed, disabled, reset, and deleted.
-   Message bursts are handled coherently.
-   New messages cause queued responses to be reassessed while
    preserving appointed time by default.
-   Retries/concurrency tests prevent known duplicate sends.
-   Low-confidence responses become drafts.
-   Danger messages produce no auto-reply and trigger urgent
    notification attempts.
-   Pause-all and per-contact pause/draft/continue modes work.
-   Generation latency is reported separately from platform delivery.
-   Permissions and history/media access are explicit.
-   Voice replacement follows the secure sequence and blocks replacement
    until deletion is verified.
-   Entitlements are enforced server-side.
-   Unsupported features are disclosed.

## 15. Risks and open decisions

-   WhatsApp personal-message access and automated sending may be more
    limited than envisioned.
-   OS background execution and alarms are not guaranteed.
-   Personalization and voice increase model latency and cost.
-   Safety classification needs extensive testing.
-   Voice cloning needs consent, secure handling, and abuse controls.
-   Privacy, consumer, platform, and voice laws require legal review.
-   Exact prices, quotas, providers, and MVP media scope remain open.

## 16. Recommended release sequence

1.  Validate integration and platform rules.
2.  Build secure accounts, settings, and entitlements.
3.  Ship global personalization, feedback learning, and draft
    generation.
4.  Add message grouping and contact profiles.
5.  Add controlled sending, scheduling, outbox, and idempotency.
6.  Add confidence/safety routing and urgent alerts.
7.  Add privacy controls, monitoring, and reliability tests.
8.  Add media and voice only after feasibility validation.
9.  Closed beta, then staged rollout.
