import React, { useState, useCallback, useRef } from 'react';
import SimulationWrapper from '../../shared/SimulationWrapper';
import { useAnimation } from '../../shared/useAnimation';
import { PRISM_MATERIALS, SPECTRUM_COLORS, computeDispersion } from './optics';
import { COLOR_EXAMPLES } from '../../shared/constants';

// ─── SVG layout ──────────────────────────────────────────────────
const W = 700;
const H = 400;

// Prism geometry (equilateral triangle)
const PRISM_CX = 310;
const PRISM_CY = 200;
const PRISM_SIZE = 110;
const PRISM_APEX = [PRISM_CX, PRISM_CY - PRISM_SIZE * 0.6];
const PRISM_BL   = [PRISM_CX - PRISM_SIZE * 0.6, PRISM_CY + PRISM_SIZE * 0.4];
const PRISM_BR   = [PRISM_CX + PRISM_SIZE * 0.6, PRISM_CY + PRISM_SIZE * 0.4];

// Prism entry point (left face midpoint ish)
const ENTRY_X = (PRISM_APEX[0] + PRISM_BL[0]) / 2 - 4;
const ENTRY_Y = (PRISM_APEX[1] + PRISM_BL[1]) / 2 + 8;

// Prism exit point (right face midpoint ish)
const EXIT_X = (PRISM_APEX[0] + PRISM_BR[0]) / 2 + 4;
const EXIT_Y = (PRISM_APEX[1] + PRISM_BR[1]) / 2 + 8;

// Incoming beam start (left edge)
const BEAM_START_X = 40;
const BEAM_START_Y = ENTRY_Y;

// Fan spread: rays exit toward right side of canvas
const FAN_END_X = W - 30;
const FAN_CENTER_Y = EXIT_Y;
const FAN_SPREAD = 120; // total vertical spread of spectrum fan

function getFanEndY(idx, total) {
  // Violet (last) bends most → higher up; Red bends least → lower
  const t = idx / (total - 1);
  return FAN_CENTER_Y + FAN_SPREAD / 2 - t * FAN_SPREAD;
}

