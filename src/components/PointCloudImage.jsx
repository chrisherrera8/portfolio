import React, { useEffect, useRef, useState } from 'react';

// Draws a photo as a cloud of round points with WebGL. Hovering the photo
// (or tapping it on a touch screen) spreads the cloud out to twice its width;
// leaving pulls it back together. While spread, each point floats gently on
// its own slow path. The points are always grayscale.
//
// Performance: the points are sampled from the image once and uploaded to the
// GPU once. Each frame only updates two numbers (how far the cloud has spread,
// and the time for the floating), and the vertex shader moves every point, so
// the CPU does almost nothing per frame. Frames are only drawn while the cloud
// is spread or moving; at rest nothing runs.
//
// If WebGL is missing, the plain <img> stays visible. The <img> is always kept
// (invisible once the cloud is ready) so screen readers still get the alt text.

// Points across the photo's diameter. At rest the photo is drawn with a
// REST_GRID of dots (110 gives ~9.5k in the circle). When it spreads, each of
// those dots breaks apart into the finer FLOAT_GRID dots under it (500 gives
// ~196k), which fly out and float. All the fine dots are always drawn: at rest
// they sit stacked on their parent dot, at its size and shade, so the resting
// photo looks exactly like the coarse grid.
const REST_GRID = 110;
const FLOAT_GRID = 500;
// The canvas is CANVAS_SCALE times the photo's size so the spread cloud fits.
// In clip space (-1..1) the photo's radius is then 1 / CANVAS_SCALE.
const CANVAS_SCALE = 2.2;
const RADIUS = 1 / CANVAS_SCALE;
const SPREAD = 1.5; // 150%
// How far each point floats from its spot while spread, in clip space
// (roughly one gap between neighbouring points).
const FLOAT_AMOUNT = 0.007;
const DURATION_MS = 800;

const VERTEX_SHADER = `
attribute vec2 aPos;       // this dot's place in the fine grid
attribute vec2 aParentPos; // the coarse dot it sits on at rest
attribute float aGray;
attribute float aParentGray;
attribute float aRand;
uniform float uSpread;
uniform float uRestSize;
uniform float uFloatSize;
uniform float uRadius;
uniform float uTime;
uniform float uFloat;
varying vec3 vColor;

void main() {
  // Each point starts a little later the further it is from the center (plus
  // some randomness), so the cloud bursts outward in a wave. The per-point
  // value still reaches exactly 0 and 1 at the ends.
  float delay = 0.25 * (length(aPos) / uRadius) + 0.15 * aRand;
  float s = clamp((uSpread * 1.4) - delay, 0.0, 1.0);
  s = s * s * (3.0 - 2.0 * s);

  // Mid-flight wobble that is zero at rest and at full spread, so the end
  // state is exactly SPREAD times the original layout.
  float angle = aRand * 6.28318;
  vec2 wobble = vec2(cos(angle), sin(angle)) * sin(3.14159 * s) * 0.05 * fract(aRand * 7.0);

  // Floating: each point drifts on its own slow loop (its own speed and
  // phase), faded in with the spread so the resting photo stays still.
  float speed = 0.5 + 0.7 * fract(aRand * 13.0);
  float phase = aRand * 6.28318;
  vec2 drift = vec2(
    sin(uTime * speed + phase),
    cos(uTime * speed * 0.8 + phase * 1.7)
  ) * ${FLOAT_AMOUNT} * uFloat * s;

  vec2 pos = mix(aParentPos, aPos * ${SPREAD.toFixed(1)}, s);
  gl_Position = vec4(pos + wobble + drift, 0.0, 1.0);
  gl_PointSize = mix(uRestSize, uFloatSize, s);

  vColor = vec3(mix(aParentGray, aGray, s));
}
`;

const FRAGMENT_SHADER = `
precision mediump float;
varying vec3 vColor;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  if (dot(c, c) > 0.25) discard;
  gl_FragColor = vec4(vColor, 1.0);
}
`;

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(log);
  }
  return shader;
}

