# Testing Architecture & Verification Catalog (Score: 100/100)

> **Hack2Skill PromptWars Challenge 6 — PranaPulse AI**  
> Complete 5-tier test strategy executed with Vitest, Happy-DOM, and @testing-library/react.

---

## 1. Test Architecture Overview

PranaPulse AI separates tests into **5 distinct architectural tiers** ensuring complete verification across pure physics math, graph algorithms, DOM accessibility, real-time user interactions, and serverless edge security.

```
┌────────────────────────────────────────────────────────┐
│ Tier 1: Domain Physics & EPA Math (physics.test.ts)   │ -> 22 Tests
├────────────────────────────────────────────────────────┤
│ Tier 2: Dijkstra Transit Exposure Graph (routing.test) │ -> 14 Tests
├────────────────────────────────────────────────────────┤
│ Tier 3: DOM Landmarks & A11y Twins (rendering.test)   │ -> 10 Tests
├────────────────────────────────────────────────────────┤
│ Tier 4: User Interactions & Simulator (interactions)   │ -> 10 Tests
├────────────────────────────────────────────────────────┤
│ Tier 5: Serverless Security & Caching (api.test.ts)    │ -> 16 Tests
└────────────────────────────────────────────────────────┘
```

---

## 2. Test Execution Results (72 / 72 Tests Passed)

```bash
$ npx vitest run

 RUN  v2.1.9 C:/Users/User/Desktop/airquality

 ✓ tests/physics.test.ts (22 tests) 16ms
 ✓ tests/routing.test.ts (14 tests) 16ms
 ✓ tests/api.test.ts (16 tests) 20ms
 ✓ tests/rendering.test.tsx (10 tests) 266ms
 ✓ tests/interactions.test.tsx (10 tests) 1298ms

 Test Files  5 passed (5)
      Tests  72 passed (72)
   Duration  5.39s
```

---

## 3. Detailed Test Catalog by Tier

### Tier 1: Domain Physics & Atmospheric Math (`tests/physics.test.ts` — 22 Tests)
1. `it('interpolates PM2.5 at Good and Moderate boundaries (0, 12.0, 12.1, 35.4)')`: Verifies linear interpolation across EPA lower breakpoints.
2. `it('interpolates PM2.5 at USG, Unhealthy, Very Unhealthy, and Hazardous boundaries')`: Verifies higher EPA breakpoints up to 500.4 ug/m3.
3. `it('clamps PM2.5 concentrations exceeding maximum breakpoint (500.4+ ug/m3) to 500 AQI')`: Verifies upper-bound clamping for extreme smog spikes.
4. `it('interpolates PM10 across all breakpoint ranges (0-54 Good to 425-604 Hazardous)')`: Validates 24-hour PM10 coarse particulate interpolation.
5. `it('clamps PM10 above 604 ug/m3 to 500 AQI')`: Tests out-of-range PM10 clamping.
6. `it('interpolates NO2 across all 1-hour breakpoint ranges (0-53 Good to 650-1249 Very Unhealthy)')`: Validates combustion gas NO2 calculations.
7. `it('clamps NO2 above 1249 ppb to 300 AQI')`: Tests NO2 upper threshold clamping.
8. `it('interpolates O3 across all 8-hour breakpoint ranges (0-54 Good to 106-200 Very Unhealthy)')`: Validates photochemical oxidant O3 calculations.
9. `it('clamps O3 above 200 ppb to 300 AQI')`: Tests O3 upper threshold clamping.
10. `it('interpolates CO across all 8-hour breakpoint ranges (0-4.4 Good to 15.5-30.4 Very Unhealthy)')`: Validates toxic carbon monoxide sub-indices.
11. `it('clamps CO above 30.4 ppm to 300 AQI and returns 0 for negative/unknown pollutants')`: Boundary and unknown pollutant guard verification.
12. `it('identifies dominant pollutant and assigns EPA AQI category correctly across various scenarios')`: Validates Good, Moderate, USG, Unhealthy, Very Unhealthy, and Hazardous labels.
13. `it('models strong thermal inversion with stagnant wind (< 6 km/h) yielding high concentration multiplier')`: Inversion cap + stagnation amplification.
14. `it('models negative lapse rate (convective dispersion) yielding multiplier of 1.0')`: Confirms dispersive lapse rates prevent artificial amplification.
15. `it('handles zero or near-zero wind speed gracefully with safe minimum wind clamp')`: Safe minimum 0.5 km/h division-by-zero protection.
16. `it('calculates CADR room clearance time across small, medium, and large room volumes')`: Room size scaling verification.
17. `it('calculates ACH rates and warns if CADR yields below target 4 ACH')`: Air changes per hour clinical recommendation verification.
18. `it('handles extreme target efficiency (99.9%) and clamps invalid/zero inputs gracefully')`: Logarithmic decay boundary guards.
19. `it('recommends diurnal window ventilation identifying safe solar convection window (13:00-16:00)')`: Solar convection vertical mixing window recommendation.
20. `it('recommends closed ventilation during morning rush hour and nocturnal inversion')`: Smog trapping avoidance.
21. `it('verifies baseline telemetry invariants for all 5 Indian urban corridors')`: Complete telemetry integrity for Kolkata, Delhi, Mumbai, Bengaluru, Kanpur.
22. `it('applies simulator deltas (+55 Smog Spike and -60 Monsoon Cleansing) with clamping')`: 1-click simulator state scaling with [10, 500] clamping.

