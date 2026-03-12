// ─── Optics calculations for Light & Prism simulation ────────────

/**
 * Snell's Law: n₁ sin(θ₁) = n₂ sin(θ₂)
 * Returns refracted angle in degrees.
 *
 * @param {number} angle1  Angle of incidence (degrees)
 * @param {number} n1      Refractive index of medium 1 (usually air ≈ 1.0)
 * @param {number} n2      Refractive index of medium 2
 * @returns {number|null}  Refracted angle in degrees, or null if total internal reflection
 */
export function snellsLaw(angle1, n1, n2) {
  const sinTheta2 = (n1 / n2) * Math.sin((angle1 * Math.PI) / 180);
  if (Math.abs(sinTheta2) > 1) return null; // total internal reflection
  return (Math.asin(sinTheta2) * 180) / Math.PI;
}

// ─── Cauchy dispersion model ──────────────────────────────────────
// Approximate refractive index variation with wavelength (nm)
// n(λ) ≈ A + B/λ²   (simplified Cauchy equation)
// Coefficients chosen to give physically realistic dispersion

const CAUCHY = {
  glass:   { A: 1.458, B: 3540 },  // borosilicate glass
  water:   { A: 1.320, B: 3110 },  // water at 20°C
  diamond: { A: 2.380, B: 17000 }, // diamond
};

/**
 * Get refractive index for a given material at a given wavelength.
 * @param {string} material 'glass' | 'water' | 'diamond'
 * @param {number} wavelength nm
 */
export function refractiveIndex(material, wavelength) {
  const c = CAUCHY[material] || CAUCHY.glass;
  return c.A + c.B / (wavelength * wavelength);
}

// ─── Prism materials ──────────────────────────────────────────────
export const PRISM_MATERIALS = [
  { id: 'glass',   label: 'Glass',   n: 1.50, color: '#a5f3fc', description: 'Common window or lens glass' },
  { id: 'water',   label: 'Water',   n: 1.33, color: '#7dd3fc', description: 'Raindrops act as tiny water prisms!' },
  { id: 'diamond', label: 'Diamond', n: 2.42, color: '#e0e7ff', description: 'The sparkle of diamonds is pure dispersion' },
];

// ─── Visible spectrum colours ─────────────────────────────────────
export const SPECTRUM_COLORS = [
  { name: 'Red',    wavelength: 700, hex: '#ff2200', example: 'Stop signs, tomatoes, fire trucks' },
  { name: 'Orange', wavelength: 620, hex: '#ff8800', example: 'Oranges, sunsets, autumn leaves' },
  { name: 'Yellow', wavelength: 580, hex: '#ffee00', example: 'Bananas, sunflowers, school buses' },
  { name: 'Green',  wavelength: 530, hex: '#00cc44', example: 'Grass, leaves, traffic lights' },
  { name: 'Blue',   wavelength: 470, hex: '#0088ff', example: 'Clear sky, ocean, blueberries' },
  { name: 'Indigo', wavelength: 430, hex: '#4400cc', example: 'Deep ocean at dusk, some butterfly wings' },
  { name: 'Violet', wavelength: 400, hex: '#9900ff', example: 'Lavender, amethysts, some pansies' },
];

/**
 * Compute exit angle for each spectrum colour through a prism.
 *
 * Model: light enters one face at `incidenceAngle`, refracts inside,
 * then hits second face and refracts out. We use a simplified
 * symmetric prism model with apex angle 60°.
 *
 * @param {string} material  Prism material id
 * @param {number} incidenceAngle  Angle of incidence at first face (degrees)
 * @returns {Array<{name, hex, wavelength, n, exitAngle}>}
 */
export function computeDispersion(material, incidenceAngle) {
  const apexAngle = 60; // degrees, equilateral prism

  return SPECTRUM_COLORS.map(c => {
    const n = refractiveIndex(material, c.wavelength);

    // Refraction at first face (air → glass)
    const r1 = snellsLaw(incidenceAngle, 1.0, n);
    if (r1 === null) return { ...c, n, exitAngle: null };

    // Angle of incidence on second face (geometry of equilateral prism)
    const r2_in = apexAngle - r1;

    // Refraction at second face (glass → air)
    const exitAngle = snellsLaw(r2_in, n, 1.0);
    return { ...c, n: Number(n.toFixed(4)), exitAngle };
  });
}