const FLOATS_PER_POINT = 7; // x, y, parentX, parentY, gray, parentGray, rand

// Grayscale of the photo's center-cropped square (like object-fit: cover),
// scaled to size x size. drawImage's downscale averages each cell for us.
// Returns gray (0..1) per cell, or -1 where the cell is transparent.
function grayGrid(img, size) {
  const side = Math.min(img.naturalWidth, img.naturalHeight);
  const sx = (img.naturalWidth - side) / 2;
  const sy = (img.naturalHeight - side) / 2;

  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
  const { data } = ctx.getImageData(0, 0, size, size);

  const gray = new Float32Array(size * size);
  for (let i = 0; i < gray.length; i++) {
    const k = i * 4;
    gray[i] = data[k + 3] < 25
      ? -1
      : (0.299 * data[k] + 0.587 * data[k + 1] + 0.114 * data[k + 2]) / 255;
  }
  return gray;
}

// Cell center in clip space, or null if outside the photo's circle.
function cellPos(i, j, size) {
  const u = (i + 0.5) / size - 0.5; // -0.5..0.5
  const v = (j + 0.5) / size - 0.5;
  if (u * u + v * v > 0.25) return null;
  return [u * 2 * RADIUS, -v * 2 * RADIUS]; // image y goes down, clip y goes up
}

// One point per fine-grid cell, each tied to the coarse cell it falls in.
// Fine cells whose coarse cell isn't drawn are skipped, so the resting photo
// is exactly the coarse grid.
function samplePoints(img) {
  const rest = grayGrid(img, REST_GRID);
  const fine = grayGrid(img, FLOAT_GRID);
  const ratio = REST_GRID / FLOAT_GRID;

  const out = new Float32Array(FLOAT_GRID * FLOAT_GRID * FLOATS_PER_POINT);
  let n = 0;
  for (let j = 0; j < FLOAT_GRID; j++) {
    for (let i = 0; i < FLOAT_GRID; i++) {
      const gray = fine[j * FLOAT_GRID + i];
      if (gray < 0) continue;
      const pos = cellPos(i, j, FLOAT_GRID);
      if (!pos) continue;

      const pi = Math.floor((i + 0.5) * ratio);
      const pj = Math.floor((j + 0.5) * ratio);
      const parentGray = rest[pj * REST_GRID + pi];
      if (parentGray < 0) continue;
      const parentPos = cellPos(pi, pj, REST_GRID);
      if (!parentPos) continue;

      out[n++] = pos[0];
      out[n++] = pos[1];
      out[n++] = parentPos[0];
      out[n++] = parentPos[1];
      out[n++] = gray;
      out[n++] = parentGray;
      out[n++] = Math.random();
    }
  }
  return out.subarray(0, n);
}

const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

