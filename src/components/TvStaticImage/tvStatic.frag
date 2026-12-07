// Draws the photo in a circle and, as uStrength goes from 0 to 1, layers the
// old-footage look on top: a cool blue tint, rolling bars, scanlines, grain,
// tracking lines, a navy wash matching the page and edges that fade into the page. During a
// glitch (uGlitch > 0) the photo is also torn into horizontal bands that
// slide sideways. Each layer is one short block in main() below.

#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform sampler2D uTex;
uniform vec2 uRes;          // canvas size in device px
uniform float uDpr;         // device px per CSS px
uniform float uTime;        // seconds, wrapped
uniform float uStrength;    // 0 = plain photo, 1 = full effect
uniform float uJump;        // vertical twitch, device px
uniform float uSeed;        // new every frame, for the grain
uniform float uScanFlicker; // scanline darkness this frame, 0..1
uniform vec3 uBg;           // the container's background, behind the photo
uniform float uGlitch;      // 0 = no glitch, 1 = bands slide their full distance
uniform float uGlitchSeed;  // new every glitch step: where the bands are cut

// How strong each layer is at full effect. Tune the look here.
const float TINT_MIX          = 0.45; // share of blue tint over the gray photo
const float BAR_BRIGHTNESS    = 0.07; // added at the center of a rolling bar
const float SCANLINE_MIN      = 0.10; // scanline darkness, lightest frame
const float SCANLINE_MAX      = 0.22; // scanline darkness, darkest frame
const float SCANLINE_GAP_CSS  = 3.0;  // CSS px from one scanline to the next
const float GRAIN_STRENGTH    = 0.14; // grain brightness range, +/- half this
const float GRAIN_CELL_CSS    = 1.5;  // grain cell size in CSS px
const float TRACKING_MIX      = 0.55; // how much a tracking line washes out
const float TRACKING_SPEED_MIN = 0.08; // slowest a tracking line wanders
const float TRACKING_SPEED_MAX = 0.25; // fastest a tracking line wanders
const float TRACKING_WIDTH_MIN = 1.5;  // thinnest tracking line, CSS px
const float TRACKING_WIDTH_MAX = 16.0; // thickest tracking line, CSS px
const float VIGNETTE_MIX      = 0.45; // how much navy covers the whole circle
const float EDGE_FADE_START   = 0.8;  // share of the radius where the edge starts fading out
const float GLITCH_SHIFT      = 0.22; // farthest a band slides, share of the width
const float GLITCH_THICK_CSS  = 26.0; // height of the thick torn bands, CSS px
const float GLITCH_THIN_CSS   = 4.0;  // height of the thin slices, CSS px
const float GLITCH_THICK_ODDS = 0.5;  // share of thick bands that slide
const float GLITCH_THIN_ODDS  = 0.15; // share of thin slices that slide

const vec3 GRAY_WEIGHTS   = vec3(0.2126, 0.7152, 0.0722); // same as CSS grayscale()
const vec3 TINT           = vec3(0.80, 1.00, 1.30);    // cool blue, like the circuit lines
const vec3 TRACKING_COLOR = vec3(0.62, 0.78, 0.92);    // pale blue
const vec3 VIGNETTE_COLOR = vec3(0.012, 0.059, 0.110); // the page's navy, #030f1c

// Hash without sine (Dave Hoskins), stable across GPUs. Returns 0..1.
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

// Smooth random value over time (0..1): eases between a new random value at
// each whole step of t, so whatever follows it wanders up and down at random.
// seed picks a different random path.
float smoothNoise(float t, float seed) {
  float whole = floor(t);
  float f = fract(t);
  f = f * f * (3.0 - 2.0 * f);
  return mix(hash12(vec2(whole, seed)), hash12(vec2(whole + 1.0, seed)), f);
}

// One soft rolling band. y is 0 at the bottom, 1 at the top. dir -1 rolls
// down, +1 rolls up. Wraps so the band leaves one edge and enters the other.
float rollingBar(float y, float period, float offset, float dir, float width) {
  float barY = fract(offset + dir * uTime / period);
  float dist = abs(fract(y - barY + 0.5) - 0.5);
  return exp(-(dist * dist) / (width * width));
}

// One tracking line, like a worn tape: it drifts slowly up and down at random,
// changes thickness, and breaks into noisy segments along its length. seed
// picks its path, its speed and how thick it is, from hairline to wide.
// x and y are in device px. Returns 0..1 coverage.
float trackingLine(float x, float y, float seed) {
  float speed = mix(TRACKING_SPEED_MIN, TRACKING_SPEED_MAX, hash12(vec2(seed, 3.7)));
  float lineY = mix(0.05, 0.95, smoothNoise(uTime * speed, seed)) * uRes.y;
  // Each line gets its own base width, squared so thin lines are more common.
  float base = hash12(vec2(seed, 9.1));
  float baseCss = mix(TRACKING_WIDTH_MIN, TRACKING_WIDTH_MAX, base * base);
  float thickness = baseCss * mix(0.6, 1.4, smoothNoise(uTime * 0.6, seed + 7.0)) * uDpr;
  float dist = abs(y - lineY);
  float coverage = 1.0 - smoothstep(thickness * 0.5, thickness * 0.5 + uDpr, dist);
  // Broken along x into 14 CSS px segments, re-rolled about 20 times a second.
  float segment = hash12(vec2(floor(x / (uDpr * 14.0)), floor(uTime * 20.0) + seed * 13.0));
  return coverage * mix(0.35, 1.0, smoothstep(0.15, 0.4, segment));
}

