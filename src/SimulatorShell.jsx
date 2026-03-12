import React, { Suspense, useState, useCallback } from 'react';
import { Routes, Route, Navigate, NavLink, useNavigate } from 'react-router-dom';
import { simulations, subjects } from './simulations/index';
import { SubjectBadge } from './shared/SimulationWrapper';

// ─── Spinner ─────────────────────────────────────────────────────
function Spinner({ color }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', height: '100%', gap: 16,
    }}>
      <div style={{
        width: 40, height: 40, borderRadius: '50%',
        border: `3px solid rgba(255,255,255,0.1)`,
        borderTop: `3px solid ${color || '#7c3aed'}`,
        animation: 'spin 0.7s linear infinite',
      }} />
      <div style={{ color: '#9ca3af', fontSize: 14 }}>Loading simulation…</div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

// ─── Simulation Card (sidebar) ───────────────────────────────────
function SimCard({ sim, isActive, onClick }) {
  return (
    <NavLink
      to={`/${sim.id}`}
      onClick={onClick}
      style={{ textDecoration: 'none', display: 'block' }}
    >
      <div style={{
        padding: '10px 14px',
        borderRadius: 12,
        background: isActive ? `${sim.color}22` : 'rgba(255,255,255,0.03)',
        border: `1px solid ${isActive ? sim.color + '66' : 'rgba(255,255,255,0.07)'}`,
        marginBottom: 6,
        cursor: 'pointer',
        transition: 'all 180ms ease',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
      }}
        onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; }}
        onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; }}
      >
        {/* Emoji icon */}
        <span style={{
          fontSize: 28, lineHeight: 1,
          width: 38, height: 38,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: isActive ? `${sim.color}33` : 'rgba(255,255,255,0.06)',
          borderRadius: 10, flexShrink: 0,
        }}>
          {sim.emoji}
        </span>

        <div style={{ minWidth: 0 }}>
          <div style={{
            fontWeight: 600, fontSize: 13.5,
            color: isActive ? '#ffffff' : '#d1d5db',
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          }}>
            {sim.title}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3, flexWrap: 'wrap' }}>
            <SubjectBadge subject={sim.subject} small />
            <span style={{
              fontSize: 10, color: '#6b7280',
              background: 'rgba(255,255,255,0.06)',
              borderRadius: 20, padding: '1px 7px',
            }}>
              Ages {sim.ageRange}
            </span>
          </div>
        </div>
      </div>
    </NavLink>
  );
}

