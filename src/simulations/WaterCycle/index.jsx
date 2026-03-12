import React, { useState, useEffect, useRef, useCallback } from 'react';
import SimulationWrapper from '../../shared/SimulationWrapper';
import { STATES, STATE_INFO, nextState, NARRATION } from './states';

// ─── SVG Scene constants ────────────────────────────────────────
const W = 600;
const H = 400;

// Y-level references

const MOUNTAIN_BASE_Y = 310;
const OCEAN_Y = 310;
const CLOUD_CX = 320;
const CLOUD_CY = 80;

// ─── Particle helpers ────────────────────────────────────────────
function randomBetween(a, b) {
  return a + Math.random() * (b - a);
}

function makeVaporParticle(i) {
  return {
    id: i,
    x: randomBetween(50, 220),
    y: randomBetween(OCEAN_Y - 20, OCEAN_Y),
    vy: randomBetween(-0.6, -1.2),
    vx: randomBetween(-0.3, 0.3),
    opacity: randomBetween(0.5, 0.9),
    size: randomBetween(3, 6),
    wobbleOffset: Math.random() * Math.PI * 2,
  };
}

function makeRainParticle(i) {
  return {
    id: i,
    x: randomBetween(160, 480),
    y: randomBetween(CLOUD_CY + 30, CLOUD_CY + 60),
    vy: randomBetween(3.5, 6),
    opacity: randomBetween(0.5, 0.85),
    length: randomBetween(8, 16),
  };
}

// ─── Cloud component ─────────────────────────────────────────────
function Cloud({ fill, opacity }) {
  return (
    <g opacity={opacity} filter="url(#cloudBlur)">
      <ellipse cx={CLOUD_CX} cy={CLOUD_CY + 18} rx={80} ry={28} fill={fill} />
      <ellipse cx={CLOUD_CX - 45} cy={CLOUD_CY + 22} rx={48} ry={22} fill={fill} />
      <ellipse cx={CLOUD_CX + 50} cy={CLOUD_CY + 24} rx={44} ry={20} fill={fill} />
      <ellipse cx={CLOUD_CX - 18} cy={CLOUD_CY + 2} rx={52} ry={26} fill={fill} />
      <ellipse cx={CLOUD_CX + 30} cy={CLOUD_CY + 6} rx={46} ry={24} fill={fill} />
    </g>
  );
}

