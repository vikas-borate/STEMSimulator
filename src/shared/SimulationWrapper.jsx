import React, { useState } from 'react';

// ─── SubjectBadge ────────────────────────────────────────────────
const SUBJECT_COLORS = {
  'Physics':       '#7c3aed',
  'Earth Science': '#0ea5e9',
  'Biology':       '#16a34a',
  'Chemistry':     '#ea580c',
};

export function SubjectBadge({ subject, small }) {
  const bg = SUBJECT_COLORS[subject] || '#6b7280';
  return (
    <span style={{
      display: 'inline-block',
      padding: small ? '2px 8px' : '3px 10px',
      borderRadius: 9999,
      background: `${bg}33`,
      border: `1px solid ${bg}88`,
      color: bg,
      fontSize: small ? 11 : 12,
      fontWeight: 600,
      letterSpacing: '0.03em',
      fontFamily: 'system-ui, sans-serif',
    }}>
      {subject}
    </span>
  );
}

// ─── ConceptCard ─────────────────────────────────────────────────
export function ConceptCard({ emoji, concept, description, learnMore, formula }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div style={{
      background: 'rgba(255,255,255,0.04)',
      border: '1px solid rgba(255,255,255,0.10)',
      borderRadius: 14,
      padding: '14px 16px',
      marginBottom: 16,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ fontSize: 36, lineHeight: 1 }}>{emoji}</span>
        <div>
          <div style={{
            fontFamily: 'Georgia, serif',
            fontWeight: 700,
            fontSize: 15,
            color: '#ffffff',
            marginBottom: 2,
          }}>
            {concept}
          </div>
          <div style={{
            fontSize: 13,
            color: '#d1d5db',
            lineHeight: 1.55,
          }}>
            {description}
          </div>
        </div>
      </div>

      {/* Expandable "The Science" section */}
      {(learnMore || formula) && (
        <>
          <button
            onClick={() => setExpanded(e => !e)}
            style={{
              marginTop: 12,
              background: 'none',
              border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: 8,
              color: '#a78bfa',
              fontSize: 12,
              padding: '4px 10px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 5,
            }}
          >
            {expanded ? '▲' : '▼'} The Science
          </button>

          {expanded && (
            <div style={{ marginTop: 10 }}>
              {learnMore && (
                <ul style={{
                  paddingLeft: 18,
                  fontSize: 12,
                  color: '#9ca3af',
                  lineHeight: 1.7,
                  margin: 0,
                }}>
                  {learnMore.map((fact, i) => (
                    <li key={i}>{fact}</li>
                  ))}
                </ul>
              )}
              {formula && (
                <div style={{
                  marginTop: 10,
                  background: 'rgba(124,58,237,0.15)',
                  border: '1px solid rgba(124,58,237,0.3)',
                  borderRadius: 8,
                  padding: '8px 12px',
                  fontFamily: 'monospace',
                  fontSize: 14,
                  color: '#c4b5fd',
                  letterSpacing: '0.05em',
                }}>
                  {formula}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ─── SimulationWrapper ───────────────────────────────────────────
/**
 * Props:
 *   title       — simulation name
 *   emoji       — large emoji icon
 *   subject     — 'Physics' | 'Earth Science' | etc.
 *   concept     — short concept name
 *   conceptText — 2-3 sentence plain-English explanation
 *   learnMore   — array of bullet fact strings
 *   formula     — formula string (optional)
 *   onReset     — callback to reset simulation
 *   accentColor — hex color for header accent
 *   children    — simulation canvas + controls
 */
export default function SimulationWrapper({
  title,
  emoji,
  subject,
  concept,
  conceptText,
  learnMore,
  formula,
  onReset,
  accentColor = '#7c3aed',
  children,
}) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      background: 'var(--color-bg)',
      overflow: 'hidden',
    }}>
      {/* Header bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '14px 20px',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
        background: `linear-gradient(135deg, ${accentColor}22 0%, transparent 100%)`,
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 28 }}>{emoji}</span>
          <div>
            <h1 style={{
              fontFamily: 'Georgia, serif',
              fontSize: 20,
              fontWeight: 700,
              color: '#ffffff',
              margin: 0,
            }}>
              {title}
            </h1>
            <SubjectBadge subject={subject} small />
          </div>
        </div>

        <button
          onClick={onReset}
          title="Reset simulation"
          aria-label="Reset simulation"
          style={{
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: 8,
            color: '#9ca3af',
            padding: '6px 12px',
            cursor: 'pointer',
            fontSize: 13,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            transition: 'background 150ms ease',
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.10)'}
          onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
        >
          ↺ Reset
        </button>
      </div>

      {/* Scrollable body */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '16px 20px',
      }}>
        <ConceptCard
          emoji={emoji}
          concept={concept}
          description={conceptText}
          learnMore={learnMore}
          formula={formula}
        />

        {children}
      </div>
    </div>
  );
}