// ─── Welcome screen ───────────────────────────────────────────────
function WelcomeScreen({ simulations }) {
  const navigate = useNavigate();
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', height: '100%', padding: 32, textAlign: 'center',
    }}>
      <div style={{ fontSize: 64, marginBottom: 16 }}>🔬</div>
      <h2 style={{
        fontFamily: 'Georgia, serif', fontSize: 28, fontWeight: 700,
        color: '#ffffff', marginBottom: 10,
      }}>
        Welcome to STEM Kids Simulator!
      </h2>
      <p style={{ color: '#9ca3af', fontSize: 15, maxWidth: 480, lineHeight: 1.6, marginBottom: 32 }}>
        Explore science through interactive experiments. Pick a simulation from the sidebar to start learning!
      </p>

      {/* Quick-pick cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
        gap: 14, width: '100%', maxWidth: 560,
      }}>
        {simulations.map(sim => (
          <button
            key={sim.id}
            onClick={() => navigate(`/${sim.id}`)}
            style={{
              padding: '20px 16px', borderRadius: 16,
              background: `${sim.color}18`,
              border: `1px solid ${sim.color}44`,
              cursor: 'pointer', textAlign: 'center',
              transition: 'all 200ms ease',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = `${sim.color}30`; e.currentTarget.style.transform = 'translateY(-2px)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = `${sim.color}18`; e.currentTarget.style.transform = 'translateY(0)'; }}
          >
            <div style={{ fontSize: 36, marginBottom: 8 }}>{sim.emoji}</div>
            <div style={{ color: '#ffffff', fontWeight: 600, fontSize: 14, marginBottom: 4 }}>{sim.title}</div>
            <div style={{ color: '#9ca3af', fontSize: 11 }}>Ages {sim.ageRange}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Main Shell ───────────────────────────────────────────────────
export default function SimulatorShell() {
  const [subjectFilter, setSubjectFilter] = useState('All');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const filteredSims = subjectFilter === 'All'
    ? simulations
    : simulations.filter(s => s.subject === subjectFilter);

  const closeSidebar = useCallback(() => setSidebarOpen(false), []);

  // Find current sim to derive spinner color
  const getCurrentColor = () => {
    const path = window.location.hash.replace('#/', '');
    return simulations.find(s => s.id === path)?.color || '#7c3aed';
  };

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>

      {/* ── Mobile overlay ─────────────────────────────────────── */}
      {sidebarOpen && (
        <div
          onClick={closeSidebar}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)',
            zIndex: 10, display: 'none',
          }}
          className="mobile-overlay"
        />
      )}

      {/* ── Sidebar ──────────────────────────────────────────────── */}
      <aside style={{
        width: 'var(--sidebar-width, 260px)',
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        background: 'rgba(255,255,255,0.03)',
        borderRight: '1px solid rgba(255,255,255,0.08)',
        overflowY: 'auto',
        overflowX: 'hidden',
      }}
        className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}
      >
        {/* App title */}
        <div style={{
          padding: '20px 16px 14px',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          flexShrink: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
            <span style={{ fontSize: 28 }}>🔬</span>
            <div>
              <div style={{
                fontFamily: 'Georgia, serif', fontWeight: 700,
                fontSize: 17, color: '#ffffff', lineHeight: 1.2,
              }}>
                STEM Kids
              </div>
              <div style={{ fontFamily: 'Georgia, serif', fontSize: 12, color: '#7c3aed' }}>
                Simulator
              </div>
            </div>
          </div>
          <div style={{ fontSize: 11, color: '#6b7280', marginTop: 4 }}>
            Interactive science for curious minds
          </div>
        </div>

        {/* Subject filter */}
        <div style={{ padding: '12px 12px 8px', flexShrink: 0 }}>
          <div style={{ fontSize: 10, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 7 }}>
            Filter by Subject
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
            {subjects.map(subj => (
              <button
                key={subj}
                onClick={() => setSubjectFilter(subj)}
                style={{
                  padding: '3px 10px', borderRadius: 20, border: 'none', fontSize: 11,
                  background: subjectFilter === subj ? '#7c3aed' : 'rgba(255,255,255,0.07)',
                  color: subjectFilter === subj ? '#ffffff' : '#9ca3af',
                  cursor: 'pointer', transition: 'background 150ms',
                }}
              >
                {subj}
              </button>
            ))}
          </div>
        </div>

        {/* Sim list */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '4px 10px 16px' }}>
          {filteredSims.length === 0 && (
            <div style={{ color: '#6b7280', fontSize: 13, padding: '16px 4px' }}>
              No simulations for this subject yet.
            </div>
          )}
          {filteredSims.map(sim => (
            <SimCard
              key={sim.id}
              sim={sim}
              isActive={window.location.hash === `#/${sim.id}`}
              onClick={closeSidebar}
            />
          ))}
        </div>

        {/* Footer */}
        <div style={{
          padding: '12px 14px',
          borderTop: '1px solid rgba(255,255,255,0.06)',
          fontSize: 10, color: '#4b5563', flexShrink: 0,
        }}>
          {simulations.length} simulations available
        </div>
      </aside>

      {/* ── Main content ─────────────────────────────────────────── */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', position: 'relative' }}>

        {/* Mobile top bar */}
        <div className="mobile-topbar" style={{
          display: 'none',
          alignItems: 'center', gap: 12,
          padding: '12px 16px',
          background: 'rgba(255,255,255,0.03)',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          flexShrink: 0,
        }}>
          <button
            onClick={() => setSidebarOpen(o => !o)}
            style={{
              background: 'rgba(255,255,255,0.08)', border: 'none', borderRadius: 8,
              color: '#ffffff', padding: '7px 10px', fontSize: 16, cursor: 'pointer',
            }}
            aria-label="Open simulation menu"
          >
            ☰
          </button>
          <span style={{ fontFamily: 'Georgia, serif', fontWeight: 700, color: '#ffffff' }}>
            🔬 STEM Kids Simulator
          </span>
        </div>

        {/* Simulation routes */}
        <div style={{ flex: 1, overflow: 'hidden' }}>
          <Suspense fallback={<Spinner color={getCurrentColor()} />}>
            <Routes>
              <Route path="/" element={<WelcomeScreen simulations={simulations} />} />
              {simulations.map(sim => (
                <Route
                  key={sim.id}
                  path={`/${sim.id}`}
                  element={<sim.component />}
                />
              ))}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </div>
      </main>

      {/* ── Responsive CSS ─────────────────────────────────────── */}
      <style>{`
        @media (max-width: 768px) {
          .sidebar {
            position: fixed !important;
            left: -280px;
            top: 0;
            bottom: 0;
            width: 280px !important;
            z-index: 20;
            transition: left 250ms ease;
          }
          .sidebar.sidebar-open {
            left: 0 !important;
          }
          .mobile-overlay {
            display: block !important;
          }
          .mobile-topbar {
            display: flex !important;
          }
        }
      `}</style>
    </div>
  );
}
