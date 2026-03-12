import { lazy } from 'react';

/**
 * Central simulation registry.
 *
 * To add a new simulation:
 *   1. Create  src/simulations/MyNewSim/index.jsx
 *   2. Add one entry to this array below.
 *   Zero changes needed anywhere else in the app.
 */
export const simulations = [
  {
    id: 'ball-bounce',
    title: 'Bouncing Ball',
    emoji: '🏀',
    subject: 'Physics',
    ageRange: '5–10',
    concept: 'Potential & Kinetic Energy',
    description: "When you lift a ball, you give it stored energy. Drop it and watch that energy transform into motion — bouncing lower each time as energy escapes as heat and sound!",
    component: lazy(() => import('./BallBounce')),
    color: '#7c3aed',
  },
  {
    id: 'water-cycle',
    title: 'Water Cycle',
    emoji: '🌊',
    subject: 'Earth Science',
    ageRange: '6–11',
    concept: 'States of Matter & Evaporation',
    description: "Water travels from oceans to clouds and back again in a never-ending journey powered by the sun. Heat the sun, form clouds, and make it rain!",
    component: lazy(() => import('./WaterCycle')),
    color: '#0ea5e9',
  },
  {
    id: 'light-prism',
    title: 'Light & Prism',
    emoji: '🌈',
    subject: 'Physics',
    ageRange: '6–12',
    concept: 'Refraction & Visible Spectrum',
    description: "White light is actually all rainbow colors hiding together. A glass prism bends each color by a different amount, fanning them into a spectrum — just like in a real rainbow!",
    component: lazy(() => import('./LightPrism')),
    color: '#ec4899',
  },
];

/** Unique subjects list (derived from registry) */
export const subjects = ['All', ...new Set(simulations.map(s => s.subject))];
