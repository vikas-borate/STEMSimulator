// ─── Water Cycle State Machine ───────────────────────────────────

export const STATES = {
  IDLE:           'IDLE',
  EVAPORATING:    'EVAPORATING',
  CLOUD_FORMING:  'CLOUD_FORMING',
  RAINING:        'RAINING',
  RUNOFF:         'RUNOFF',
};

export const STATE_INFO = {
  [STATES.IDLE]: {
    label: 'Waiting…',
    icon: '☀️',
    description: 'The sun warms the ocean surface. Press "Heat the Sun" to start evaporation!',
    color: '#fbbf24',
  },
  [STATES.EVAPORATING]: {
    label: 'Evaporating',
    icon: '💨',
    description: 'The sun\'s heat turns liquid water into invisible water vapor that floats up into the sky.',
    color: '#38bdf8',
  },
  [STATES.CLOUD_FORMING]: {
    label: 'Cloud Forming',
    icon: '⛅',
    description: 'High up in the cold sky, water vapor cools and condenses into tiny droplets — making clouds!',
    color: '#94a3b8',
  },
  [STATES.RAINING]: {
    label: 'Raining',
    icon: '🌧️',
    description: 'When clouds get heavy enough with water droplets, gravity pulls them down as rain.',
    color: '#60a5fa',
  },
  [STATES.RUNOFF]: {
    label: 'Runoff',
    icon: '🏔️',
    description: 'Rainwater flows down mountains and rivers, back to the ocean — completing the cycle!',
    color: '#34d399',
  },
};

// Valid state transitions (which state can follow which)
export const TRANSITIONS = {
  [STATES.IDLE]:          [STATES.EVAPORATING],
  [STATES.EVAPORATING]:   [STATES.CLOUD_FORMING],
  [STATES.CLOUD_FORMING]: [STATES.RAINING],
  [STATES.RAINING]:       [STATES.RUNOFF],
  [STATES.RUNOFF]:        [STATES.IDLE],
};

export function nextState(current) {
  const options = TRANSITIONS[current] || [];
  return options[0] || STATES.IDLE;
}

// Kid-friendly narration cycling per state
export const NARRATION = {
  [STATES.EVAPORATING]: [
    'Water gets warm and rises up as invisible steam!',
    'The sun is a giant heater for our oceans!',
    'Tiny water molecules are flying up into the sky!',
  ],
  [STATES.CLOUD_FORMING]: [
    'Steam cools down way up high and makes tiny droplets!',
    'Droplets are clumping together to make clouds!',
    'Millions of tiny droplets make one fluffy cloud!',
  ],
  [STATES.RAINING]: [
    'Heavy clouds release their water as rain!',
    'Raindrops fall at about 9 metres per second!',
    'Each raindrop started as an ocean water molecule!',
  ],
  [STATES.RUNOFF]: [
    'Rain flows down mountains back to the ocean!',
    'Rivers carry water on the last leg of the journey!',
    "The cycle is complete — it'll start all over again!",
  ],
};
