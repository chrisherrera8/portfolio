import React, { useEffect, useRef } from 'react';
import { buildNetwork, createSparks, drawGlows, drawSparks, drawStatic, stepSparks } from './circuit';

// The animated page backdrop: a glowing honeycomb circuit with sparks of
// electricity running along it. A fixed canvas behind everything; the drawing
// itself is in circuit.js.
//
// With prefers-reduced-motion the network is drawn once, glows included, and
// nothing moves. The browser pauses the frame loop in background tabs.

// Hexagon size for the screen width: smaller cells on narrow screens.
const radiusFor = (width) => Math.min(115, Math.max(70, width / 14));

const CircuitBackground = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const base = document.createElement('canvas'); // the lines and dots, drawn once per size
    const baseCtx = base.getContext('2d');
    let width = 0;
    let height = 0;
    let ratio = 1;
    let network = null;
    let sparks = null;
    let raf = 0;
    let last = 0;

    const seconds = (now) => now / 1000;

    const frame = (now) => {
      const time = seconds(now);
      const dt = last ? Math.min(0.05, time - last) : 0;
      last = time;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(base, 0, 0);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      drawGlows(ctx, network, time);
      if (sparks) {
        stepSparks(sparks, network, time, dt);
        drawSparks(ctx, sparks, time);
        raf = requestAnimationFrame(frame);
      }
    };

    const setup = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      ratio = Math.min(window.devicePixelRatio || 1, 2);
      for (const c of [canvas, base]) {
        c.width = Math.round(width * ratio);
        c.height = Math.round(height * ratio);
      }
      network = buildNetwork(width, height, radiusFor(width));
      baseCtx.setTransform(ratio, 0, 0, ratio, 0, 0);
      drawStatic(baseCtx, network, width, height);

      cancelAnimationFrame(raf);
      last = 0;
      const now = performance.now();
      sparks = still ? null : createSparks(network, width, seconds(now));
      frame(now);
    };

    // Rebuild on resize, at most once per frame.
    let resizeRaf = 0;
    const onResize = () => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(setup);
    };

    setup();
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(raf);
      cancelAnimationFrame(resizeRaf);
    };
  }, []);

  return <canvas ref={canvasRef} className="circuit-background" aria-hidden="true" />;
};

export default CircuitBackground;