// ─── Main component ──────────────────────────────────────────────
export default function LightPrism() {
  const [materialIdx, setMaterialIdx] = useState(0);
  const [incidenceAngle, setIncidenceAngle] = useState(45);
  const [beamProgress, setBeamProgress] = useState(0);   // 0=hidden, 1=full
  const [rayProgress, setRayProgress] = useState(Array(7).fill(0));
  const [selectedColor, setSelectedColor] = useState(null);
  const [showLabels, setShowLabels] = useState(false);
  const [hasBeenFired, setHasBeenFired] = useState(false);
  const rayProgressRef = useRef(Array(7).fill(0));

  const { start, reset: resetAnim, isPlaying } = useAnimation();
  const material = PRISM_MATERIALS[materialIdx];
  const dispersion = computeDispersion(material.id, incidenceAngle);

  const handleFire = useCallback(() => {
    if (isPlaying) return;
    rayProgressRef.current = Array(7).fill(0);
    setRayProgress(Array(7).fill(0));
    setBeamProgress(0);
    setHasBeenFired(false);

    const phases = [];

    // Phase 1: beam travels from left to prism entry (200ms)
    phases.push({
      duration: 220,
      onTick: (t) => setBeamProgress(t),
    });

    // Phase 2–8: each coloured ray fans out staggered (50ms apart each)
    SPECTRUM_COLORS.forEach((_, i) => {
      phases.push({
        duration: 280,
        onTick: (t) => {
          rayProgressRef.current = rayProgressRef.current.map((v, j) => j === i ? t : v);
          setRayProgress([...rayProgressRef.current]);
        },
        onComplete: () => {
          if (i === SPECTRUM_COLORS.length - 1) setHasBeenFired(true);
        },
      });
    });

    start(phases);
  }, [isPlaying, start]);

  const handleReset = useCallback(() => {
    resetAnim();
    setBeamProgress(0);
    setRayProgress(Array(7).fill(0));
    setSelectedColor(null);
    setHasBeenFired(false);
    rayProgressRef.current = Array(7).fill(0);
  }, [resetAnim]);

  const prismPoints = `${PRISM_APEX[0]},${PRISM_APEX[1]} ${PRISM_BL[0]},${PRISM_BL[1]} ${PRISM_BR[0]},${PRISM_BR[1]}`;

  return (
    <SimulationWrapper
      title="Light & Prism"
      emoji="🌈"
      subject="Physics"
      concept="Refraction & Visible Spectrum"
      conceptText="White light is actually ALL colors travelling together. When it enters glass, each color slows down by a slightly different amount — violet slows the most, red the least. This causes them to bend at different angles and fan out into the rainbow you see!"
      learnMore={[
        "Refraction: light bends when it changes speed moving between materials.",
        "Snell's Law: n₁ sin(θ₁) = n₂ sin(θ₂) — describes exactly how much it bends.",
        "Dispersion: different wavelengths (colors) have slightly different refractive indices.",
        "Violet light (400 nm) bends ~4° more than red light (700 nm) through glass.",
        "Rainbows are nature's version of this — raindrops act as millions of tiny prisms!",
        "Diamond's high n (2.42) causes extreme dispersion — that's why it sparkles so much.",
      ]}
      formula="n₁ sin θ₁ = n₂ sin θ₂   (Snell's Law)"
      onReset={handleReset}
      accentColor="#ec4899"
    >
      {/* ── SVG Scene ──────────────────────────────────────────── */}
      <svg
        viewBox={`0 0 ${W} ${H}`}
        style={{ width: '100%', height: 'auto', borderRadius: 14, display: 'block' }}
        aria-label="Light refraction through a prism simulation"
        role="img"
      >
        <defs>
          <linearGradient id="bgGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f0c29" />
            <stop offset="100%" stopColor="#1a1550" />
          </linearGradient>
          <linearGradient id="beamGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#fffbeb" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#fffbeb" stopOpacity="0.6" />
          </linearGradient>
          <filter id="rayGlow">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
          <filter id="prismGlow">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
          {/* Clip beam to prism entry */}
          <clipPath id="beamClip">
            <rect x={BEAM_START_X} y={0} width={ENTRY_X - BEAM_START_X} height={H} />
          </clipPath>
        </defs>

        {/* Background */}
        <rect width={W} height={H} fill="url(#bgGrad)" />

        {/* Subtle grid */}
        {[...Array(20)].map((_, i) => (
          <line key={`h${i}`} x1={0} y1={i * 22} x2={W} y2={i * 22}
            stroke="rgba(255,255,255,0.02)" strokeWidth={1} />
        ))}

        {/* "Light Speed" flavor text */}
        <text x={W / 2} y={H - 12} textAnchor="middle" fill="#6b7280" fontSize={10}>
          ⚡ Speed of Light: 299,792 km/s
        </text>

        {/* Incoming white beam */}
        {beamProgress > 0 && (
          <g filter="url(#rayGlow)">
            <line
              x1={BEAM_START_X}
              y1={BEAM_START_Y}
              x2={BEAM_START_X + (ENTRY_X - BEAM_START_X) * beamProgress}
              y2={BEAM_START_Y}
              stroke="#fffbeb"
              strokeWidth={6}
              strokeLinecap="round"
              opacity={0.9}
            />
            <line
              x1={BEAM_START_X}
              y1={BEAM_START_Y}
              x2={BEAM_START_X + (ENTRY_X - BEAM_START_X) * beamProgress}
              y2={BEAM_START_Y}
              stroke="white"
              strokeWidth={2}
              opacity={0.7}
            />
          </g>
        )}
        {/* Source arrow */}
        <text x={BEAM_START_X - 6} y={BEAM_START_Y + 4} fill="#9ca3af" fontSize={11} textAnchor="end">
          White
        </text>
        <text x={BEAM_START_X - 6} y={BEAM_START_Y + 16} fill="#9ca3af" fontSize={11} textAnchor="end">
          Light
        </text>

        {/* Inside-prism beam stub */}
        {beamProgress >= 1 && (
          <line
            x1={ENTRY_X} y1={ENTRY_Y}
            x2={EXIT_X} y2={EXIT_Y}
            stroke="rgba(255,255,255,0.35)"
            strokeWidth={4}
            strokeDasharray="5,4"
          />
        )}

        {/* Dispersed rays */}
        {SPECTRUM_COLORS.map((c, i) => {
          const p = rayProgress[i];
          if (p <= 0) return null;
          const endY = getFanEndY(i, SPECTRUM_COLORS.length);
          const endX = EXIT_X + (FAN_END_X - EXIT_X) * p;
          const curEndY = EXIT_Y + (endY - EXIT_Y) * p;

          return (
            <g key={c.name} filter="url(#rayGlow)">
              <line
                x1={EXIT_X} y1={EXIT_Y}
                x2={endX} y2={curEndY}
                stroke={c.hex}
                strokeWidth={p >= 1 ? 3.5 : 2}
                strokeLinecap="round"
                opacity={0.85}
              />
              {/* Glow halo */}
              <line
                x1={EXIT_X} y1={EXIT_Y}
                x2={endX} y2={curEndY}
                stroke={c.hex}
                strokeWidth={8}
                strokeLinecap="round"
                opacity={0.2}
              />
              {/* Wavelength label at ray end */}
              {p >= 1 && showLabels && (
                <text
                  x={endX + 6} y={curEndY + 4}
                  fill={c.hex} fontSize={10}
                  fontFamily="monospace"
                  opacity={0.9}
                >
                  {c.wavelength} nm
                </text>
              )}
            </g>
          );
        })}

        {/* Prism */}
        <polygon
          points={prismPoints}
          fill={`${material.color}18`}
          stroke={material.color}
          strokeWidth={2}
          filter="url(#prismGlow)"
          opacity={0.9}
        />
        {/* Prism face labels */}
        <text x={PRISM_CX} y={PRISM_CY + PRISM_SIZE * 0.55} textAnchor="middle"
          fill={material.color} fontSize={11} opacity={0.7}>
          {material.label}  n = {material.n}
        </text>

        {/* Incidence angle arc hint */}
        <text x={ENTRY_X - 30} y={ENTRY_Y - 20} fill="#fbbf24" fontSize={10} opacity={0.65}>
          θ = {incidenceAngle}°
        </text>

        {/* Selected color info card */}
        {selectedColor && (
          <g>
            <rect x={10} y={H - 80} width={220} height={68} rx={10}
              fill="rgba(15,12,41,0.92)" stroke={selectedColor.hex} strokeWidth={1.5} />
            <text x={22} y={H - 57} fill={selectedColor.hex} fontSize={13} fontWeight="bold">
              {selectedColor.name} — {selectedColor.wavelength} nm
            </text>
            <text x={22} y={H - 40} fill="#d1d5db" fontSize={10}>
              {(COLOR_EXAMPLES[selectedColor.name] || {}).example || ''}
            </text>
            <text x={22} y={H - 23} fill="#9ca3af" fontSize={10}>
              n = {dispersion.find(d => d.name === selectedColor.name)?.n}   |   Click a ray to learn more
            </text>
          </g>
        )}
      </svg>

      {/* ── Controls ──────────────────────────────────────────── */}
      {/* Prism material */}
      <div style={{ marginTop: 16 }}>
        <label style={{ color: '#9ca3af', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Prism Material
        </label>
        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          {PRISM_MATERIALS.map((m, i) => (
            <button key={m.id} onClick={() => { if (!isPlaying) { setMaterialIdx(i); handleReset(); }}}
              style={{
                flex: 1, padding: '9px 8px', borderRadius: 10,
                border: `2px solid ${i === materialIdx ? m.color : 'rgba(255,255,255,0.10)'}`,
                background: i === materialIdx ? `${m.color}22` : 'rgba(255,255,255,0.03)',
                color: i === materialIdx ? '#ffffff' : '#9ca3af',
                fontSize: 13, fontWeight: i === materialIdx ? 600 : 400,
                cursor: isPlaying ? 'not-allowed' : 'pointer',
                transition: 'all 150ms',
              }}>
              {m.label}
              <div style={{ fontSize: 10, marginTop: 2, color: '#9ca3af' }}>n = {m.n}</div>
            </button>
          ))}
        </div>
        <div style={{ marginTop: 6, fontSize: 12, color: '#6b7280' }}>
          {material.description}
        </div>
      </div>

      {/* Angle of incidence */}
      <div style={{ marginTop: 16 }}>
        <label style={{ color: '#9ca3af', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Angle of Incidence: <span style={{ color: '#ffffff', fontSize: 14 }}>{incidenceAngle}°</span>
        </label>
        <input type="range" min={20} max={70} step={1}
          value={incidenceAngle}
          onChange={e => { if (!isPlaying) { setIncidenceAngle(Number(e.target.value)); handleReset(); }}}
          disabled={isPlaying}
          style={{ width: '100%', marginTop: 8, accentColor: '#ec4899' }}
          aria-label="Angle of incidence in degrees"
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#6b7280', marginTop: 2 }}>
          <span>20° (shallow)</span><span>70° (steep)</span>
        </div>
      </div>

      {/* Fire button + label toggle */}
      <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
        <button
          onClick={handleFire}
          disabled={isPlaying}
          style={{
            flex: 1, padding: '13px', borderRadius: 12, border: 'none',
            background: isPlaying
              ? 'rgba(255,255,255,0.05)'
              : 'linear-gradient(135deg, #ec4899, #7c3aed)',
            color: isPlaying ? '#6b7280' : '#ffffff',
            fontSize: 16, fontWeight: 700,
            cursor: isPlaying ? 'not-allowed' : 'pointer',
            boxShadow: isPlaying ? 'none' : '0 4px 20px rgba(236,72,153,0.45)',
            transition: 'all 200ms',
          }}
        >
          {isPlaying ? '🌈 Refracting…' : '🔦 Fire Light Beam!'}
        </button>

        <button
          onClick={() => setShowLabels(l => !l)}
          style={{
            padding: '13px 16px', borderRadius: 12,
            border: `1px solid ${showLabels ? '#ec4899' : 'rgba(255,255,255,0.12)'}`,
            background: showLabels ? 'rgba(236,72,153,0.12)' : 'rgba(255,255,255,0.04)',
            color: showLabels ? '#f9a8d4' : '#9ca3af',
            fontSize: 13, cursor: 'pointer',
          }}
        >
          λ Labels
        </button>
      </div>

      {/* Color info buttons */}
      {hasBeenFired && (
        <div style={{ marginTop: 16 }}>
          <div style={{ fontSize: 12, color: '#9ca3af', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
            What is each color?
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {SPECTRUM_COLORS.map(c => (
              <button
                key={c.name}
                onClick={() => setSelectedColor(selectedColor?.name === c.name ? null : c)}
                style={{
                  padding: '5px 12px', borderRadius: 20,
                  border: `1px solid ${c.hex}55`,
                  background: selectedColor?.name === c.name ? `${c.hex}33` : `${c.hex}18`,
                  color: c.hex,
                  fontSize: 12, cursor: 'pointer', fontWeight: 600,
                  transition: 'background 150ms',
                }}
              >
                {c.name}
              </button>
            ))}
          </div>

          {selectedColor && (
            <div style={{
              marginTop: 10, padding: '12px 14px',
              background: `${selectedColor.hex}12`,
              border: `1px solid ${selectedColor.hex}33`,
              borderRadius: 10, fontSize: 13,
            }}>
              <div style={{ fontWeight: 700, color: selectedColor.hex, marginBottom: 4 }}>
                {selectedColor.name} — {selectedColor.wavelength} nm
              </div>
              <div style={{ color: '#d1d5db' }}>
                Real-world examples: {(COLOR_EXAMPLES[selectedColor.name] || {}).example}
              </div>
              <div style={{ color: '#9ca3af', marginTop: 4, fontSize: 12 }}>
                Range: {(COLOR_EXAMPLES[selectedColor.name] || {}).wavelength}  |
                Refractive index through {material.label}: {dispersion.find(d => d.name === selectedColor.name)?.n}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Dispersion table */}
      {hasBeenFired && (
        <div style={{ marginTop: 16 }}>
          <div style={{ fontSize: 12, color: '#9ca3af', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
            Dispersion Data — {material.label}
          </div>
          <div style={{ borderRadius: 10, border: '1px solid rgba(255,255,255,0.08)', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
              <thead>
                <tr style={{ background: 'rgba(255,255,255,0.04)' }}>
                  <th style={thSt}>Color</th>
                  <th style={thSt}>λ (nm)</th>
                  <th style={thSt}>n</th>
                  <th style={thSt}>Exit angle</th>
                </tr>
              </thead>
              <tbody>
                {dispersion.map(d => (
                  <tr key={d.name}
                    style={{ background: selectedColor?.name === d.name ? `${d.hex}22` : 'transparent' }}
                    onClick={() => setSelectedColor(selectedColor?.name === d.name ? null : d)}
                  >
                    <td style={{ ...tdSt, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <div style={{ width: 10, height: 10, borderRadius: 2, background: d.hex, flexShrink: 0 }} />
                      {d.name}
                    </td>
                    <td style={tdSt}>{d.wavelength}</td>
                    <td style={tdSt}>{d.n}</td>
                    <td style={tdSt}>{d.exitAngle != null ? `${d.exitAngle.toFixed(1)}°` : 'TIR'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </SimulationWrapper>
  );
}

const thSt = {
  padding: '7px 10px', color: '#9ca3af', textAlign: 'left',
  fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em',
  borderBottom: '1px solid rgba(255,255,255,0.08)',
};
const tdSt = {
  padding: '6px 10px', color: '#e5e7eb',
  borderBottom: '1px solid rgba(255,255,255,0.04)', cursor: 'pointer',
};
