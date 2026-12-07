import { createProgram, deviceRatio } from '../../lib/webgl';
import VERTEX_SHADER from './tvStatic.vert?raw';
import FRAGMENT_SHADER from './tvStatic.frag?raw';

const TEXTURE_SIZE = 1024; // the photo's center square, power of two for mipmaps

// The photo's centered square (like object-fit: cover), scaled to a
// power-of-two canvas so it can be mipmapped and stay smooth when shrunk.
function croppedSquare(img) {
  const side = Math.min(img.naturalWidth, img.naturalHeight);
  const sx = (img.naturalWidth - side) / 2;
  const sy = (img.naturalHeight - side) / 2;
  const square = document.createElement('canvas');
  square.width = TEXTURE_SIZE;
  square.height = TEXTURE_SIZE;
  square.getContext('2d').drawImage(img, sx, sy, side, side, 0, 0, TEXTURE_SIZE, TEXTURE_SIZE);
  return square;
}

// Uploads the shaders, a full-canvas square and the photo to the GPU.
// bgColor is [r, g, b] in 0..255, drawn behind the photo's transparent parts.
// Returns { draw(strength, jump, glitch, glitchSeed), dispose() }. Throws if WebGL setup fails.
export function createRenderer(gl, img, bgColor) {
  const { canvas } = gl;
  const program = createProgram(gl, VERTEX_SHADER, FRAGMENT_SHADER);
  gl.useProgram(program);

  // Two triangles covering the canvas, as a strip.
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const posLoc = gl.getAttribLocation(program, 'aPos');
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  // Flip so texture y matches gl_FragCoord (up). Colors stay straight (not
  // premultiplied) so the grayscale is exact; the shader premultiplies when it
  // writes the pixel.
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, croppedSquare(img));
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const uniform = (name) => gl.getUniformLocation(program, name);
  const uniforms = {
    res: uniform('uRes'),
    dpr: uniform('uDpr'),
    time: uniform('uTime'),
    strength: uniform('uStrength'),
    jump: uniform('uJump'),
    seed: uniform('uSeed'),
    scanFlicker: uniform('uScanFlicker'),
    glitch: uniform('uGlitch'),
    glitchSeed: uniform('uGlitchSeed'),
  };
  // These never change.
  gl.uniform1i(uniform('uTex'), 0);
  gl.uniform3f(uniform('uBg'), bgColor[0] / 255, bgColor[1] / 255, bgColor[2] / 255);

  // Draws one frame. strength 0 is the plain photo; jump is in device px;
  // glitch 0..1 is how far the torn bands slide, glitchSeed where they're cut.
  const draw = (strength = 0, jump = 0, glitch = 0, glitchSeed = 0) => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(uniforms.res, canvas.width, canvas.height);
    gl.uniform1f(uniforms.dpr, deviceRatio(canvas));
    // Wrapped so the bars stay precise on a page left open for hours.
    gl.uniform1f(uniforms.time, (performance.now() / 1000) % 10000);
    gl.uniform1f(uniforms.strength, strength);
    gl.uniform1f(uniforms.jump, jump);
    gl.uniform1f(uniforms.seed, Math.random() * 1000);
    gl.uniform1f(uniforms.scanFlicker, Math.random());
    gl.uniform1f(uniforms.glitch, glitch);
    gl.uniform1f(uniforms.glitchSeed, glitchSeed);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  const dispose = () => {
    gl.deleteTexture(texture);
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
  };

  return { draw, dispose };
}
