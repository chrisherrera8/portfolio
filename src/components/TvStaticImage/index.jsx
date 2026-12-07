import React, { useEffect, useRef, useState } from 'react';
import { deviceRatio, fitCanvas, observeCanvasSize, onContextLost } from '../../lib/webgl';
import { createRenderer } from './renderer';
import { createEffectState, enter, glitchAt, jumpAt, leave, strengthAt } from './animation';

// Shows a photo that, on hover, looks like old recorded footage: grain,
// flickering scanlines, a 1 px twitch now and then, rolling bars, tracking
// lines, a glitch that slides bands of the photo sideways every few seconds,
// a cool blue tint, a navy wash matching the page and edges that fade into
// the page background. The photo stays clear underneath; nothing resizes.
//
// Files in this folder:
//   index.jsx      this component: setup, pointer events, the frame loop
//   animation.js   how strong the effect is each frame, the twitches and glitches
//   renderer.js    the WebGL setup and drawing of one frame
//   tvStatic.frag  the shader that draws every layer of the effect
//
// At rest the canvas holds the plain grayscale photo and no frames are drawn;
// frames run only while the effect fades in, is shown, or flickers out.
//
// Fallbacks (the plain grayscale <img>, no effect): no WebGL or any setup
// error, a lost context, prefers-reduced-motion, and devices with no hover
// (phones). The <img> is always kept, invisible once the canvas is ready, so
// screen readers still read its alt text.

// The element's background color as [r, g, b], 0..255.
function backgroundColor(el) {
  return getComputedStyle(el).backgroundColor.match(/[\d.]+/g)?.map(Number) || [0, 0, 0];
}

const TvStaticImage = ({ src, alt, className = '' }) => {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Just the picture for reduced motion and for devices that can't hover.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    if (!window.matchMedia('(any-hover: hover)').matches) return undefined;

    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const gl = canvas.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: true });
    if (!gl) return undefined; // no WebGL: the <img> stays

    let disposed = false;
    let renderer = null; // set once the photo has loaded
    let raf = 0;
    let lastFrame = 0;
    const effect = createEffectState();

    // --- Frame loop: runs only while the effect is showing or leaving. ---

    const tick = (now) => {
      const dt = lastFrame ? now - lastFrame : 16;
      lastFrame = now;

      const strength = strengthAt(effect, now, dt);
      if (effect.phase === 'rest') {
        raf = 0;
        renderer.draw(); // back to the clean photo
        return;
      }
      renderer.draw(
        strength,
        jumpAt(effect, now, deviceRatio(canvas)),
        glitchAt(effect, now) * strength,
        effect.glitchSeed,
      );
      raf = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!raf) {
        lastFrame = 0;
        raf = requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    // --- Pointer events: only mouse and pen hover; touch does nothing. ---

    const onEnter = (e) => {
      if (e.pointerType === 'touch' || !renderer) return;
      enter(effect, performance.now());
      startLoop();
    };
    const onLeave = (e) => {
      if (e.pointerType === 'touch' || effect.phase !== 'in') return;
      leave(effect, performance.now());
      startLoop();
    };
    wrap.addEventListener('pointerenter', onEnter);
    wrap.addEventListener('pointerleave', onLeave);

    // --- Canvas size and context loss. ---

    // Keep the drawing buffer at the on-screen size. At rest, redraw the
    // clean photo once; while animating the next frame picks the size up.
    const stopObserving = observeCanvasSize(canvas, () => {
      if (renderer && !raf) renderer.draw();
    });

    const stopContextLost = onContextLost(canvas, () => {
      stopLoop();
      renderer = null;
      setReady(false); // fall back to the plain photo
    });

    // --- Load the photo, then set up WebGL. ---

    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (disposed) return;
      try {
        renderer = createRenderer(gl, img, backgroundColor(wrap));
        fitCanvas(canvas);
        renderer.draw();
        setReady(true);
      } catch (err) {
        console.warn('TV static effect disabled:', err);
      }
    };
    img.src = src;

    return () => {
      disposed = true;
      stopLoop();
      stopObserving();
      stopContextLost();
      wrap.removeEventListener('pointerenter', onEnter);
      wrap.removeEventListener('pointerleave', onLeave);
      if (renderer) renderer.dispose();
    };
  }, [src]);

  return (
    <div ref={wrapRef} className={`${className} tv-static${ready ? ' is-ready' : ''}`}>
      <img src={src} alt={alt} />
      <canvas ref={canvasRef} aria-hidden="true" />
    </div>
  );
};

export default TvStaticImage;
