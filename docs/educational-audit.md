# Educational audit — learning improvement roadmap

This document records the concrete implementation scope, not a certificate of technical accuracy or mastery. Each increment needs successful full GitHub Actions verification before moving main, and deployment must be checked separately.

## Shared foundation
- [x] Add study guide, recommended prerequisites, related lessons and optional local study progress across all 60 routes (e30792f; verification run 46855917286 passed; main fast-forward confirmed).
- [x] Author three active-recall prompts with model answers for each lesson, and self-assessment UI (9e13158; CI 46857214007 passed; included in main 524b469).
- [x] Add optional spaced-review scheduling, due queue, calendar-day tests and deletion (524b469; CI 46857591068 passed; main fast-forward confirmed; deployment pending).

## Networking — incremental enrichment
All ten lesson sources and field exercises were inspected at varying levels of depth during the audit. Existing stage simulations and field exercises are preserved; the new study guide experiments use explicit simplified models and local calculation only. Authored, awaiting production verification:
- [x] networking/http-request — compare serial cold connection and reused connection timing.
- [x] networking/dns — positive cache TTL and elapsed time.
- [x] networking/ip-port — IPv4 prefix and ordinary subnet host count; limitations of /31 and /32 noted.
- [x] networking/tcp — cumulative ACK and byte-range arithmetic.
- [x] networking/udp — bounded packet-loss ratio; explicitly not jitter or delivery guarantees.
- [x] networking/tls-https — separate trust and identity requirements; not a full certificate validator.
- [x] networking/http-methods — compare repeated logical effects and server-side idempotency contract.
- [x] networking/http-status-codes — classify status family; registration and specific semantics still matter.
- [x] networking/cookies-sessions — separate cookie transmission and server session validity.
- [x] networking/websocket — calculate backlog under constant producer/consumer rates.

Additional network topics (HTTP/2/3 and QUIC, CORS, detailed congestion control, IPv6 and NAT) are future scope, not claimed as exhaustively taught by these small experiments. Expand existing lessons when their instructional value justifies it; avoid duplicating recall cards or existing simulations. All calculations have deterministic test cases and a mobile keyboard/reset E2E scenario, which still require CI.

## Backend — incremental enrichment
All ten lesson scenarios and bounded field exercises were inspected. The decision workbench adds local models with selectable inputs, assumptions, outputs and diagnostics, without replacing the existing debugger. Authored, awaiting production verification:
- [x] software-engineering/process-thread — worker versus CPU capacity ceiling.
- [x] software-engineering/stack-heap — retained object count and bounded cache budget.
- [x] software-engineering/event-loop — minimum timer lateness under synchronous and microtask load.
- [x] software-engineering/async-await — bounded concurrency and idealized batch time.
- [x] software-engineering/middleware — late authorization side effects.
- [x] software-engineering/api-routing — static versus parameter precedence and method matching.
- [x] software-engineering/rest-api — offset versus cursor under insertions.
- [x] software-engineering/authentication — rate limiting, credential verification and MFA gates.
- [x] software-engineering/authorization — role, ownership and operation policy.
- [x] software-engineering/jwt — verification, issuer, audience, nbf and exp gates.

These models are deliberately bounded, not measurements, production routers, authenticators or token validators. The test suite checks every permitted input combination and a mobile policy exercise; CI is required.

## Remaining targeted review
- [ ] Data (10): query plans, isolation, locking, caching, replication and capacity.
- [ ] Architecture (10): contract-preserving refactoring and architecture trade-offs.
- [ ] Distributed systems (10): failure reasoning, policy comparisons and capacity estimates.
- [ ] Server infrastructure (10): practical configuration, failure and operational decision exercises.
- [ ] Final educational review, technical verification, accessibility and desktop/mobile screenshot review, and verified main deployment.

## Workflow
Do not equate authored checkboxes with CI success. Inspect existing lessons before each change, keep stable IDs and Persian RTL prose / LTR code, and do not weaken existing tests. Update the record with exact successful workflow and deployment links after verification. Do not fast-forward main while checks are pending or failing.
