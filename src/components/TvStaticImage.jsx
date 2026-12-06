import React, { useEffect, useRef, useState } from 'react';
import { createProgram, fitCanvas, observeCanvasSize, onContextLost } from '../lib/webgl';

// Draws the header photo with WebGL and, on hover, makes it look like old
// recorded footage: grain, flickering scanlines, a 1 px twitch now and then,
// three soft rolling bars, a light sepia tint and a pale brown vignette. The
// photo stays clear underneath; nothing resizes. Spec: docs/tv-static-effect.md.
//
// One fragment shader on one full-canvas square does everything. At rest the
// canvas holds the plain grayscale photo and no frames are drawn; frames run
// only while the effect fades in, is shown, or flickers out.
//
// Fallbacks (the plain grayscale <img>, no effect): no WebGL or any setup
// error, a lost context, prefers-reduced-motion, and devices with no hover
// (phones). The <img> is always kept, invisible once the canvas is ready, so
// screen readers still read its alt text.

const FADE_IN_MS = 300;
const LEAVE_MS = 400; // flicker on and off for this long after the pointer leaves
const LEAVE_FLICKER_MS = 50; // each on/off step of that flicker
const JUMP_EVERY_MS = [350, 700]; // random gap between 1 px twitches
const JUMP_MS = 70; // how long each twitch holds
const TEXTURE_SIZE = 1024; // the photo's center square, power of two for mipmaps

const VERTEX_SHADER = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform sampler2D uTex;
uniform vec2 uRes;          // canvas size in device px
uniform float uDpr;         // device px per CSS px
uniform float uTime;        // seconds, wrapped
uniform float uAmount;      // 0 = plain photo, 1 = full effect
uniform float uJump;        // vertical twitch, device px
uniform float uSeed;        // new every frame, for the grain
uniform float uScanFlicker; // scanline brightness this frame, 0..1
uniform vec3 uBg;           // the container's background, behind the photo

// Hash without sine (Dave Hoskins), stable across GPUs.
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

// One soft rolling band. y is 0 at the bottom, 1 at the top. dir -1 rolls
// down, +1 rolls up. Wraps so the band leaves one edge and enters the other.
float bar(float y, float period, float offset, float dir, float width) {
  float pos = fract(offset + dir * uTime / period);
  float d = abs(fract(y - pos + 0.5) - 0.5);
  return exp(-(d * d) / (width * width));
}

// Smooth random value over time (0..1): eases between a new random value at
// each whole step, so whatever follows it wanders up and down at random.
float noise1(float t, float k) {
  float i = floor(t);
  float f = fract(t);
  f = f * f * (3.0 - 2.0 * f);
  return mix(hash12(vec2(i, k)), hash12(vec2(i + 1.0, k)), f);
}