const PointCloudImage = ({ src, alt, className = '' }) => {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const gl = canvas.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: true });
    if (!gl) return undefined; // no WebGL: the <img> stays

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let disposed = false;
    let program = null;
    let buffer = null;
    let count = 0;
    let raf = 0;
    let progress = 0; // 0..1, linear in time
    let target = 0;
    let lastTime = 0;
    let uSpread = null;
    let uRestSize = null;
    let uFloatSize = null;
    let uTime = null;

    const draw = () => {
      if (!program) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uSpread, easeInOut(progress));
      // Wrapped so the float stays precise on a page left open for hours.
      gl.uniform1f(uTime, (performance.now() / 1000) % 10000);
      // At rest the points just touch their neighbours, so the photo reads as
      // a solid dotted image; spread out, gaps open between them.
      const diameter = RADIUS * canvas.width; // photo's diameter in device px
      gl.uniform1f(uRestSize, Math.max(1, (diameter / REST_GRID) * 0.95));
      gl.uniform1f(uFloatSize, Math.max(1, (diameter / FLOAT_GRID) * 0.95));
      gl.drawArrays(gl.POINTS, 0, count);
    };

    const tick = (now) => {
      const dt = lastTime ? now - lastTime : 16;
      lastTime = now;
      const step = dt / DURATION_MS;
      progress = target > progress ? Math.min(target, progress + step) : Math.max(target, progress - step);
      draw();
      // Keep going while spread, so the points keep floating; stop once the
      // cloud is fully back together.
      raf = progress === 0 && target === 0 ? 0 : requestAnimationFrame(tick);
    };

    const setTarget = (t) => {
      target = t;
      if (reduceMotion) {
        progress = t;
        draw();
        return;
      }
      if (!raf && (target === 1 || progress !== 0)) {
        lastTime = 0;
        raf = requestAnimationFrame(tick);
      }
    };

    // Mouse and pen: hover. Touch: tap toggles, since touch has no hover
    // (and fires enter/leave around every tap).
    const onEnter = (e) => e.pointerType !== 'touch' && setTarget(1);
    const onLeave = (e) => e.pointerType !== 'touch' && setTarget(0);
    let lastPointer = 'mouse';
    const onDown = (e) => { lastPointer = e.pointerType; };
    const onClick = () => lastPointer === 'touch' && setTarget(target ? 0 : 1);
    wrap.addEventListener('pointerenter', onEnter);
    wrap.addEventListener('pointerleave', onLeave);
    wrap.addEventListener('pointerdown', onDown);
    wrap.addEventListener('click', onClick);

    // Keep the drawing buffer at the canvas's on-screen size (sharp on retina,
    // capped at 2x to bound the pixel count).
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(canvas.clientWidth * dpr);
      const h = Math.round(canvas.clientHeight * dpr);
      if (w && h && (canvas.width !== w || canvas.height !== h)) {
        canvas.width = w;
        canvas.height = h;
        draw();
      }
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const onContextLost = (e) => {
      e.preventDefault();
      cancelAnimationFrame(raf);
      raf = 0;
      program = null;
      setReady(false); // fall back to the plain photo
    };
    canvas.addEventListener('webglcontextlost', onContextLost);

    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (disposed) return;
      try {
        const points = samplePoints(img);
        count = points.length / FLOATS_PER_POINT;

        const vs = compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
        const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
        program = gl.createProgram();
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
          throw new Error(gl.getProgramInfoLog(program));
        }
        gl.useProgram(program);

        buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
        const stride = FLOATS_PER_POINT * 4;
        const attr = (name, size, offset) => {
          const loc = gl.getAttribLocation(program, name);
          gl.enableVertexAttribArray(loc);
          gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride, offset * 4);
        };
        attr('aPos', 2, 0);
        attr('aParentPos', 2, 2);
        attr('aGray', 1, 4);
        attr('aParentGray', 1, 5);
        attr('aRand', 1, 6);

        uSpread = gl.getUniformLocation(program, 'uSpread');
        uRestSize = gl.getUniformLocation(program, 'uRestSize');
        uFloatSize = gl.getUniformLocation(program, 'uFloatSize');
        uTime = gl.getUniformLocation(program, 'uTime');
        // No floating for people who ask for reduced motion.
        gl.uniform1f(gl.getUniformLocation(program, 'uFloat'), reduceMotion ? 0 : 1);
        gl.uniform1f(gl.getUniformLocation(program, 'uRadius'), RADIUS);

        resize();
        draw();
        setReady(true);
      } catch (err) {
        console.warn('Point cloud disabled:', err);
        program = null;
      }
    };
    img.src = src;

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      wrap.removeEventListener('pointerenter', onEnter);
      wrap.removeEventListener('pointerleave', onLeave);
      wrap.removeEventListener('pointerdown', onDown);
      wrap.removeEventListener('click', onClick);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      if (buffer) gl.deleteBuffer(buffer);
      if (program) gl.deleteProgram(program);
    };
  }, [src]);

  return (
    <div ref={wrapRef} className={`${className} point-cloud${ready ? ' is-ready' : ''}`}>
      <img src={src} alt={alt} />
      <canvas ref={canvasRef} aria-hidden="true" />
    </div>
  );
};

export default PointCloudImage;
