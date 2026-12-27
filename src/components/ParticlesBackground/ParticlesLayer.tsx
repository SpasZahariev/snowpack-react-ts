import { useEffect, useState } from 'react';
import Particles, { initParticlesEngine } from '@tsparticles/react';
import { loadSlim } from '@tsparticles/slim';

/** Stable reference required: @tsparticles/react reloads the engine whenever `options` identity changes. */
const PARTICLES_OPTIONS = {
  background: { color: { value: '#24273a' } },
  fpsLimit: 60,
  interactivity: {
    events: {
      onClick: { enable: true, mode: 'push' as const },
      onHover: { enable: true, mode: 'grab' as const },
    },
    modes: {
      push: { quantity: 4 },
      grab: { distance: 150 },
    },
  },
  particles: {
    color: { value: '#f5bde6' },
    links: {
      color: '#c6a0f6',
      distance: 150,
      enable: true,
      opacity: 0.35,
      width: 1,
    },
    move: { enable: true, speed: 0.08 },
    number: { density: { enable: true }, value: 72 },
    opacity: { value: 0.38 },
    shape: { type: 'circle' as const },
    size: { value: { min: 1, max: 3 } },
  },
  detectRetina: true,
};

function ParticlesLayer() {
  const [engineReady, setEngineReady] = useState(false);

  useEffect(() => {
    initParticlesEngine(async (engine) => {
      await loadSlim(engine);
    }).then(() => setEngineReady(true));
  }, []);

  if (!engineReady) return null;
  return (
    <Particles
      id="tsparticles"
      className="absolute inset-0 size-full animate-fade-slow"
      options={PARTICLES_OPTIONS}
    />
  );
}

export default ParticlesLayer;
