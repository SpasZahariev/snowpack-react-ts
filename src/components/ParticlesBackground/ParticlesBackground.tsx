import { lazy, memo, Suspense, useEffect, useState } from 'react';

const ParticlesLayer = lazy(() => import('./ParticlesLayer'));

/** Decorative, so the library only loads on wide screens, after the content, and if motion is welcome. */
function ParticlesBackground() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const wanted = window.matchMedia(
      '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
    ).matches;
    if (!wanted) return;
    const timer = setTimeout(() => setEnabled(true), 1000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="particles-mask fixed inset-0 -z-10" aria-hidden>
      {enabled && (
        <Suspense fallback={null}>
          <ParticlesLayer />
        </Suspense>
      )}
    </div>
  );
}

// No props: memoized so App state updates do not recreate the canvas.
export default memo(ParticlesBackground);
