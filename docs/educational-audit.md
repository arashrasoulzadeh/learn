# Educational audit — learning improvement roadmap

This document records the concrete implementation scope, not a certificate of technical accuracy or mastery. Each increment needs successful full GitHub Actions verification before moving main, and deployment must be checked separately.

## Shared foundation
- [x] Add study guide, recommended prerequisites, related lessons and optional local study progress across all 60 routes (e30792f; verification run 46855917286 passed; main fast-forward confirmed).
- [x] Author three active-recall prompts with model answers for each lesson, and self-assessment UI (9e13158; CI 46857214007 passed; included in main 524b469).
- [x] Add optional spaced-review scheduling, due queue, calendar-day tests and deletion (524b469; CI 46857591068 passed; main fast-forward confirmed; subsequent deployment confirmed by the final run below).

## Networking — incremental enrichment
All ten lesson sources and field exercises were inspected at varying levels of depth during the audit. Existing stage simulations and field exercises are preserved; the new study guide experiments use explicit simplified models and local calculation only. Verified (46858526201), merged as 5f5839a and deployed successfully (46861449848):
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

Additional network topics (HTTP/2/3 and QUIC, CORS, detailed congestion control, IPv6 and NAT) are future scope, not claimed as exhaustively taught by these small experiments. Expand existing lessons when their instructional value justifies it; avoid duplicating recall cards or existing simulations. All calculations have deterministic test cases and a mobile keyboard/reset E2E scenario, which subsequently passed in the final run below.

## Backend — incremental enrichment
All ten lesson scenarios and bounded field exercises were inspected. The decision workbench adds local models with selectable inputs, assumptions, outputs and diagnostics, without replacing the existing debugger. Verified (46861407483), merged as f30b69a; subsequent deployment confirmed by the final run below:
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

These models are deliberately bounded, not measurements, production routers, authenticators or token validators. The test suite checks every permitted input combination and a mobile policy exercise; CI subsequently passed in the final run below.

## Remaining 40 study models — integrated candidate
The existing database workbench, architecture workshop, system console and infrastructure labs are preserved. The additional guide models explore adjustable inputs, explicit assumptions and trade-offs, rather than replacing existing traces. Published route IDs were checked against the repository tree. Some related examples are intentionally revisited with different parameters for transfer practice.
- [x] Data (10): write amplification, page-read estimates, B-tree height, atomic withdrawals, lock cycles, connection budgets, replication backlog, hot shards, cache hit load, single-flight.
- [x] Design/architecture (10): substitution contracts, lifetimes, family compatibility, pricing invariants, observer failure isolation, dependency lifetimes, atomic commits, import direction, service boundaries, outbox recovery.
- [x] Distributed systems (10): deadline budgets, weighted load, throughput ceilings, CDN traffic, redelivery, token buckets, breaker probes, fencing, partition reads, quorum.
- [x] Infrastructure (10): failure capacity, catch-up, host routing, headroom, Amdahl speedup, probe choices, stale endpoint snapshot, rollout connection budget, promotion eligibility, session recovery.

Local drafts passed strict TypeScript and 50 calculation tests. The integrated candidate has a 1,427-combination test, independent expected results for every model, per-route browser checks and a mobile keyboard test. These subsequently passed in the final run below. Technical assumptions were clarified during integration; real service behavior and performance are not measured. The data and advanced source definitions and all ten supplementary infrastructure pages were examined again for their goals, normal/edge scenarios, assumptions, pitfalls and references. All existing primary teaching experiences remain available. Technical limitations and future scope are explicit rather than treated as solved by small models. Final CI and screenshot review evidence is recorded below.

## Final verification
- [x] All 60 model changes passed full build, cross-browser, quality, accessibility and security gates in run 46872180131 and merged to main at 48281b0. Reviewed all 12 open-study-guide screenshots (six groups, desktop/mobile); controls and outputs visible and contained in scrolling dialogs. References 116/116; favicon console error resolved. Lighthouse still reported a serious timeline label-content-name-mismatch despite the revised aria-label, so the timeline now uses the native visible button name with separate description; added a targeted axe regression gate. Exact-commit CI and production deployment are confirmed below.
- [x] Reviewed ten Lighthouse screenshots from run 46871300083; 116/116 references reachable; sampled performance 98–100, accessibility and SEO 100. Identified a missing base-aware favicon and visible-label/accessible-name mismatch in timeline buttons; corrected both with regression coverage. Subsequent CI and open-guide visual review are recorded below.
- [x] Add open-dialog accessibility checks (critical/serious violations fail), desktop/mobile screenshots for one representative lesson in each of the six groups, and cross-browser smoke tests for additional study models. Preserve screenshot artifacts independently of Playwright output-directory cleanup. These checks subsequently passed.
- [x] Final educational review, technical verification, accessibility and desktop/mobile screenshot review, and verified main deployment. The desktop/mobile review is the previously recorded 12 open-guide screenshots and ten Lighthouse screenshots; the final timeline fix was subsequently verified by automated regression tests, not a new manual screenshot inspection.
- [x] Exact final application commit [`ef3cfca`](https://github.com/arashrasoulzadeh/learn/commit/ef3cfca65325bd081e9724031efbfb5d62574d87) passed [verification run 46878497903](https://github.com/arashrasoulzadeh/learn/actions/runs/46878497903) and [main deployment run 46880940427](https://github.com/arashrasoulzadeh/learn/actions/runs/46880940427) on 2026-12-02. Build, all curriculum checks, type checking, production build, 307 Chromium E2E tests, 18 accessibility tests (including the timeline rule), 32 Firefox/WebKit tests, quality checks, and Pages deployment succeeded. The reference audit returned 116 reachable, 0 broken, 0 unverified; npm audit reported 0 vulnerabilities at that time. Ten Lighthouse samples scored 100 for accessibility, best practices, and SEO, and 91–100 for performance. [Study visual artifacts](https://github.com/arashrasoulzadeh/learn/actions/runs/46880940427/artifacts/15603966120) and [quality reports](https://github.com/arashrasoulzadeh/learn/actions/runs/46880940427/artifacts/15603257185) were retained; this closeout reviewed the CI logs and artifact metadata, not the new image contents. See [published site](https://arashrasoulzadeh.github.io/learn/). Future curriculum additions listed above are outside this completed 60-route scope.

## Workflow
Do not equate authored checkboxes with CI success. Inspect existing lessons before each change, keep stable IDs and Persian RTL prose / LTR code, and do not weaken existing tests. Update the record with exact successful workflow and deployment links after verification. Do not fast-forward main while checks are pending or failing.
