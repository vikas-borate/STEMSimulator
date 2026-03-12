# 🔬 STEM Kids Simulator

An interactive React web app where children (ages 5–12) explore science concepts through animated simulations. Each simulation teaches one concept with visual animation, simple controls, and plain-English explanations.

---

## Getting Started

```bash
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000) — uses HashRouter so no server config is needed.

---

## Simulations

| # | Title           | Subject      | Ages  | Core Concept                     |
|---|-----------------|--------------|-------|----------------------------------|
| 1 | 🏀 Bouncing Ball | Physics      | 5–10  | Potential & Kinetic Energy       |
| 2 | 🌊 Water Cycle   | Earth Science| 6–11  | States of Matter & Evaporation   |
| 3 | 🌈 Light & Prism | Physics      | 6–12  | Refraction & Visible Spectrum    |

---

## How to Add a New Simulation

Adding simulation #4 (or beyond) requires **exactly two steps**:

### Step 1 — Create the simulation folder

```
src/simulations/MyNewSim/
  index.jsx       ← React component (default export)
  logic.js        ← Pure science functions (optional but recommended)
```

Your `index.jsx` should render inside `SimulationWrapper`:

```jsx
import React from 'react';
import SimulationWrapper from '../../shared/SimulationWrapper';

export default function MyNewSim() {
  return (
    <SimulationWrapper
      title="My New Sim"
      emoji="⚗️"
      subject="Chemistry"
      concept="Concept Name"
      conceptText="Plain English explanation for kids, 2–3 sentences."
      learnMore={['Fact one', 'Fact two', 'Fact three']}
      formula="E = mc²"
      onReset={() => {/* reset state here */}}
      accentColor="#ea580c"
    >
      {/* Your SVG canvas + controls go here */}
    </SimulationWrapper>
  );
}
```

### Step 2 — Register in the central registry

Add one entry to `src/simulations/index.js`:

```js
{
  id: 'my-new-sim',          // URL slug → /#/my-new-sim
  title: 'My New Sim',
  emoji: '⚗️',
  subject: 'Chemistry',
  ageRange: '8–14',
  concept: 'Concept Name',
  description: 'One-sentence description shown in sidebar.',
  component: lazy(() => import('./MyNewSim')),
  color: '#ea580c',           // accent color for card + header
},
```

**That's it.** The simulation will automatically appear in:
- Sidebar navigation with subject badge and age pill
- URL routing at `/#/my-new-sim`
- Subject filter dropdown
- Welcome screen quick-pick grid

Zero changes needed to routing, shell, nav, or any shared component.

---

## Architecture

```
src/
  App.jsx                    ← Root: wraps HashRouter → SimulatorShell
  SimulatorShell.jsx         ← Sidebar nav + Suspense routing
  simulations/
    index.js                 ← Central registry (ONLY file to edit for new sims)
    BallBounce/
      index.jsx              ← Simulation component
      physics.js             ← predictBounces(), buildBouncePhases(), etc.
    WaterCycle/
      index.jsx
      states.js              ← State machine: IDLE→EVAPORATING→CLOUD_FORMING→RAINING→RUNOFF
    LightPrism/
      index.jsx
      optics.js              ← snellsLaw(), refractiveIndex(), computeDispersion()
  shared/
    SimulationWrapper.jsx    ← Common chrome: header, concept card, reset button
    useAnimation.js          ← requestAnimationFrame hook + useSimulationState
    constants.js             ← GRAVITY, SPEED_OF_LIGHT, SPECTRUM, etc.
  styles/
    theme.css                ← CSS custom properties / design tokens
```

---

## Physics Formulas Reference

### Bouncing Ball
| Symbol | Meaning |
|--------|---------|
| `h₀`  | Initial drop height (m) |
| `e`    | Coefficient of restitution (0–1) |
| `hₙ`  | Height after n-th bounce |
| `g`    | Gravity = 9.8 m/s² |

```
hₙ = h₀ × e^(2n)
N  = floor( log(h_min / h₀) / log(e²) )   [number of bounces until h < 0.01 m]
t  = sqrt(2h / g)                           [time to fall height h]
PE = m × g × h                             [potential energy]
KE = ½ × m × v²                           [kinetic energy]
```

### Light & Prism (Snell's Law + Cauchy Dispersion)
```
n₁ sin(θ₁) = n₂ sin(θ₂)          [Snell's Law]
n(λ) ≈ A + B/λ²                   [Cauchy equation — dispersion model]

Material defaults:
  Glass:   n ≈ 1.50 (A=1.458, B=3540)
  Water:   n ≈ 1.33 (A=1.320, B=3110)
  Diamond: n ≈ 2.42 (A=2.380, B=17000)
```

### Water Cycle
Conceptual state machine — no closed-form equations; driven by particle simulation:
- Evaporation rate scales with sun temperature toggle
- Cloud fill is a 0–1 counter; precipitation triggers at fill = 1
- River flow decays exponentially back to 0 (runoff complete)

---

## Tech Stack

| Concern | Choice |
|---------|--------|
| Framework | React 18 (hooks, lazy, Suspense) |
| Routing | React Router v6 HashRouter |
| Styling | Pure CSS with custom properties |
| Animation | `requestAnimationFrame` only |
| State | Local `useState` + custom hooks |
| Build | Create React App |
| TypeScript | No (intentional — keep it approachable) |
| External libs | `react-router-dom` only |

---

## Responsive Design

- **Desktop (≥769px):** fixed 260px sidebar + flex main area
- **Mobile (<768px):** hamburger drawer sidebar, full-width main, bottom tap-friendly controls
- All SVGs use `viewBox` with `width: 100%` — fully fluid

---

## Accessibility

- SVG `aria-label` and `role="img"` on all simulation canvases
- All buttons have accessible labels
- `prefers-reduced-motion` CSS media query disables animations
- Color contrasts meet WCAG AA minimums

---

## Screenshots

> _Add screenshots here after first run_

| Welcome | Ball Bounce | Water Cycle | Light Prism |
|---------|-------------|-------------|-------------|
| ![welcome](docs/welcome.png) | ![ball](docs/ball-bounce.png) | ![water](docs/water-cycle.png) | ![prism](docs/light-prism.png) |
