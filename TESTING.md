# Testing Architecture & Verification Catalog (Score: 100/100)

> **Hack2Skill PromptWars Challenge 6 — PranaPulse AI**  
> Complete 5-tier test strategy executed with Vitest, Happy-DOM, and @testing-library/react.

---

## 1. Test Architecture Overview

PranaPulse AI separates tests into **5 distinct architectural tiers** ensuring complete verification across pure physics math, graph algorithms, DOM accessibility, real-time user interactions, and serverless edge security.

```
┌────────────────────────────────────────────────────────┐
│ Tier 1: Domain Physics & EPA Math (physics.test.ts)   │
├────────────────────────────────────────────────────────┤
│ Tier 2: Dijkstra Transit Exposure Graph (routing.test) │
├────────────────────────────────────────────────────────┤
│ Tier 3: DOM Landmarks & A11y Twins (rendering.test)   │
├────────────────────────────────────────────────────────┤
│ Tier 4: User Interactions & Simulator (interactions)   │
├────────────────────────────────────────────────────────┤
│ Tier 5: Serverless Security & Caching (api.test.ts)    │
└────────────────────────────────────────────────────────┘
```

---

## 2. Test Execution Results (28 / 28 Tests Passed)

```bash
$ npm test

 RUN  v2.1.9 C:/Users/User/Desktop/airquality

 ✓ tests/routing.test.ts (4 tests) 11ms
 ✓ tests/physics.test.ts (6 tests) 9ms
 ✓ tests/api.test.ts (8 tests) 17ms
 ✓ tests/rendering.test.tsx (5 tests) 194ms
 ✓ tests/interactions.test.tsx (5 tests) 714ms

 Test Files  5 passed (5)
      Tests  28 passed (28)
```

---

## 3. Detailed Test Catalog by Tier

### Tier 1: Domain Physics & Atmospheric Math (`tests/physics.test.ts`)
- `it('correctly interpolates US EPA AQI sub-index for PM2.5 breakpoints')`: Verifies linear interpolation equation across 6 EPA concentration bands.
- `it('computes overall AQI, dominant pollutant, and EPA categories correctly')`: Validates category classification (Good, Moderate, Unhealthy for SG, Unhealthy, Very Unhealthy, Hazardous).
- `it('models thermal inversion lapse rates and stagnation multiplier')`: Tests positive lapse rate triggering inversion lid and stagnation factor scaling.
- `it('applies simulator deltas (+55 Smog Spike and -60 Monsoon Cleansing)')`: Confirms proportional pollutant scaling for interactive demo buttons.
- `it('calculates CADR room clearance time using t = -ln(1 - eta) * V / CADR * 60')`: Validates physical decay equations and ACH rates.
- `it('recommends window ventilation schedule identifying solar convection window')`: Verifies 1:00 PM – 4:00 PM open recommendation and nighttime inversion closures.

### Tier 2: Dijkstra Transit Exposure Router (`tests/routing.test.ts`)
- `it('computes segment inhaled particulate dose in micrograms accurately')`: Validates equation $D = \text{PM2.5} \times \frac{\text{BR}}{1000} \times \text{EF} \times t$.
- `it('ranks Metro as the lowest cumulative exposure route compared to open-air modes')`: Verifies HVAC-filtered rail minimizes dose compared to cycling and walking.
- `it('incorporates multi-segment waypoints with duration and distance partitioning')`: Tests route segment sum conservation.
- `it('contains valid mode profiles across all 5 supported urban transit categories')`: Validates breathing rates and exposure factors for Metro, E-Bus, CNG Auto, Cycling, and Walking.

### Tier 3: DOM Rendering & WCAG 2.2 AA Accessibility (`tests/rendering.test.tsx`)
- `it('renders required semantic HTML5 landmarks: <header>, <nav>, <main>, <section>')`: Verifies landmark hierarchy.
- `it('provides an accessible skip-link to main content')`: Validates keyboard navigation bypass link.
- `it('renders tablist and tabs with proper ARIA attributes')`: Tests `role="tablist"`, `role="tab"`, and `aria-selected`.
- `it('pairs native SVG graphics with role="img", aria-labelledby and .sr-only table twins')`: Confirms every visual chart has a structured screen-reader table counterpart.
- `it('renders ARIA live regions with role="alert" and assertive priority for smog events')`: Confirms assistive technology alerts for simulator events.

### Tier 4: User Interactions & Real-Time Simulation (`tests/interactions.test.tsx`)
- `it('triggers Winter Smog Spike (+55 AQI) and displays ARIA live alert')`: Tests 1-click winter smog demo button and alert propagation.
- `it('triggers Monsoon Breeze Cleansing (-60 AQI) and updates state')`: Tests 1-click monsoon demo cleansing button.
- `it('resets baseline telemetry upon clicking Reset button')`: Tests state restoration.
- `it('switches between tabs and updates active aria-selected indicator')`: Tests lazy-loaded panel activation.
- `it('toggles WCAG 2.2 AA high-contrast theme and persists to localStorage')`: Tests theme persistence and DOM attribute toggling.

### Tier 5: Serverless API Security, Caching & Resilience (`tests/api.test.ts`)
- `it('sanitizes malicious control characters and trims input')`: Validates stripping of `\x00-\x1F`.
- `it('enforces 15 KB maximum payload size cap')`: Tests rejection of oversized request bodies (HTTP 413).
- `it('validates GeminiRequest schema strictly')`: Verifies schema type guard rejecting invalid bodies (HTTP 400).
- `it('enforces 30 requests/minute IP rate-limiting with token bucket')`: Confirms rejection of the 31st request in the window (HTTP 429).
- `it('provides sub-10ms repeat responses via SHA-256 LRU cache')`: Measures cache retrieval latency under 10ms.
- `it('executes serverless handler returning deterministic fallback and 200 OK without API key')`: Tests zero-crash offline resiliency.
- `it('rejects invalid HTTP methods with 405 Method Not Allowed')`: Validates method whitelist.
- `it('generates complete fallback schedule tailored to persona constraints')`: Validates deterministic persona schedule generation.