// How far the row at y (device px) slides sideways during a glitch, in
// device px. Thick bands and thin slices, each cut and moved at random by
// uGlitchSeed; a thin slice that moves wins over the band it sits in.
float glitchShift(float y) {
  float thickH = GLITCH_THICK_CSS * uDpr;
  float thick = floor(y / thickH + hash12(vec2(uGlitchSeed, 1.0)));
  float thin = floor(y / (GLITCH_THIN_CSS * uDpr));
  float shift = 0.0;
  if (hash12(vec2(thick, uGlitchSeed)) < GLITCH_THICK_ODDS)
    shift = hash12(vec2(thick, uGlitchSeed + 3.0)) * 2.0 - 1.0;
  if (hash12(vec2(thin, uGlitchSeed + 17.0)) < GLITCH_THIN_ODDS)
    shift = hash12(vec2(thin, uGlitchSeed + 5.0)) * 2.0 - 1.0;
  // Square it, so most bands slide a little and a few slide far.
  return sign(shift) * shift * shift * GLITCH_SHIFT * uRes.x;
}

void main() {
  vec2 frag = gl_FragCoord.xy; // device px, origin at the bottom left
  vec2 uv = frag / uRes;

  // Circle mask with a one-pixel soft edge, so no square corners show.
  float distFromCenter = length(uv - 0.5) * 2.0; // 0 at center, 1 at the edge
  float edge = 2.0 / uRes.x;
  float alpha = 1.0 - smoothstep(1.0 - edge, 1.0, distFromCenter);
  if (alpha <= 0.0) discard;

  // The photo and every line on it shift together by uJump. The texture is
  // clamped, so the edge row repeats instead of going blank or wrapping.
  float shiftedY = frag.y + uJump;
  // During a glitch, each band of rows slides sideways by its own distance.
  float shiftedX = frag.x;
  if (uGlitch > 0.0) shiftedX -= uGlitch * glitchShift(shiftedY);
  vec4 tex = texture2D(uTex, vec2(shiftedX / uRes.x, shiftedY / uRes.y));

  // Grayscale, to match the plain <img>. The photo has a transparent
  // background, so lay it over the container's background (as the page
  // does) and the effect fills the whole circle.
  vec3 plain = mix(uBg, vec3(dot(tex.rgb, GRAY_WEIGHTS)), tex.a);

  vec3 col = plain;
  if (uStrength > 0.0) {
    // Blue tint.
    float gray = dot(plain, GRAY_WEIGHTS);
    col = mix(col, min(gray * TINT, 1.0), TINT_MIX);

    // Three rolling bars, each with its own period (s), offset, direction
    // and width.
    float y01 = shiftedY / uRes.y;
    float bars = rollingBar(y01, 3.7, 0.10, -1.0, 0.07)
               + rollingBar(y01, 4.3, 0.55,  1.0, 0.05)
               + rollingBar(y01, 4.9, 0.80, -1.0, 0.09);
    col += BAR_BRIGHTNESS * bars;

    // Scanlines, darker or lighter each frame.
    float scan = 0.5 + 0.5 * sin((shiftedY / uDpr) * 6.28318 / SCANLINE_GAP_CSS);
    col *= 1.0 - scan * mix(SCANLINE_MIN, SCANLINE_MAX, uScanFlicker);

    // Grain, in cells a little over a CSS px so it isn't too fine on retina.
    float cell = max(1.0, floor(uDpr * GRAIN_CELL_CSS + 0.5));
    float grain = hash12(floor(frag / cell) + uSeed);
    col += (grain - 0.5) * GRAIN_STRENGTH;

    // Six tracking lines, each wandering on its own random path at its own
    // speed and width. Where one passes, the picture is washed out and noisy,
    // like damaged tape.
    float track = 0.0;
    for (int i = 1; i <= 6; i++) {
      track = max(track, trackingLine(frag.x, shiftedY, float(i)));
    }
    vec3 streak = TRACKING_COLOR * (0.6 + 0.4 * grain);
    col = mix(col, streak, track * TRACKING_MIX);

    // Navy wash, even across the whole circle, so the photo sinks into the page.
    col = mix(col, VIGNETTE_COLOR, VIGNETTE_MIX);

    col = mix(plain, clamp(col, 0.0, 1.0), uStrength);

    // Edges fade to transparent, so the page background shows through.
    float edgeFade = smoothstep(EDGE_FADE_START, 1.0, distFromCenter);
    alpha *= 1.0 - edgeFade * uStrength;
  }

  // Premultiplied alpha.
  gl_FragColor = vec4(col * alpha, alpha);
}
