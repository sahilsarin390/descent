# DESCENT — Design Spec
**Date:** 2026-06-12
**Status:** Approved concept design, pre-implementation
**Owner:** Sahil

---

## 1. Summary

A personal website disguised as an immersive experience: a **facility of unknown depth** that the visitor descends through by scrolling. The word "portfolio" never appears. Each basement floor secretly carries real content about Sahil (story, projects, skills, contact), presented as facility records, experiments, and instruments. Working title: **DESCENT** (rename allowed at any time without affecting design).

**Primary audience:** Sahil himself / for fun. No recruiter fast-path is required.
**Platform priority:** Desktop is the flagship experience. Mobile receives a graceful, lighter cut of the same descent. A non-WebGL fallback exists for weak devices.

## 2. Design goals

- Futuristic, premium, minimal, slightly mysterious; elegant rather than flashy.
- Memorable structure: visitors recall *floors* and *depth*, not pages.
- Real, readable, selectable content (DOM), wrapped in a continuous WebGL scene.
- Incremental: shippable with Surface + B1; every additional floor is additive.

## 3. The fiction

- The site is a facility. The visitor is an unexplained guest.
- Surface plate reads a designation, e.g. `FACILITY S-0 / OPERATOR: S. <NAME> / EST. 2023`.
- Floors are basement levels (B1, B2, …) with a live depth counter during descent (`DEPTH −42m`).
- Tone of all copy: dry, factual, lightly classified. No marketing language anywhere.
- The only implied instruction: scroll to descend. No nav bar, no header, no buttons on arrival.

## 4. Floor map

| Floor | Fiction | Real content |
|---|---|---|
| Level 0 — Surface | Night exterior, freight elevator platform, one light, designation plate | Arrival / atmosphere only |
| B1 — The Record | Dossier room: operator logs, deployment records, stamped dates, tap-to-un-redact bars | Sahil's story & history (Delhi/NCR coordinates, career timeline) |
| B2 — The Laboratory | Active experiments in glass enclosures; case files with status badges (`ACTIVE`, `PAPER-TRADING`), schematics, abstracts | Projects: PolicyPrism, trading research system, future builds. Links to repos/demos. Floor grows indefinitely |
| B3 — The Toolroom | Instruments on racks with **hours-in-service gauges** (never skill bars) | Skills & stack: Snowflake, Python, SQL, Tableau, Power BI, Dataiku, etc. |
| B4 — Communications | Console room at maximum depth: `OPEN CHANNEL` (email), transmit links, resume dispensed as a declassified document from a slot | Contact, LinkedIn/GitHub, resume download |
| B?? — The Vault (hidden) | Elevator stalls between B2 and B3 when triggered: long-press during descent, or a 4-digit code with digits scattered across floors | Personal: favorite films, market obsessions, an unreleased experiment. Ships after v1 |

## 5. The descent (core interaction)

- Scroll drives a single unbroken camera move down the shaft (camera on a spline of "stations").
- Shaft ambience between floors: passing girders, cables, sweeping flare lights, running depth counter.
- Docking: deceleration with weighty easing → muted chime → two door panels wipe open → DOM floor content takes focus (selectable text, real links).
- Departing: doors close, descent resumes.
- Audio: low hum, cable creak, dock chime. **Off by default**, elegant mute/unmute toggle.

## 6. The living layer (Tide)

Visitor's local clock drives shaft lighting and ambience via shader uniforms + palette map:

- Dawn: pale light bleeding from the surface.
- Day/dusk: corresponding palettes.
- Late night: emergency lighting, quieter hum, one acknowledging copy line (e.g. *"02:14. The facility is quieter now."*).

## 7. Desktop vs mobile

**Desktop (flagship):** bloom, volumetric light shafts, depth of field, film grain, mouse parallax, dense particles; cursor becomes a faint flashlight in the darkest stretches.

**Mobile (graceful cut):** identical structure and content; reduced post-processing and particle counts; gyroscope sway replaces mouse parallax; long-press replaces hover.

**Fallback (weak GPUs / WebGL unavailable):** automatic switch to a layered-parallax CSS/DOM descent. Same fiction, same content, lighter machinery. Detection via a performance monitor, not user agent guessing.

## 8. Technical architecture

- **Stack:** React + Vite, react-three-fiber + drei (single Three.js scene), Lenis smooth scroll, GSAP ScrollTrigger driving the camera spline.
- **Structure:** one scene; floors are "stations" where DOM sections dock. Scroll-snap zones around docking points.
- **Content model:** each floor = one JSON/MDX content file + one station config (depth, lighting preset, door timing). Adding a floor never touches scene code.
- **Performance:** instanced shaft geometry, adaptive device pixel ratio, drei `PerformanceMonitor` auto-degrade to the fallback renderer.
- **Audio:** Web Audio (or Howler), lazy-loaded, opt-in.
- **Deploy:** Vercel.

## 9. Module boundaries

- `scene/` — shaft, lighting, camera rig. Knows nothing about content.
- `stations/` — station configs (depth, palette, door choreography).
- `floors/` — DOM components per floor, fed by content files. Know nothing about Three.js.
- `content/` — JSON/MDX. Editable without touching code.
- `systems/` — tide (time-of-day), audio, performance/fallback, vault trigger.

Test of boundaries: a new floor requires only a `content/` file + a `stations/` entry. The fallback renderer consumes the same `floors/` components.

## 10. Out of scope for v1 (deliberate cuts)

- No 3D elevator cab model (the cab is implied by camera framing).
- No voiceover/narration, no CMS, no persistence/accounts, no multiplayer.
- The Vault ships after the five core floors.

## 11. Build order

1. Shaft scene + scroll camera + Surface (Level 0) — the vertical slice that proves the feel.
2. Docking system + B1 (The Record).
3. B2 Laboratory, B3 Toolroom, B4 Communications.
4. Tide layer + audio.
5. Mobile tuning + fallback renderer.
6. The Vault.

## 12. Success criteria

- A first-time desktop visitor scrolls the full descent without instructions.
- All real content (story, projects, skills, contact, resume) is reachable and readable as DOM.
- Mobile delivers the same structure at a steady frame rate; weak devices land in the fallback without errors.
- At least one detail (depth counter, Tide, the Vault) that visitors mention unprompted.
