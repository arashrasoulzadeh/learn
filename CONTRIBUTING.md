# Contributing to Learn

## Add a concept

Run `npm run new:concept -- networking dns` (replace category and slug). Edit the generated MDX and set draft to false when ready. Each lesson has a stable ID of category/slug. Add category metadata as a JSON file in src/content/categories if needed. The catalog and routes discover content automatically.

Required frontmatter: title, description, category, difficulty, estimatedMinutes. Optional: order, tags, prerequisites, related, draft. References use full IDs such as networking/http-request.

## Lesson structure

Start with a motivating problem and learning outcomes. Explain the mental model, include a visual or interactive example, concrete code or protocol messages, trade-offs, mistakes, a knowledge check, summary, and reliable primary references. Use original illustrations and code. Explain limitations of simulations. Do not invent benchmarks.

## Components

Use Callout, Quiz and VideoPlayer from src/components/learning. Add new simulations as focused React components and hydrate with client:visible. Keep content in MDX, styling in reusable CSS, and state local. Media should have captions or text equivalents and should not autoplay sound.

## Validation

Use Node.js 24 or later. Run `npm ci`, `npx playwright install chromium`, and `npm run verify` before publishing. Preview the production build under `/learn/`. Check keyboard navigation, small screens, light and dark themes, reduced motion and error scenarios.

Follow [AGENTS.md](AGENTS.md): when local execution is blocked, push a temporary `verify/*` branch and wait for its full GitHub Actions verification to succeed. Fast-forward `main` to the exact verified commit without a pull request or force push, then confirm the Pages deployment separately. Do not update `main` while verification is pending or failing.

## Presentation
The learning screen is immersive and uses all available viewport space. Keep the published MDX focused on the educational experience itself; extended source notes may live under docs/lessons. The root route starts with networking/http-request, while every lesson retains its own stable URL.

## Language
All published explanations, controls, captions, and accessible labels must be Persian. Use RTL for prose and LTR for code and HTTP wire examples. Use Persian digits for UI counters and leave protocol values unchanged.
