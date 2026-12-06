// Small WebGL helpers for canvas effects (used by components/TvStaticImage/).

// Compiles one shader. Throws the info log if it fails.
function compileShader(gl, type, source) {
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

// Compiles both shaders and links them. Throws the info log if either step
// fails. The shaders are deleted once linked; the program keeps them alive.
export function createProgram(gl, vsSource, fsSource) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSource);
  let fs;
  try {
    fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSource);
  } catch (err) {
    gl.deleteShader(vs);
    throw err;
  }
  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error(log);
  }
  return program;
}

// Sets the drawing buffer to the canvas's on-screen size (sharp on retina,
// capped at 2x to bound the pixel count). Returns true if the size changed.
export function fitCanvas(canvas) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.round(canvas.clientWidth * dpr);
  const h = Math.round(canvas.clientHeight * dpr);
  if (w && h && (canvas.width !== w || canvas.height !== h)) {
    canvas.width = w;
    canvas.height = h;
    return true;
  }
  return false;
}

// Device px per CSS px of the canvas's drawing buffer, as fitCanvas set it.
export function deviceRatio(canvas) {
  return canvas.width / (canvas.clientWidth || canvas.width);
}

// Keeps the drawing buffer at the canvas's on-screen size and calls onResize
// after each change. Returns a function that stops observing.
export function observeCanvasSize(canvas, onResize) {
  const ro = new ResizeObserver(() => {
    if (fitCanvas(canvas)) onResize();
  });
  ro.observe(canvas);
  return () => ro.disconnect();
}

// Calls handler when the WebGL context is lost (after preventDefault, so the
// browser may restore it). Returns a function that removes the listener.
export function onContextLost(canvas, handler) {
  const listener = (e) => {
    e.preventDefault();
    handler(e);
  };
  canvas.addEventListener('webglcontextlost', listener);
  return () => canvas.removeEventListener('webglcontextlost', listener);
}