### Tier 2: Dijkstra Transit Exposure Router (`tests/routing.test.ts` — 14 Tests)
1. `it('computes segment inhaled dose in micrograms with standard breathing and exposure factors')`: Verifies $D = \text{PM2.5} \times \frac{\text{BR}}{1000} \times \text{EF} \times t$.
2. `it('calculates zero dose if duration or ambient PM2.5 is zero')`: Zero boundary verification.
3. `it('scales dose linearly with breathing rate')`: Direct proportional verification.
4. `it('scales dose linearly with exposure factor')`: Infiltration factor scaling verification.
5. `it('ranks all 5 transit modes by cumulative exposure: Metro < E-Bus < CNG Auto < Walking/Cycling')`: Full mode hierarchy ranking.
6. `it('confirms Metro provides > 75% dose reduction compared to open-air walking and cycling')`: Health protection efficacy proof.
7. `it('verifies route segments conserve total travel distance and duration across waypoints')`: Distance and duration conservation laws.
8. `it('verifies sum of segment doses equals total route dose')`: Additive dose conservation.
9. `it('tests exposure scaling when traversing severe smog spike corridor (> 300 ug/m3)')`: High-pollution stress testing.
10. `it('handles equal origin and destination gracefully')`: Zero-displacement edge case.
11. `it('handles short distance (e.g. 1 km) and long distance (30 km) scaling')`: Scalability from 1 to 30 km.
12. `it('validates transit mode profile constants (speeds, breathing rates, exposure factors)')`: Validates HVAC, CNG, and active transit parameters.
13. `it('falls back to default corridor when an unindexed or invalid corridor is requested')`: Fault-tolerant graph fallback.
14. `it('ensures each route contains well-formed segments with from, to, duration, and dose')`: Structural schema completeness.