// One thick tracking line, like a worn tape: it drifts up and down at random,
// changes thickness, and breaks into noisy segments along its length.
// y is in device px (moves with the twitch). Returns 0..1 coverage.
float trackLine(vec2 frag, float y, float k, float speed) {
  float pos = mix(0.05, 0.95, noise1(uTime * speed, k)) * uRes.y;
  float thick = mix(3.0, 9.0, noise1(uTime * 1.3, k + 7.0)) * uDpr;
  float d = abs(y - pos);
  float m = 1.0 - smoothstep(thick * 0.5, thick * 0.5 + uDpr, d);
  // Broken along x, re-rolled about 20 times a second.
  float seg = hash12(vec2(floor(frag.x / (uDpr * 14.0)), floor(uTime * 20.0) + k * 13.0));
  return m * mix(0.35, 1.0, smoothstep(0.15, 0.4, seg));
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 uv = frag / uRes;

  // Circle mask with a one-pixel soft edge, so no square corners show.
  float r = length(uv - 0.5) * 2.0;
  float edge = 2.0 / uRes.x;
  float alpha = 1.0 - smoothstep(1.0 - edge, 1.0, r);
  if (alpha <= 0.0) discard;

  // The photo (and scanlines below) shift together by uJump. The texture is
  // clamped, so the edge row repeats instead of going blank or wrapping.
  vec2 suv = vec2(uv.x, uv.y + uJump / uRes.y);
  vec4 tex = texture2D(uTex, suv);
  // Same weights as CSS filter: grayscale(100%), to match the plain <img>.
  // The photo has a transparent background, so lay it over the container's
  // background (as the page does) and the effect fills the whole circle.
  vec3 weights = vec3(0.2126, 0.7152, 0.0722);
  vec3 plain = mix(uBg, vec3(dot(tex.rgb, weights)), tex.a);

  vec3 col = plain;
  if (uAmount > 0.0) {
    // Light sepia over the whole photo.
    float gray = dot(plain, weights);
    vec3 sepia = vec3(gray * 1.351, gray * 1.203, gray * 0.937);
    col = mix(col, min(sepia, 1.0), 0.45);

    // Three rolling bars, each with its own speed, offset and direction.
    float y = (frag.y + uJump) / uRes.y;
    float bars = bar(y, 3.7, 0.10, -1.0, 0.07)
               + bar(y, 4.3, 0.55,  1.0, 0.05)
               + bar(y, 4.9, 0.80, -1.0, 0.09);
    col += 0.07 * bars;

    // Scanlines every 3 CSS px, moving with the twitch, flickering in depth.
    float lineY = (frag.y + uJump) / uDpr;
    float scan = 0.5 + 0.5 * sin(lineY * 6.28318 / 3.0);
    col *= 1.0 - scan * mix(0.10, 0.22, uScanFlicker);

    // Grain in cells about 1.5 CSS px wide, so it isn't too fine on retina.
    float cell = max(1.0, floor(uDpr * 1.5 + 0.5));
    float n = hash12(floor(frag / cell) + uSeed);
    col += (n - 0.5) * 0.14;

    // Three thick tracking lines, each wandering on its own random path.
    float ty = frag.y + uJump;
    float track = max(max(trackLine(frag, ty, 1.0, 0.45),
                          trackLine(frag, ty, 2.0, 0.60)),
                          trackLine(frag, ty, 3.0, 0.35));
    // Washed-out and noisy where a line passes, like damaged tape.
    vec3 streak = vec3(0.80, 0.74, 0.64) * (0.6 + 0.4 * n);
    col = mix(col, streak, track * 0.55);

    // Slight pale brown vignette that follows the circle.
    float v = smoothstep(0.45, 1.0, r);
    col = mix(col, vec3(0.62, 0.50, 0.37), v * 0.45);

    col = mix(plain, clamp(col, 0.0, 1.0), uAmount);
  }

  // Premultiplied alpha.
  gl_FragColor = vec4(col * alpha, alpha);
}
`;

// The photo's centered square (like object-fit: cover), scaled to a
// power-of-two canvas so it can be mipmapped and stay smooth when shrunk.
function croppedSquare(img) {
  const side = Math.min(img.naturalWidth, img.naturalHeight);
  const sx = (img.naturalWidth - side) / 2;
  const sy = (img.naturalHeight - side) / 2;
  const off = document.createElement('canvas');
  off.width = TEXTURE_SIZE;
  off.height = TEXTURE_SIZE;
  off.getContext('2d').drawImage(img, sx, sy, side, side, 0, 0, TEXTURE_SIZE, TEXTURE_SIZE);
  return off;
}

const randomBetween = ([lo, hi]) => lo + Math.random() * (hi - lo);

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
    let program = null;
    let buffer = null;
    let texture = null;
    let u = null; // uniform locations
    let raf = 0;
    let lastTime = 0;

    // 'rest' | 'in' (hovering: fading in or fully on) | 'out' (leave flicker)
    let phase = 'rest';
    let level = 0; // fade-in progress, 0..1
    let leaveStart = 0;
    let leaveLevel = 0; // level when the pointer left
    let nextJumpAt = 0;
    let jumpUntil = 0;
    let jumpDir = 1;

    const draw = (amount = 0, jump = 0) => {
      if (!program) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(u.res, canvas.width, canvas.height);
      gl.uniform1f(u.dpr, canvas.width / (canvas.clientWidth || canvas.width));
      // Wrapped so the bars stay precise on a page left open for hours.
      gl.uniform1f(u.time, (performance.now() / 1000) % 10000);
      gl.uniform1f(u.amount, amount);
      gl.uniform1f(u.jump, jump);
      gl.uniform1f(u.seed, Math.random() * 1000);
      gl.uniform1f(u.scanFlicker, Math.random());
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const tick = (now) => {
      const dt = lastTime ? now - lastTime : 16;
      lastTime = now;

      let amount;
      if (phase === 'in') {
        level = Math.min(1, level + dt / FADE_IN_MS);
        amount = level;
      } else {
        // Leaving: flicker on and off, more often off as it ends.
        const t = (now - leaveStart) / LEAVE_MS;
        if (t >= 1) {
          phase = 'rest';
          level = 0;
          raf = 0;
          draw(); // back to the clean photo
          return;
        }
        const on = Math.random() > t;
        const step = Math.floor((now - leaveStart) / LEAVE_FLICKER_MS);
        amount = on || step === 0 ? leaveLevel : 0;
      }

      // A 1 px twitch now and then; the photo sits still between them.
      if (now >= nextJumpAt) {
        jumpUntil = now + JUMP_MS;
        jumpDir = Math.random() < 0.5 ? -1 : 1;
        nextJumpAt = now + randomBetween(JUMP_EVERY_MS);
      }
      const dpr = canvas.width / (canvas.clientWidth || canvas.width);
      const jump = now < jumpUntil ? jumpDir * Math.max(1, Math.round(dpr)) : 0;

      draw(amount, jump);
      raf = requestAnimationFrame(tick);
    };

    const start = () => {
      if (!raf) {
        lastTime = 0;
        raf = requestAnimationFrame(tick);
      }
    };

    // Only mouse and pen hover start the effect; touch does nothing.
    const onEnter = (e) => {
      if (e.pointerType === 'touch' || !program) return;
      if (phase === 'rest') nextJumpAt = performance.now() + randomBetween(JUMP_EVERY_MS);
      // Re-entering during the leave flicker picks up from where it was.
      phase = 'in';
      start();
    };
    const onLeave = (e) => {
      if (e.pointerType === 'touch' || phase !== 'in') return;
      phase = 'out';
      leaveStart = performance.now();
      leaveLevel = level;
      level = 0;
      start();
    };
    wrap.addEventListener('pointerenter', onEnter);
    wrap.addEventListener('pointerleave', onLeave);

    // Keep the drawing buffer at the on-screen size. At rest, redraw the
    // clean photo once; while animating the next frame picks the size up.
    const stopObserving = observeCanvasSize(canvas, () => {
      if (!raf) draw();
    });

    const stopContextLost = onContextLost(canvas, () => {
      cancelAnimationFrame(raf);
      raf = 0;
      program = null;
      setReady(false); // fall back to the plain photo
    });

    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (disposed) return;
      try {
        program = createProgram(gl, VERTEX_SHADER, FRAGMENT_SHADER);
        gl.useProgram(program);

        buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(program, 'aPos');
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

        texture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, texture);
        // Flip so texture y matches gl_FragCoord (up). Colors stay straight
        // (not premultiplied) so the grayscale is exact; the shader
        // premultiplies when it writes the pixel.
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, croppedSquare(img));
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

        u = {
          res: gl.getUniformLocation(program, 'uRes'),
          dpr: gl.getUniformLocation(program, 'uDpr'),
          time: gl.getUniformLocation(program, 'uTime'),
          amount: gl.getUniformLocation(program, 'uAmount'),
          jump: gl.getUniformLocation(program, 'uJump'),
          seed: gl.getUniformLocation(program, 'uSeed'),
          scanFlicker: gl.getUniformLocation(program, 'uScanFlicker'),
        };
        gl.uniform1i(gl.getUniformLocation(program, 'uTex'), 0);
        const bg = getComputedStyle(wrap).backgroundColor.match(/[\d.]+/g)?.map(Number) || [0, 0, 0];
        gl.uniform3f(gl.getUniformLocation(program, 'uBg'), bg[0] / 255, bg[1] / 255, bg[2] / 255);

        fitCanvas(canvas);
        draw();
        setReady(true);
      } catch (err) {
        console.warn('TV static effect disabled:', err);
        program = null;
      }
    };
    img.src = src;

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      stopObserving();
      stopContextLost();
      wrap.removeEventListener('pointerenter', onEnter);
      wrap.removeEventListener('pointerleave', onLeave);
      if (texture) gl.deleteTexture(texture);
      if (buffer) gl.deleteBuffer(buffer);
      if (program) gl.deleteProgram(program);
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