// ─── Main component ──────────────────────────────────────────────
export default function WaterCycle() {
  const [phase, setPhase] = useState(STATES.IDLE);
  const [sunHot, setSunHot] = useState(false);
  const [cloudFill, setCloudFill] = useState(0);  // 0–1
  const [vaporParticles, setVaporParticles] = useState([]);
  const [rainParticles, setRainParticles] = useState([]);
  const [riverFlow, setRiverFlow] = useState(0);
  const [narrationIdx, setNarrationIdx] = useState(0);

  const [speed, setSpeed] = useState(1); // 0.5 / 1 / 2
  const [stepMode, setStepMode] = useState(false);

  const rafRef = useRef(null);
  const phaseRef = useRef(phase);
  const sunHotRef = useRef(sunHot);
  const cloudFillRef = useRef(cloudFill);
  const speedRef = useRef(speed);

  // Keep refs in sync
  useEffect(() => { phaseRef.current = phase; }, [phase]);
  useEffect(() => { sunHotRef.current = sunHot; }, [sunHot]);
  useEffect(() => { cloudFillRef.current = cloudFill; }, [cloudFill]);
  useEffect(() => { speedRef.current = speed; }, [speed]);

  // Narration cycling
  useEffect(() => {
    const msgs = NARRATION[phase];
    if (!msgs) return;
    setNarrationIdx(0);
    const iv = setInterval(() => {
      setNarrationIdx(i => (i + 1) % msgs.length);
    }, 3500);
    return () => clearInterval(iv);
  }, [phase]);

  // Main animation loop
  useEffect(() => {
    let vaporStore = [...vaporParticles];
    let rainStore = [...rainParticles];
    let riverStore = riverFlow;
    let cloudStore = cloudFill;
    let frame = 0;
    const spawnInterval = 4;

    const tick = () => {
      const p = phaseRef.current;
      const hot = sunHotRef.current;
      const sp = speedRef.current;
      frame++;

      if (p === STATES.EVAPORATING) {
        // Spawn vapor particles
        if (frame % Math.max(1, Math.round(spawnInterval / sp)) === 0) {
          if (vaporStore.length < (hot ? 30 : 15)) {
            vaporStore = [...vaporStore, makeVaporParticle(Date.now() + Math.random())];
          }
        }
        // Move particles
        vaporStore = vaporStore
          .map(v => ({
            ...v,
            x: v.x + v.vx * sp + Math.sin(frame * 0.05 + v.wobbleOffset) * 0.3,
            y: v.y + v.vy * sp,
            opacity: v.y < CLOUD_CY + 60 ? Math.max(0, v.opacity - 0.018 * sp) : v.opacity,
          }))
          .filter(v => v.y > CLOUD_CY - 10 && v.opacity > 0.05);

        // Cloud fills up
        cloudStore = Math.min(1, cloudStore + 0.0008 * sp * (hot ? 1.5 : 1));
        setCloudFill(cloudStore);
        setVaporParticles([...vaporStore]);

        // Auto-transition when cloud is full
        if (!stepMode && cloudStore >= 1) {
          setPhase(STATES.CLOUD_FORMING);
          setTimeout(() => setPhase(STATES.RAINING), 1500 / sp);
        }
      }

      if (p === STATES.RAINING) {
        // Spawn rain
        if (frame % Math.max(1, Math.round(2 / sp)) === 0 && rainStore.length < 60) {
          rainStore = [...rainStore, makeRainParticle(Date.now() + Math.random())];
        }
        // Move rain
        rainStore = rainStore
          .map(r => ({ ...r, y: r.y + r.vy * sp }))
          .filter(r => r.y < MOUNTAIN_BASE_Y + 5);

        setRainParticles([...rainStore]);

        // Cloud empties
        cloudStore = Math.max(0, cloudStore - 0.003 * sp);
        setCloudFill(cloudStore);

        // River fills
        riverStore = Math.min(1, riverStore + 0.004 * sp);
        setRiverFlow(riverStore);

        if (!stepMode && cloudStore <= 0) {
          setPhase(STATES.RUNOFF);
        }
      }

      if (p === STATES.RUNOFF) {
        setRainParticles([]);
        riverStore = Math.max(0, riverStore - 0.002 * sp);
        setRiverFlow(riverStore);

        if (!stepMode && riverStore <= 0) {
          setPhase(STATES.IDLE);
          setSunHot(false);
        }
      }

      if (p === STATES.IDLE) {
        // Gentle clearing
        vaporStore = [];
        rainStore = [];
        setVaporParticles([]);
        setRainParticles([]);
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleHeatSun = useCallback(() => {
    setSunHot(h => !h);
    if (phase === STATES.IDLE) setPhase(STATES.EVAPORATING);
  }, [phase]);

  const handleCoolAir = useCallback(() => {
    if (phase === STATES.EVAPORATING || phase === STATES.CLOUD_FORMING) {
      setPhase(STATES.RAINING);
    }
  }, [phase]);

  const handleNextStep = useCallback(() => {
    const n = nextState(phase);
    setPhase(n);
    if (n === STATES.IDLE) { setSunHot(false); setCloudFill(0); setRiverFlow(0); }
  }, [phase]);

  const handleReset = useCallback(() => {
    setPhase(STATES.IDLE);
    setSunHot(false);
    setCloudFill(0);
    setVaporParticles([]);
    setRainParticles([]);
    setRiverFlow(0);
  }, []);

  const stateInfo = STATE_INFO[phase];
  const narrationMsgs = NARRATION[phase];
  const narrationText = narrationMsgs ? narrationMsgs[narrationIdx] : stateInfo.description;

  // Derived visuals
  const cloudColor = cloudFill > 0.6 ? '#64748b' : cloudFill > 0.3 ? '#94a3b8' : '#e2e8f0';
  const cloudOpacity = 0.3 + cloudFill * 0.7;

  return (
    <SimulationWrapper
      title="Water Cycle"
      emoji="🌊"
      subject="Earth Science"
      concept="States of Matter & Evaporation"
      conceptText="Water travels a never-ending journey: the sun heats oceans → water evaporates into vapor → vapor cools into clouds → clouds rain → rivers flow back to ocean. Every drop of water on Earth has made this trip billions of times!"
      learnMore={[
        'Evaporation: liquid water absorbs heat energy and becomes water vapor (gas).',
        'Condensation: water vapor cools and returns to liquid — forming cloud droplets.',
        'A single cloud can hold hundreds of tonnes of water!',
        'About 500,000 km³ of water evaporates from Earth every year.',
        'The water cycle has no start or end — it loops forever.',
        'Scientists call it the "hydrological cycle".',
      ]}
      onReset={handleReset}
      accentColor="#0ea5e9"
    >
      {/* ── SVG Scene ──────────────────────────────────────────── */}
      <svg
        viewBox={`0 0 ${W} ${H}`}
        style={{ width: '100%', height: 'auto', borderRadius: 14, display: 'block' }}
        aria-label="Water cycle earth science simulation"
        role="img"
      >
        <defs>
          <linearGradient id="skyGrad2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor={sunHot ? '#1c1038' : '#0f172a'} />
            <stop offset="100%" stopColor={sunHot ? '#1e3a5f' : '#1e293b'} />
          </linearGradient>
          <linearGradient id="oceanGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0369a1" />
            <stop offset="100%" stopColor="#082f49" />
          </linearGradient>
          <linearGradient id="mountainGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4b5563" />
            <stop offset="100%" stopColor="#1f2937" />
          </linearGradient>
          <linearGradient id="riverGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#0369a1" stopOpacity="0.4" />
          </linearGradient>
          <filter id="cloudBlur">
            <feGaussianBlur stdDeviation="4" />
          </filter>
          <filter id="sunGlow">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
          <clipPath id="sceneClip">
            <rect width={W} height={H} />
          </clipPath>
        </defs>

        <g clipPath="url(#sceneClip)">
          {/* Sky */}
          <rect width={W} height={H} fill="url(#skyGrad2)" />

          {/* Sun */}
          <g transform="translate(520, 60)" filter="url(#sunGlow)">
            {sunHot && [...Array(8)].map((_, i) => {
              const angle = (i / 8) * Math.PI * 2;
              return (
                <line key={i}
                  x1={Math.cos(angle) * 26} y1={Math.sin(angle) * 26}
                  x2={Math.cos(angle) * 38} y2={Math.sin(angle) * 38}
                  stroke="#fbbf24" strokeWidth={2.5} strokeLinecap="round" opacity={0.8}
                />
              );
            })}
            <circle r={22} fill={sunHot ? '#fde047' : '#fbbf24'} />
            <circle r={18} fill={sunHot ? '#fef08a' : '#fde68a'} />
          </g>

          {/* Cloud (background blur) */}
          <Cloud fill={cloudColor} opacity={cloudOpacity * 0.4} />
          {/* Cloud (foreground) */}
          <g opacity={cloudOpacity}>
            <ellipse cx={CLOUD_CX} cy={CLOUD_CY + 18} rx={80} ry={28} fill={cloudColor} />
            <ellipse cx={CLOUD_CX - 45} cy={CLOUD_CY + 22} rx={48} ry={22} fill={cloudColor} />
            <ellipse cx={CLOUD_CX + 50} cy={CLOUD_CY + 24} rx={44} ry={20} fill={cloudColor} />
            <ellipse cx={CLOUD_CX - 18} cy={CLOUD_CY + 2} rx={52} ry={26} fill={cloudColor} />
            <ellipse cx={CLOUD_CX + 30} cy={CLOUD_CY + 6} rx={46} ry={24} fill={cloudColor} />
          </g>

          {/* Cloud fill meter */}
          {cloudFill > 0.05 && (
            <text x={CLOUD_CX} y={CLOUD_CY + 20} textAnchor="middle" fill="#1e293b"
              fontSize={11} fontWeight="bold" opacity={cloudOpacity}>
              {Math.round(cloudFill * 100)}%
            </text>
          )}

          {/* Mountain */}
          <polygon
            points={`360,${MOUNTAIN_BASE_Y} 450,160 540,${MOUNTAIN_BASE_Y}`}
            fill="url(#mountainGrad)"
          />
          {/* Snow cap */}
          <polygon points="435,175 450,160 465,175 455,170 445,170" fill="#e2e8f0" opacity={0.8} />

          {/* Ocean */}
          <rect x={0} y={OCEAN_Y} width={360} height={H - OCEAN_Y} fill="url(#oceanGrad)" />
          {/* Ocean waves */}
          {[0, 1, 2, 3].map(i => (
            <ellipse key={i} cx={40 + i * 80} cy={OCEAN_Y} rx={30} ry={4}
              fill="#38bdf8" opacity={0.2 + i * 0.05} />
          ))}
          <text x={120} y={OCEAN_Y + 22} textAnchor="middle" fill="#bae6fd"
            fontSize={13} fontWeight="bold" opacity={0.6}>
            OCEAN
          </text>

          {/* River (runoff) */}
          {riverFlow > 0.05 && (
            <g opacity={riverFlow}>
              <path
                d={`M 450 ${MOUNTAIN_BASE_Y} Q 420 ${MOUNTAIN_BASE_Y + 15} 380 ${MOUNTAIN_BASE_Y + 10} Q 330 ${MOUNTAIN_BASE_Y + 5} 280 ${OCEAN_Y}`}
                fill="none" stroke="#38bdf8" strokeWidth={10} strokeLinecap="round"
                opacity={0.7}
              />
              <path
                d={`M 450 ${MOUNTAIN_BASE_Y} Q 420 ${MOUNTAIN_BASE_Y + 15} 380 ${MOUNTAIN_BASE_Y + 10} Q 330 ${MOUNTAIN_BASE_Y + 5} 280 ${OCEAN_Y}`}
                fill="none" stroke="#bae6fd" strokeWidth={4} strokeLinecap="round"
                strokeDasharray="12,8"
                opacity={0.6}
              />
            </g>
          )}

          {/* Vapor particles */}
          {vaporParticles.map(v => (
            <circle key={v.id}
              cx={v.x} cy={v.y} r={v.size}
              fill="#38bdf8" opacity={v.opacity}
            />
          ))}

          {/* Rain particles */}
          {rainParticles.map(r => (
            <line key={r.id}
              x1={r.x} y1={r.y}
              x2={r.x - 1} y2={r.y + r.length}
              stroke="#60a5fa" strokeWidth={1.5} opacity={r.opacity}
              strokeLinecap="round"
            />
          ))}

          {/* Cycle labels (idle state only) */}
          {phase === STATES.IDLE && (
            <>
              <text x={110} y={230} textAnchor="middle" fill="#fbbf24" fontSize={10} opacity={0.6}>
                ① Evaporation
              </text>
              <text x={CLOUD_CX} y={CLOUD_CY - 14} textAnchor="middle" fill="#94a3b8" fontSize={10} opacity={0.6}>
                ② Cloud Formation
              </text>
              <text x={CLOUD_CX + 30} y={195} textAnchor="middle" fill="#60a5fa" fontSize={10} opacity={0.6}>
                ③ Precipitation
              </text>
              <text x={380} y={H - 14} textAnchor="middle" fill="#34d399" fontSize={10} opacity={0.6}>
                ④ Runoff
              </text>
            </>
          )}
        </g>
      </svg>

      {/* ── Stage Indicator ────────────────────────────────────── */}
      <div style={{
        marginTop: 14,
        padding: '12px 16px',
        borderRadius: 12,
        background: `${stateInfo.color}18`,
        border: `1px solid ${stateInfo.color}44`,
        display: 'flex',
        alignItems: 'flex-start',
        gap: 12,
      }}>
        <span style={{ fontSize: 28, lineHeight: 1, flexShrink: 0 }}>{stateInfo.icon}</span>
        <div>
          <div style={{ fontWeight: 700, color: stateInfo.color, fontSize: 14 }}>{stateInfo.label}</div>
          <div style={{ color: '#d1d5db', fontSize: 13, marginTop: 3, lineHeight: 1.5 }}>{narrationText}</div>
        </div>
      </div>

      {/* ── Phase progress dots ────────────────────────────────── */}
      <div style={{ display: 'flex', gap: 8, marginTop: 12, alignItems: 'center', justifyContent: 'center' }}>
        {Object.values(STATES).map(s => (
          <div key={s} style={{
            width: s === phase ? 28 : 10,
            height: 10,
            borderRadius: 5,
            background: s === phase ? STATE_INFO[s].color : 'rgba(255,255,255,0.15)',
            transition: 'all 300ms ease',
          }} title={STATE_INFO[s].label} />
        ))}
      </div>

      {/* ── Controls ──────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 14 }}>
        <button
          onClick={handleHeatSun}
          style={{
            padding: '11px 14px', borderRadius: 10,
            border: `1px solid ${sunHot ? '#fbbf24' : 'rgba(255,255,255,0.12)'}`,
            background: sunHot
              ? 'linear-gradient(135deg, #d97706, #fbbf24)'
              : 'rgba(255,255,255,0.06)',
            color: '#ffffff', fontSize: 14, fontWeight: 600, cursor: 'pointer',
            transition: 'all 200ms ease',
            boxShadow: sunHot ? '0 0 18px #fbbf2455' : 'none',
          }}
        >
          {sunHot ? '☀️ Sun Blazing!' : '☀️ Heat the Sun'}
        </button>

        <button
          onClick={handleCoolAir}
          disabled={phase === STATES.IDLE || phase === STATES.RAINING || phase === STATES.RUNOFF}
          style={{
            padding: '11px 14px', borderRadius: 10,
            border: '1px solid rgba(96,165,250,0.35)',
            background: 'rgba(96,165,250,0.08)',
            color: '#60a5fa', fontSize: 14, fontWeight: 600, cursor: 'pointer',
            opacity: (phase === STATES.IDLE || phase === STATES.RAINING || phase === STATES.RUNOFF) ? 0.35 : 1,
          }}
        >
          ❄️ Cool the Air
        </button>
      </div>

      {/* Speed + Step mode */}
      <div style={{ display: 'flex', gap: 10, marginTop: 10, alignItems: 'center' }}>
        <div style={{ flex: 1 }}>
          <label style={{ fontSize: 11, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Speed
          </label>
          <div style={{ display: 'flex', gap: 6, marginTop: 5 }}>
            {[['🐢 Slow', 0.5], ['▶ Normal', 1], ['⚡ Fast', 2]].map(([label, val]) => (
              <button key={val} onClick={() => setSpeed(val)} style={{
                flex: 1, padding: '6px 0', borderRadius: 8, border: 'none',
                background: speed === val ? '#0ea5e9' : 'rgba(255,255,255,0.06)',
                color: '#ffffff', fontSize: 12, cursor: 'pointer',
                transition: 'background 150ms',
              }}>{label}</button>
            ))}
          </div>
        </div>

        <button
          onClick={() => setStepMode(s => !s)}
          style={{
            padding: '8px 14px', borderRadius: 10,
            border: `1px solid ${stepMode ? '#34d399' : 'rgba(255,255,255,0.12)'}`,
            background: stepMode ? 'rgba(52,211,153,0.12)' : 'rgba(255,255,255,0.04)',
            color: stepMode ? '#34d399' : '#9ca3af',
            fontSize: 12, cursor: 'pointer', alignSelf: 'flex-end', marginBottom: 0,
          }}
        >
          {stepMode ? '👣 Step: ON' : '👣 Step Mode'}
        </button>
      </div>

      {stepMode && (
        <button
          onClick={handleNextStep}
          style={{
            marginTop: 10, width: '100%', padding: '12px', borderRadius: 10, border: 'none',
            background: 'linear-gradient(135deg, #0ea5e9, #0284c7)',
            color: '#ffffff', fontSize: 15, fontWeight: 700, cursor: 'pointer',
          }}
        >
          ➡️ Next Step: {STATE_INFO[nextState(phase)].label}
        </button>
      )}
    </SimulationWrapper>
  );
}
