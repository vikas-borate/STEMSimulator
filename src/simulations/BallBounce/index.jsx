import React, { useState, useCallback, useEffect, useRef } from 'react';
import SimulationWrapper from '../../shared/SimulationWrapper';
import { useAnimation } from '../../shared/useAnimation';
import { BALL_TYPES, predictBounces, buildBouncePhases, specificPE } from './physics';

// ─── SVG layout constants ────────────────────────────────────────
const W = 300;
const H = 240;
const GROUND_Y = 218;
const BALL_R = 13;
const MAX_HEIGHT_M = 10;          // slider max → maps to canvas top
const PX_PER_METER = (GROUND_Y - 30) / MAX_HEIGHT_M;  // ~18.8 px/m

function mToY(meters) {
  return GROUND_Y - meters * PX_PER_METER;
}

// ─── Sub-components ──────────────────────────────────────────────
function StatCard({ label, value, color }) {
  return (
    <div style={{
      background: 'rgba(255,255,255,0.05)',
      border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: 10,
      padding: '10px 12px',
      textAlign: 'center',
      flex: 1,
    }}>
      <div style={{ color: '#9ca3af', fontSize: 11, marginBottom: 4 }}>{label}</div>
      <div style={{ color: color || '#ffffff', fontSize: 15, fontWeight: 700 }}>{value}</div>
    </div>
  );
}

