// Physics constants
export const GRAVITY = 9.8;           // m/s²
export const SPEED_OF_LIGHT = 299792; // km/s

// Optical constants
export const N_AIR = 1.0003;          // Refractive index of air
export const N_GLASS = 1.5;           // Borosilicate glass
export const N_WATER = 1.333;         // Water
export const N_DIAMOND = 2.417;       // Diamond

// Visible spectrum wavelengths (nm)
export const SPECTRUM = [
  { name: 'Red',    wavelength: 700, color: '#ff2200', hex: '#ff2200' },
  { name: 'Orange', wavelength: 620, color: '#ff8800', hex: '#ff8800' },
  { name: 'Yellow', wavelength: 580, color: '#ffee00', hex: '#ffee00' },
  { name: 'Green',  wavelength: 530, color: '#00dd44', hex: '#00dd44' },
  { name: 'Blue',   wavelength: 470, color: '#0088ff', hex: '#0088ff' },
  { name: 'Indigo', wavelength: 430, color: '#4400cc', hex: '#4400cc' },
  { name: 'Violet', wavelength: 400, color: '#9900ff', hex: '#9900ff' },
];

// Real-world examples for each color
export const COLOR_EXAMPLES = {
  Red:    { example: 'Stop signs, ripe tomatoes, fire trucks', wavelength: '620–750 nm' },
  Orange: { example: 'Oranges, autumn leaves, sunsets', wavelength: '590–620 nm' },
  Yellow: { example: 'Bananas, sunflowers, school buses', wavelength: '570–590 nm' },
  Green:  { example: 'Grass, leaves, emeralds', wavelength: '495–570 nm' },
  Blue:   { example: 'Clear sky, ocean water, blueberries', wavelength: '450–495 nm' },
  Indigo: { example: 'Deep ocean, twilight sky, ink', wavelength: '425–450 nm' },
  Violet: { example: 'Lavender, some butterfly wings, amethysts', wavelength: '380–425 nm' },
};

// Animation timing
export const BOUNCE_SPEED_FACTOR = 0.6; // multiplier for animation duration
export const MAX_BOUNCES = 50;
