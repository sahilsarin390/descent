# DESCENT

Somewhere there is a facility of unknown depth. The surface shows almost
nothing: a freight platform, a headframe, one light, a plate that reads
`FACILITY S-0`. Visitors are not given instructions. Scrolling lowers them
into the shaft, past girders, cables and passing fixture lights, with a
live depth readout for company. Each basement level holds the facility's
records — operator logs, active experiments, instruments in service,
a communications console at maximum depth. What the records describe is
real. The facility is how you are permitted to read them.

## Setup

```sh
npm install
npm run dev      # local dev server
npm run build    # type-check + production build
npm run preview  # serve the production build
```

## Structure

| Folder | Role |
| --- | --- |
| `src/scene/` | Shaft, lighting, camera rig. Knows nothing about content. |
| `src/stations/` | Station configs: depth waypoints, lighting presets. |
| `src/floors/` | DOM components per floor. No Three.js imports. |
| `src/content/` | JSON content files. Editable without touching code. |
| `src/systems/` | Scroll/descent state, performance tiering; later: tide, audio, vault. |
| `src/hud/` | Persistent overlays (depth counter). |

Design source of truth: [docs/specs/2026-06-12-descent-website-design.md](docs/specs/2026-06-12-descent-website-design.md).

Stack: React + Vite + TypeScript, react-three-fiber + drei, Lenis, GSAP
ScrollTrigger. Deploys to Vercel.