// ─── Main component ──────────────────────────────────────────────
export default function BallBounce() {
  const [ballTypeIdx, setBallTypeIdx] = useState(0);
  const [dropHeight, setDropHeight] = useState(5);
  const [ballY, setBallY] = useState(mToY(5));
  const [squash, setSquash] = useState({ scaleX: 1, scaleY: 1 });
  const [currentBounce, setCurrentBounce] = useState(-1);
  const [bounceRows, setBounceRows] = useState([]);
  const [showFormula, setShowFormula] = useState(false);
  const tableRef = useRef(null);

  const { start, reset: resetAnim, isPlaying } = useAnimation();
  const ballType = BALL_TYPES[ballTypeIdx];

  // Keep ball at top of drop when idle
  useEffect(() => {
    if (!isPlaying) setBallY(mToY(dropHeight));
  }, [dropHeight, isPlaying]);

  // Scroll active bounce row into view
  useEffect(() => {
    if (tableRef.current && currentBounce >= 0) {
      const row = tableRef.current.querySelector(`[data-row="${currentBounce}"]`);
      if (row) row.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [currentBounce]);

  const handleDrop = useCallback(() => {
    if (isPlaying) return;
    const { phases, bounces } = buildBouncePhases(dropHeight, ballType.e);
    setBounceRows(bounces);
    setCurrentBounce(-1);

    const animPhases = [];

    // Drop
    animPhases.push({
      duration: phases[0].duration * 0.65,
      onTick: (t) => {
        const ease = t * t;                          // ease-in (accelerate)
        setBallY(mToY(dropHeight * (1 - ease)));
        setSquash({ scaleX: 1 + ease * 0.1, scaleY: 1 - ease * 0.1 });
      },
      onComplete: () => {
        setSquash({ scaleX: 1.35, scaleY: 0.65 });  // squash on impact
        setBallY(GROUND_Y - BALL_R * 0.7);
      },
    });

    bounces.forEach((b, i) => {
      const dur = phases[i * 2 + 1].duration * 0.65;

      // Rise
      animPhases.push({
        duration: dur,
        onTick: (t) => {
          const ease = 1 - (1 - t) * (1 - t);      // ease-out (decelerate)
          setBallY(mToY(b.height * ease));
          const stretchY = 1 + (1 - t) * 0.2;
          setSquash({ scaleX: 1 / stretchY, scaleY: stretchY });
        },
        onComplete: () => setCurrentBounce(i),
      });

      // Fall
      animPhases.push({
        duration: dur,
        onTick: (t) => {
          const ease = t * t;
          setBallY(mToY(b.height * (1 - ease)));
          const stretchY = 1 + ease * 0.15;
          setSquash({ scaleX: 1 / stretchY, scaleY: stretchY });
        },
        onComplete: () => {
          setSquash({ scaleX: 1.3, scaleY: 0.7 });
          setBallY(GROUND_Y - BALL_R * 0.7);
        },
      });
    });

    // Rest
    animPhases.push({
      duration: 500,
      onTick: (t) => {
        const ease = 1 - (1 - t) * (1 - t);
        const sx = 1.3 - ease * 0.3;
        const sy = 0.7 + ease * 0.3;
        setSquash({ scaleX: sx, scaleY: sy });
        setBallY(GROUND_Y - BALL_R);
      },
      onComplete: () => setSquash({ scaleX: 1, scaleY: 1 }),
    });

    start(animPhases);
  }, [isPlaying, dropHeight, ballType, start]);

  const handleReset = useCallback(() => {
    resetAnim();
    setBallY(mToY(dropHeight));
    setSquash({ scaleX: 1, scaleY: 1 });
    setCurrentBounce(-1);
    setBounceRows([]);
  }, [resetAnim, dropHeight]);

  const previewBounces = isPlaying ? bounceRows : predictBounces(dropHeight, ballType.e);
  const energy = specificPE(dropHeight).toFixed(2);

  return (
    <SimulationWrapper
      title="Bouncing Ball"
      emoji="🏀"
      subject="Physics"
      concept="Potential & Kinetic Energy"
      conceptText="When you lift a ball, you give it stored (potential) energy. When it falls, that energy becomes movement (kinetic) energy. Each bounce loses a little energy as heat and sound — that's why it bounces lower every time!"
      learnMore={[
        'Potential Energy (PE) = mass × gravity × height',
        'Kinetic Energy (KE) = ½ × mass × velocity²',
        'At the top: all energy is potential. At the bottom: all is kinetic.',
        "The coefficient of restitution (e) measures a ball's bounciness (0 = no bounce, 1 = perfect).",
        'A rubber ball (e = 0.85) is bouncier than a cricket ball (e = 0.45).',
        'Energy lost per bounce = (1 − e²) × 100%',
      ]}
      formula={`hₙ = h₀ × e^(2n)    |    N = log(0.01/h₀) / log(e²)`}
      onReset={handleReset}
      accentColor={ballType.color}
    >
      {/* ── SVG Canvas ─────────────────────────────────────────── */}
      <svg
        viewBox={`0 0 ${W} ${H}`}
        style={{ width: '100%', height: 'auto', borderRadius: 14, display: 'block' }}
        aria-label="Bouncing ball physics simulation"
        role="img"
      >
        {/* Sky gradient */}
        <defs>
          <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f0c29" />
            <stop offset="100%" stopColor="#1a1550" />
          </linearGradient>
          <radialGradient id={`ballGrad-${ballTypeIdx}`} cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor={ballType.gloss} stopOpacity="0.7" />
            <stop offset="100%" stopColor={ballType.color} />
          </radialGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        <rect width={W} height={H} fill="url(#skyGrad)" />

        {/* Height guide markers (left edge) */}
        {[25, 50, 75, 100].map(pct => {
          const h = dropHeight * pct / 100;
          const y = mToY(h);
          return (
            <g key={pct} opacity={0.45}>
              <line x1={22} y1={y} x2={34} y2={y} stroke="#a78bfa" strokeWidth={1} strokeDasharray="3,2" />
              <text x={19} y={y + 4} fill="#a78bfa" fontSize={7} textAnchor="end">{pct}%</text>
            </g>
          );
        })}

        {/* Start height marker */}
        <line
          x1={W - 10} y1={mToY(dropHeight)}
          x2={W - 30} y2={mToY(dropHeight)}
          stroke="#fbbf24" strokeWidth={1} strokeDasharray="4,3" opacity={0.6}
        />
        <text x={W - 8} y={mToY(dropHeight) + 4} fill="#fbbf24" fontSize={8} textAnchor="end" opacity={0.7}>
          {dropHeight}m
        </text>

        {/* Ground */}
        <rect x={0} y={GROUND_Y} width={W} height={H - GROUND_Y} fill="#1e1460" />
        <line x1={0} y1={GROUND_Y} x2={W} y2={GROUND_Y} stroke={ballType.color} strokeWidth={1.5} opacity={0.7} />

        {/* Ground glow rings */}
        <ellipse cx={W / 2} cy={GROUND_Y} rx={28} ry={5} fill="none"
          stroke={ballType.color} strokeWidth={1} opacity={isPlaying ? 0.5 : 0.2} />
        <ellipse cx={W / 2} cy={GROUND_Y} rx={18} ry={3} fill="none"
          stroke={ballType.color} strokeWidth={1} opacity={isPlaying ? 0.3 : 0.1} />

        {/* Ball */}
        <g transform={`translate(${W / 2}, ${ballY}) scale(${squash.scaleX}, ${squash.scaleY})`}>
          <circle r={BALL_R} fill={`url(#ballGrad-${ballTypeIdx})`} />
          {/* Specular highlight */}
          <circle cx={-4} cy={-4} r={4} fill="rgba(255,255,255,0.45)" />
          <circle cx={-2} cy={-2} r={1.5} fill="rgba(255,255,255,0.8)" />
        </g>

        {/* Bounce counter overlay */}
        {isPlaying && currentBounce >= 0 && (
          <text
            x={W - 8} y={28}
            fill="#fbbf24"
            fontSize={11}
            textAnchor="end"
            fontWeight="bold"
            fontFamily="system-ui, sans-serif"
          >
            Bounce #{currentBounce + 1} 🎉
          </text>
        )}
      </svg>

      {/* ── Ball Type Selector ─────────────────────────────────── */}
      <div style={{ marginTop: 16 }}>
        <label style={{ color: '#9ca3af', fontSize: 12, fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
          Ball Type
        </label>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 8 }}>
          {BALL_TYPES.map((bt, i) => (
            <button
              key={bt.name}
              onClick={() => { if (!isPlaying) setBallTypeIdx(i); }}
              style={{
                padding: '8px 12px',
                borderRadius: 10,
                border: `2px solid ${i === ballTypeIdx ? bt.color : 'rgba(255,255,255,0.10)'}`,
                background: i === ballTypeIdx ? `${bt.color}22` : 'rgba(255,255,255,0.03)',
                color: i === ballTypeIdx ? '#ffffff' : '#9ca3af',
                cursor: isPlaying ? 'not-allowed' : 'pointer',
                fontSize: 13,
                fontWeight: i === ballTypeIdx ? 600 : 400,
                transition: 'all 150ms ease',
                opacity: isPlaying && i !== ballTypeIdx ? 0.4 : 1,
              }}
            >
              {bt.emoji} {bt.name}
              <div style={{ fontSize: 10, color: '#9ca3af', marginTop: 2 }}>e = {bt.e}</div>
            </button>
          ))}
        </div>
      </div>

      {/* ── Height Slider ──────────────────────────────────────── */}
      <div style={{ marginTop: 16 }}>
        <label style={{ color: '#9ca3af', fontSize: 12, fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
          Drop Height: <span style={{ color: '#ffffff', fontSize: 14 }}>{dropHeight} m</span>
        </label>
        <input
          type="range" min={0.5} max={10} step={0.5}
          value={dropHeight}
          onChange={e => setDropHeight(Number(e.target.value))}
          disabled={isPlaying}
          style={{ width: '100%', marginTop: 8, accentColor: ballType.color }}
          aria-label="Drop height in meters"
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#6b7280', marginTop: 2 }}>
          <span>0.5 m</span><span>10 m</span>
        </div>
      </div>

      {/* ── Drop Button ───────────────────────────────────────── */}
      <button
        onClick={handleDrop}
        disabled={isPlaying}
        style={{
          marginTop: 16,
          width: '100%',
          padding: '13px',
          borderRadius: 12,
          border: 'none',
          background: isPlaying
            ? 'rgba(255,255,255,0.05)'
            : `linear-gradient(135deg, ${ballType.color}, ${ballType.color}cc)`,
          color: isPlaying ? '#6b7280' : '#ffffff',
          fontSize: 16,
          fontWeight: 700,
          cursor: isPlaying ? 'not-allowed' : 'pointer',
          boxShadow: isPlaying ? 'none' : `0 4px 16px ${ballType.color}55`,
          transition: 'all 200ms ease',
        }}
      >
        {isPlaying ? '🎬 Animating…' : '⬇️  Drop Ball!'}
      </button>

      {/* ── Stat Cards ────────────────────────────────────────── */}
      <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
        <StatCard label="Total Bounces" value={previewBounces.length} color={ballType.color} />
        <StatCard label="Start Energy" value={`${energy} J/kg`} />
        <StatCard label="Bounciness" value={`e = ${ballType.e}`} />
      </div>

      {/* ── Bounce Table ──────────────────────────────────────── */}
      {previewBounces.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: 12, color: '#9ca3af', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Bounce Log
            </span>
            <button
              onClick={() => setShowFormula(f => !f)}
              style={{
                background: 'none', border: '1px solid rgba(255,255,255,0.12)',
                borderRadius: 6, color: '#a78bfa', fontSize: 11, padding: '2px 8px', cursor: 'pointer',
              }}
            >
              {showFormula ? 'Hide' : 'Show'} Formula
            </button>
          </div>

          {showFormula && (
            <div style={{
              background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.25)',
              borderRadius: 8, padding: '10px 14px', marginBottom: 10, fontSize: 12,
            }}>
              <div style={{ color: '#c4b5fd', fontFamily: 'monospace', fontSize: 13 }}>
                hₙ = h₀ × e^(2n)
              </div>
              <div style={{ color: '#9ca3af', marginTop: 6 }}>
                h₀ = {dropHeight}m, e = {ballType.e}, so bounce #3 = {dropHeight} × {ballType.e}^6
                = {(dropHeight * Math.pow(ballType.e, 6)).toFixed(3)} m
              </div>
            </div>
          )}

          <div ref={tableRef} style={{ maxHeight: 220, overflowY: 'auto', borderRadius: 10, border: '1px solid rgba(255,255,255,0.08)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: 'rgba(255,255,255,0.04)', position: 'sticky', top: 0 }}>
                  <th style={thSt}>#</th>
                  <th style={thSt}>Height (m)</th>
                  <th style={thSt}>Energy left</th>
                  <th style={thSt}>Energy bar</th>
                </tr>
              </thead>
              <tbody>
                {previewBounces.map(b => {
                  const isActive = b.n === currentBounce + 1;
                  return (
                    <tr
                      key={b.n}
                      data-row={b.n - 1}
                      style={{
                        background: isActive ? `${ballType.color}33` : 'transparent',
                        transition: 'background 200ms ease',
                      }}
                    >
                      <td style={tdSt}>{b.n}</td>
                      <td style={tdSt}>{b.height.toFixed(3)}</td>
                      <td style={tdSt}>{b.energyPercent.toFixed(1)}%</td>
                      <td style={{ ...tdSt, width: 80 }}>
                        <div style={{
                          height: 6, borderRadius: 3,
                          background: 'rgba(255,255,255,0.08)',
                          overflow: 'hidden',
                        }}>
                          <div style={{
                            height: '100%', borderRadius: 3,
                            width: `${b.energyPercent}%`,
                            background: `linear-gradient(90deg, ${ballType.color}, ${ballType.gloss})`,
                            transition: 'width 300ms ease',
                          }} />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </SimulationWrapper>
  );
}

const thSt = {
  padding: '7px 10px',
  color: '#9ca3af',
  textAlign: 'left',
  fontSize: 11,
  fontWeight: 600,
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  borderBottom: '1px solid rgba(255,255,255,0.08)',
};
const tdSt = {
  padding: '6px 10px',
  color: '#e5e7eb',
  borderBottom: '1px solid rgba(255,255,255,0.04)',
};
