import { useRef, useCallback, useState, useEffect } from 'react';

/**
 * useAnimation — shared requestAnimationFrame hook
 *
 * Usage:
 *   const { start, reset, isPlaying, currentPhaseIndex } = useAnimation();
 *   start([
 *     { duration: 500, onTick: (progress) => {...}, onComplete: () => {...} },
 *     { duration: 300, onTick: (progress) => {...} },
 *   ]);
 *
 * - progress: 0 → 1 linearly over duration ms
 * - phases execute sequentially; onComplete fires at end of each phase
 * - Cleans up requestAnimationFrame on unmount
 */
export function useAnimation() {
  const rafRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentPhaseIndex, setCurrentPhaseIndex] = useState(-1);

  const cancel = useCallback(() => {
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const reset = useCallback(() => {
    cancel();
    setIsPlaying(false);
    setCurrentPhaseIndex(-1);
  }, [cancel]);

  const start = useCallback((phases) => {
    if (!phases || phases.length === 0) return;
    cancel();

    const runPhase = (pIdx) => {
      if (pIdx >= phases.length) {
        setIsPlaying(false);
        setCurrentPhaseIndex(-1);
        return;
      }

      const phase = phases[pIdx];
      const duration = phase.duration || 300;
      setCurrentPhaseIndex(pIdx);
      let startTime = null;

      const tick = (timestamp) => {
        if (!startTime) startTime = timestamp;
        const elapsed = timestamp - startTime;
        const progress = Math.min(elapsed / duration, 1);

        if (phase.onTick) phase.onTick(progress);

        if (progress < 1) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          rafRef.current = null;
          if (phase.onComplete) phase.onComplete();
          runPhase(pIdx + 1);
        }
      };

      rafRef.current = requestAnimationFrame(tick);
    };

    setIsPlaying(true);
    runPhase(0);
  }, [cancel]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return { start, reset, isPlaying, currentPhaseIndex };
}

/**
 * useSimulationState — generic state manager with reset + dirty tracking
 */
export function useSimulationState(initialState) {
  const [state, setStateRaw] = useState(initialState);
  const [isDirty, setIsDirty] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const initialRef = useRef(initialState);

  const setState = useCallback((updater) => {
    setStateRaw(updater);
    setIsDirty(true);
  }, []);

  const reset = useCallback(() => {
    setStateRaw(initialRef.current);
    setIsDirty(false);
    setIsComplete(false);
  }, []);

  const complete = useCallback(() => setIsComplete(true), []);

  return { state, setState, reset, isDirty, isComplete, complete };
}
