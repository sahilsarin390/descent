# DESCENT — Visual Direction: Neon Underworks
**Date:** 2026-06-12
**Status:** Approved design, amends the main spec
**Owner:** Sahil
**Amends:** [2026-06-12-descent-website-design.md](2026-06-12-descent-website-design.md)

---

## 1. Summary

The Phase 1 slice read as dull, near-monochrome, and unintentionally horror-adjacent: a near-black palette, desaturated grey steel, pale white lights, and white dust. This document redirects the visual identity to **lived-in cyberpunk** — "neon underworks" — while keeping the fiction, the descent interaction, the module boundaries, and the dry classified tone of all copy exactly as specified in the main spec.

**Supersedes:** main spec §2 "elegant rather than flashy" becomes
**"neon-industrial, lived-in cyberpunk; premium rather than noisy."**

Decisions locked with the owner:

| Decision | Choice |
|---|---|
| Direction | Neon underworks: cyan + magenta strip lights, amber hazard accents, glowing cyan HUD |
| Density | Lived-in: strips plus signage, hazard marks, LED cable runners — not Tron-minimal, not Night City maximal |
| Arc | Neon grows with depth. Surface stays desolate; cyan light leaks from the shaft mouth as the tease |
| Build approach | Relight and re-skin existing geometry; no geometry rebuild, no über-shader |

## 2. Palette and color roles

- Base void: deep blue-violet **#0A0E1A** (was #04060a). Fog tinted to match — distance reads as colored haze, never grave-darkness.
- Color roles are semantic and consistent:
  - **Cyan #36E6F0 — structure.** Strip lights, guide lines, mouth leak, HUD.
  - **Magenta #F049C8 — information.** Signage, level markers, accents.
  - **Amber #E8A33D — hazard only.** Stripes and warning marks. Never decorative.
- Steel: darker, higher metalness; it exists to catch and return colored light.

## 3. Light system

- Pale fixtures are replaced by **emissive strip lights** instanced along girder edges (cyan, magenta accents) plus LED runner dashes along cables.
- Strip density ramps with depth: sparse/broken near the top, every bay lit by −40m. The ramp is data, not scene code: driven by depth and station palette config.
- The two recycled PointLights remain (constant-cost sweep), now colored, alternating cyan/magenta.

## 4. Surface (Level 0)

- Stays a desolate night exterior. Horizon stays dark.
- One addition: **cold cyan light leaking up out of the shaft mouth** (faked: additive billboard/cone geometry plus an uplight — no volumetric rendering), and a thin cyan edge-glow on the designation plate.
- The dead surface against the glow below is the hook of the reveal arc.

## 5. Signage and hazard marks

- Per-bay emissive signage planes, text generated from `stations/` config. Dry, classified register: `SECTION 04`, `B1 ▸ RECORD`, `KEEP CLEAR OF GUIDE RAILS`.
- Amber hazard striping on ring beams and the platform rim.
- Boundary rule: signage strings are set dressing and live in `stations/` config. `content/` remains visitor-facing floor content only.

## 6. Particles

- Dust motes tint toward the dominant light color of their depth band (cyan upper shaft, mixing toward magenta deeper). No more pure white — particles become part of the lighting, not snow.

## 7. Post-processing and performance

- **Bloom** via `@react-three/postprocessing`, luminance-thresholded so only emissive strips/signage bloom.
- Added only after a profiling pass at 1440p. Gated by the existing quality-tier store (`systems/performance.ts`): high = on, medium = reduced, low = off.
- The 60fps budget on a mid-range desktop GPU at 1440p stands.

## 8. HUD and DOM

- Depth counter and designation plate adopt the glowing-cyan terminal look: subtle glow, thin rules. Premium, not Vegas.
- Copy, tone, and content rules unchanged (dry, factual, no exclamation marks, the forbidden word stays forbidden).

## 9. Compatibility

- **Tide layer (main spec §6):** unaffected structurally. Time-of-day later modulates these same palette uniforms (e.g. late night = fewer strips lit, emergency amber cast).
- **Module boundaries (main spec §9):** unchanged. All visual changes live in `scene/` + `stations/` config; `floors/` and `content/` untouched except CSS re-skin.
- **Fallback renderer (main spec §7):** the CSS/DOM fallback adopts the same palette when built.

## 10. Implementation staging (small commits, one concern each)

1. Re-grade: background, fog, steel materials, light colors.
2. Emissive strip lights + LED cable runners, depth-ramped.
3. Amber hazard striping (ring beams, platform rim).
4. Signage planes from station config.
5. Surface mouth leak + plate edge-glow.
6. Particle tinting by depth band.
7. Profile at 1440p; add tier-gated bloom if budget holds.
8. HUD/plate CSS re-skin.
9. Tuning rounds with the owner.

## 11. Out of scope

- Geometry detail rebuild (conduits, junction boxes, vents) — later round if the shaft still feels too clean.
- Flicker/animation systems beyond subtle strip variance.
- Any change to floors, docking, audio, Tide, mobile, fallback, or the Vault.