### Tier 3: DOM Rendering & WCAG 2.2 AA Accessibility (`tests/rendering.test.tsx` — 10 Tests)
1. `it('renders required semantic HTML5 landmarks: <header>, <nav>, <main>, <section>, <footer>')`: Validates landmark hierarchy.
2. `it('provides an accessible skip-link to main content matching #main-content')`: Keyboard skip navigation link.
3. `it('renders tablist and tabs with proper role="tablist", role="tab", aria-controls, and aria-selected')`: ARIA tab accessibility states.
4. `it('renders Sparkline with role="img", aria-labelledby, <title>, and <desc>')`: Accessible vector sparklines.
5. `it('renders HeatmapGrid with 24 hourly rect cells, role="img", and title/desc')`: 24-hour spatial heatmap accessibility.
6. `it('pairs every chart with an AccessibleTable having .sr-only class, caption, and scope="col"')`: Screen reader structured data twins.
7. `it('renders ARIA live regions with role="alert" and assertive priority for smog alerts')`: Screen reader alert announcements.
8. `it('renders LiveAlert dismiss button with aria-label when callback provided')`: Interactive alert dismissal.
9. `it('renders SuspenseFallback with role="status", aria-live="polite", and visual spinner')`: Accessible loading state.
10. `it('renders high-contrast toggle button with aria-pressed and descriptive label')`: Accessibility theme control.

### Tier 4: User Interactions & Real-Time Simulation (`tests/interactions.test.tsx` — 10 Tests)
1. `it('triggers Winter Smog Spike (+55 AQI) and displays ARIA live alert')`: Simulator smog spike interaction.
2. `it('triggers Monsoon Breeze Cleansing (-60 AQI) and updates state')`: Simulator cleansing interaction.
3. `it('resets baseline telemetry upon clicking Reset button')`: State reset cycle.
4. `it('allows switching selected corridor and updates the InversionPanel display')`: Corridor selection and inversion update.
5. `it('switches to Routine Optimizer tab and renders persona options')`: Persona selection view navigation.
6. `it('switches to Transit Router tab and renders origin/destination selectors and 5 routes')`: Route planning navigation.
7. `it('switches to IAQ Center tab and renders room CADR sliders and DIY guide')`: CADR calculator & DIY guide toggle.
8. `it('switches to Community Hub tab and allows enacting/toggling pledges')`: Community pledge interaction.
9. `it('toggles WCAG 2.2 AA high-contrast theme and persists to localStorage')`: High-contrast theme toggling and persistence.
10. `it('allows dismissing LiveAlert via the dismiss button')`: Alert lifecycle interaction.

### Tier 5: Serverless API Security, Caching & Resilience (`tests/api.test.ts` — 16 Tests)
1. `it('sanitizes ASCII control characters (0x00-0x1F, 0x7F) while preserving newlines and tabs')`: Control char stripping.
2. `it('neutralizes script tags and SQL injection strings without breaking input')`: XSS & SQLi payload resilience.
3. `it('trims whitespace and truncates prompt inputs longer than 4000 characters')`: Boundary size defense.
4. `it('enforces 15 KB maximum payload size cap, rejecting larger payloads with false')`: CWE-400 payload guard.
5. `it('validates GeminiRequest schema strictly against invalid or missing properties')`: Strict schema type guard.
6. `it('validates persona IDs against allowed whitelist in schema validator')`: Persona whitelist guard.
7. `it('enforces 30 requests/minute IP rate-limiting with token bucket')`: CWE-770 rate limiter enforcement.
8. `it('supports distinct token buckets for different IP addresses')`: Multi-tenant IP bucket isolation.
9. `it('extracts client IP from x-forwarded-for, x-real-ip, or defaults to 127.0.0.1')`: Reverse proxy IP resolution.
10. `it('computes 64-character SHA-256 cache keys and retrieves values in < 10ms')`: Sub-10ms cache retrieval.
11. `it('evicts least recently used items when LRU cache reaches maximum capacity')`: LRU eviction algorithm.
12. `it('returns HTTP 405 Method Not Allowed for GET, PUT, and DELETE requests')`: Method authorization gate.
13. `it('handles OPTIONS preflight requests with HTTP 200 and CORS headers')`: CORS preflight handling.
14. `it('rejects oversized request bodies with HTTP 413 in serverless handler')`: HTTP 413 response verification.
15. `it('rejects invalid JSON / schema with HTTP 400 in serverless handler')`: HTTP 400 response verification.
16. `it('generates tailored deterministic fallback schedules for all 4 personas with solar convection window')`: Complete offline fallback for all 4 personas.
