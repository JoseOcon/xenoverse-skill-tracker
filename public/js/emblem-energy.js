/*
 * The energy of the emblems (beams, plasma, fire…), painted by the graphics card.
 * Each shape is a small GLSL function: for a point p (from -1 to 1, y up) and a time t
 * it returns how hot that point is; heat() turns that into the colors of the palette.
 * Only one WebGL canvas exists; emblems.js places it in the medallion.
 */
'use strict';

const GLSL_COMMON = `
precision highp float;
uniform vec2 size;
uniform float t, s;                 // seconds, and a number that varies details
uniform vec3 color, light, deep, color2, light2, deep2;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float hash(float n) { return hash(vec2(n, n * 1.7 + 3.1)); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0., a = .5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= .5; }
  return v;
}
mat2 rot(float a) { float c = cos(a), n = sin(a); return mat2(c, n, -n, c); }
float sq(float x) { return x * x; }
float easeOut(float x) { return 1. - pow(1. - clamp(x, 0., 1.), 3.); }

/* Sparks that fly out from the center (or fall into it, with speed < 0) */
float sparks(vec2 p, float speed, float reach) {
  float v = 0.;
  for (int i = 0; i < 12; i++) {
    float n = float(i) + s * 7.;
    float phase = fract(t * speed * (.7 + .6 * hash(n)) + hash(n + 40.));
    vec2 q = rot(-6.283 * hash(n + 80.)) * p - vec2(mix(.15, reach, phase), 0.);
    v += exp(-q.x * q.x * 260. - q.y * q.y * 3800.) * sin(phase * 3.14);
  }
  return v;
}
/* Lightning that jumps to another place several times per second */
float bolts(vec2 p, float from, float to) {
  float r = length(p), v = 0.;
  for (int i = 0; i < 3; i++) {
    float beat = floor(t * 7. + float(i) * .37);
    float key = beat * 1.3 + float(i) * 17. + s;
    vec2 q = rot(-6.283 * hash(key)) * p;
    float bend = (noise(vec2(q.x * 9., key)) - .5) * .28 + (noise(vec2(q.x * 26., key)) - .5) * .09;
    v += step(0., q.x) * .007 / (abs(q.y + bend) + .006) * smoothstep(from, from + .06, r) * smoothstep(to, to - .15, r) * step(.35, hash(key + 9.));
  }
  return v;
}
/* Explosion; age goes from 0 to 1 */
float burst(vec2 p, float age, float key) {
  float r = length(p), grow = 1. - exp(-age * 11.), fade = 1. - smoothstep(.6, 1., age);
  vec2 dir = p / max(r, .001);
  float spikes = pow(noise(dir * 3.2 + key), 1.6) + .55 * pow(noise(dir * 9. + key * 2.), 3.);
  float reach = grow * (.2 + 1.05 * spikes);
  float fire = fbm(p * 4. - dir * t * 1.6 + key);
  float v = smoothstep(reach, reach * .1, r) * (.55 + 1.05 * fire);
  v += 1.3 * exp(-r * r * 22. / max(grow, .05));
  float wave = easeOut(age * 1.7);
  v += .55 * (1. - wave) * exp(-sq((r - wave * 1.15) * 16.));
  return v * fade;
}
`;

const GLSL_SHAPES = {
  /* Charges at the origin, then a stream with a big front */
  beam: `
    p = rot(-.72 + s * .07) * p + vec2(.06, 0.);
    float c = fract(t / 3.6);
    float fire = easeOut((c - .2) / .1), end = 1. - smoothstep(.86, .98, c);
    float front = mix(-.8, .4, fire), on = step(.2, c) * end;
    float y = p.y + (fbm(vec2(p.x * 3. - t * 7., p.y * 3. + s)) - .5) * .13;
    float w = (.25 + .02 * sin(p.x * 12. - t * 26.)) * mix(.3, 1., end);
    float along = smoothstep(-.98, -.62, p.x) * smoothstep(front + .1, front - .1, p.x);
    float v = along * (1.25 * exp(-sq(y / w) * 2.2) + .45 * exp(-abs(y) / w * 1.3));
    v += along * .9 * pow(noise(vec2(p.x * 2.2 - t * 11., y * 17.)), 3.) * exp(-sq(y / w));
    vec2 q = (p - vec2(front, 0.)) * vec2(p.x > front ? 1.12 : .8, 1.);
    float r = length(q), a = fbm(q * 4. - vec2(t * 5., 0.));
    float swirl = fbm(q * 5. + fbm(q * 4. - t) * 2. - vec2(t * 4., 0.));
    float ball = smoothstep(.45, .4, r) * (.5 + 1.1 * swirl * swirl * 1.8 + .55 * smoothstep(.22, .43, r) + 1.1 * exp(-sq(length(q + vec2(.1, 0.)) / .2)));
    v = max(v, ball);
    v = max(v, step(.4, r) * .85 * exp(-(r - .4) * 6.5) * (.55 + a));
    v += .5 * exp(-sq((r - .56 - .06 * a) * 22.)) * smoothstep(-.05, .3, q.x);
    v *= on;
    vec2 o = p + vec2(.76, 0.);
    float charge = smoothstep(0., .18, c) * end;
    v += charge * (1.2 * exp(-dot(o, o) * 60.) + .0045 / (abs(o.x * o.y) * 14. + .006) * exp(-dot(o, o) * 14.));
    v += (1. - step(.2, c)) * charge * .8 * sparks(o * 1.3, -1.2, .8);
    return v + on * .5 * sparks(p - vec2(front, 0.), 1.1, .95);`,

  /* Ball of plasma with corona, lightning and energy falling into it */
  orb: `
    float r = length(p), R = .53 + .015 * sin(t * 4.);
    float z = sqrt(max(0., 1. - sq(r / R)));
    vec2 n = p / R / (1. + z), dir = p / max(r, .001);
    float warp = fbm(n * 3. + vec2(-t * .35, t * .2) + s);
    float plasma = fbm(n * 4.2 + warp * 2.2 + vec2(t * .3, -t * .45));
    float inside = smoothstep(R + .008, R - .02, r);
    float v = inside * (.34 + 1.05 * sq(plasma) * 2. + .75 * pow(1. - z, 2.2) + .75 * exp(-dot(p - vec2(-.15, .17), p - vec2(-.15, .17)) * 11.));
    float corona = fbm(dir * 2.6 + vec2(r * 2.5 - t * 1.4, s));
    v += (1. - inside) * exp(-(r - R) * 7.) * (.35 + 1.05 * corona);
    vec2 e = rot(.5 + s) * p; e.y *= 3.1;
    float turn = atan(e.y, e.x) - t * 3.;
    v += .7 * exp(-sq((length(e) - .86) * 17.)) * (.25 + .75 * sq(.5 + .5 * cos(turn))) * (e.y > 0. ? 1. - inside : 1.);
    return v + bolts(p, R * .55, .98) * .8 + .75 * sparks(p, -.55, 1.15);`,

  /* A rain of blasts */
  volley: `
    p = rot(-.7) * p;
    float v = 0.;
    for (int i = 0; i < 9; i++) {
      float n = float(i) + s * 5.;
      float phase = fract(t * .62 + hash(n) * .35 + float(i) * .377);
      float z = .115 + .06 * hash(n + 9.);
      vec2 q = p - vec2(mix(-1.5, 1.6, phase), (mod(float(i) * 4., 9.) - 4.) * .2 + (hash(n + 20.) - .5) * .12);
      float back = max(-q.x, 0.);
      float w = z * mix(1., .25, clamp(back / 1., 0., 1.));
      v += 1.5 * exp(-dot(q, q) / (z * z) * 1.1) + .28 * exp(-length(q) / z * .75);
      v += step(q.x, 0.) * .85 * exp(-back * 2.4) * exp(-sq(q.y / w) * 1.6) * (.65 + .7 * noise(vec2(p.x * 7. - t * 9., n)));
    }
    return v;`,

  impact: `
    float v = burst(p, fract(t / 2.4), s * 3.);
    return v + .8 * sparks(p, .9, 1.15) + .15 * exp(-length(p) * 2.);`,

  /* Behind the fist: speed lines and the explosion when it lands */
  fist: `
    float r = length(p), a = atan(p.y, p.x), c = fract(t / 2.4);
    float lines = pow(noise(vec2(a * 9., t * 3. + s)), 4.) * smoothstep(.45, 1., r) * 1.25;
    float v = c > .2 ? burst(p * .9, (c - .2) / .8, s * 3. + 1.) : 0.;
    return v + lines * (c > .2 ? .35 : 1.) + .5 * sparks(p, 1., 1.2) + .25 * exp(-r * 2.);`,

  combo: `
    float v = .12 * exp(-length(p) * 1.6);
    for (int i = 0; i < 3; i++) {
      float a = float(i) * 2.2 + s * 1.3;
      vec2 at = .46 * vec2(cos(a), sin(a));
      v = max(v, burst((p - at) * 1.75, fract(t / 1.8 - float(i) * .13), float(i) * 5. + s));
    }
    return v + .7 * sparks(p, 1.1, 1.15);`,

  /* A body of fire flying up; the tail stays behind */
  rush: `
    p = rot(-.62 - s * .06) * p;
    p.x += .04 * sin(t * 5.);
    float back = .74 - p.x;
    float swirl = fbm(vec2(p.x * 2.4 + t * 5.5, p.y * 3.6 + s)) - .47;
    float y = p.y + swirl * clamp(back, 0., 1.6) * .8;
    float w = .82 * pow(clamp(back, 0., 2.), .55) * (1. - clamp(back / 2.1, 0., 1.) * .75);
    float v = step(0., back) * smoothstep(w, w * .05, abs(y)) * (1.95 - back * .78);
    v *= .72 + .7 * fbm(vec2(p.x * 4. + t * 9., p.y * 7.));
    float bow = length((p - vec2(.02, 0.)) * vec2(1., .92));
    v += .75 * exp(-sq((bow - .84) * 17.)) * smoothstep(.15, .6, p.x);
    return v + .55 * pow(noise(vec2(p.x * 1.4 + t * 7., p.y * 15.)), 5.) * smoothstep(.2, .7, abs(p.y));`,

  /* A leg sweep drawn as a crescent, and the hit where it ends */
  kick: `
    float c = fract(t / 2.4), fade = 1. - smoothstep(.62, .95, c);
    vec2 q = p - vec2(.22, -.52);
    float r = length(q), a = atan(q.y, q.x), head = mix(3.5, 1.0, easeOut(c / .24));
    float behind = a - head;
    float w = .2 * smoothstep(2.35, .5, behind) * smoothstep(-.03, .25, behind) + .001;
    float edge = r - .98 + .1 * sq(behind - .6);
    float v = step(0., behind) * (1.5 * exp(-sq(edge / w) * 1.6) + .42 * exp(-abs(edge) * 7.) * smoothstep(2.4, .2, behind));
    v += smoothstep(.1, .5, behind) * smoothstep(2.2, .5, behind) * .9 * pow(noise(vec2(r * 22., a * 1.5 + t)), 4.) * smoothstep(.42, .85, r) * step(r, 1.);
    v *= fade;
    vec2 hit = vec2(.22 + .92 * cos(1.0), -.52 + .92 * sin(1.0));
    if (c > .17) v += burst((p - hit) * 1.7, (c - .17) / .83, s + 2.);
    return v + .5 * sparks(p - hit, 1., 1.3);`,

  /* Cuts of light that cross one after another */
  blade: `
    float c = fract(t / 2.4), v = .14 * exp(-length(p) * 1.8);
    float tilt = .5 + s * .08;
    for (int i = 0; i < 3; i++) {
      float n = float(i) - 1., k = c - float(i) * .07;
      vec2 q = rot(tilt + n * .1) * p - vec2(n * .36, 0.);
      float lens = max(0., 1. - sq(q.y / (.98 - .12 * abs(n))));
      float shown = smoothstep(-.12, .02, q.y - mix(1.1, -1.1, easeOut(k / .13)));
      float left = 1. - smoothstep(.45, .8, k);
      float d = abs(q.x + .13 * q.y * q.y - .05), w = .085 * lens * mix(.15, 1., left) + .0005;
      v += step(0., k) * shown * left * lens * (1.7 * exp(-sq(d / w)) + .5 * exp(-d * 11.) * (.6 + .7 * fbm(q * vec2(7., 3.) - vec2(0., t * 3.))));
    }
    return v + .85 * sparks(p, .9, 1.15);`,

  /* Two energies chasing each other; the second one has its own color */
  dual: `
    p *= .94;
    float r = length(p), a = atan(p.y, p.x), v = 0.;
    for (int k = 0; k < 2; k++) {
      float th = t * 2.3 + s + float(k) * 3.14159;
      vec2 at = .46 * vec2(cos(th), sin(th));
      float back = mod(th - a, 6.28318), d = length(p - at);
      float lane = r - .46 - .12 * back * .35 + (fbm(p * 4. + t) - .5) * .1 * back;
      float w = .21 * smoothstep(3.3, 0., back) + .001;
      float trail = 1.15 * exp(-sq(lane / w) * 1.7) * smoothstep(3.3, .2, back) * (.6 + .75 * fbm(vec2(back * 3. - t * 2., r * 9.)));
      float e = max(trail, 1.8 * exp(-sq(d / .19)) + .5 * exp(-d * 4.6));
      if (k == 0) v = e; else other = e;
    }
    return v + .4 * exp(-r * r * 18.) + .5 * sparks(p, .7, 1.1);`,

  /* Flashes that move ahead, leaving afterimages */
  evasive: `
    float v = .1 * exp(-length(p) * 1.5);
    float c = fract(t / 1.7), jump = easeOut(c / .3);
    for (int k = 0; k < 4; k++) {
      float n = float(k);
      float x0 = mix(-.5, .5, jump) - n * .3 * mix(1.6, 1., jump);
      float d = abs(p.x - x0 + abs(p.y) * .78) - .1 * (1. - n * .14);
      float tip = smoothstep(.62, .52, abs(p.y));
      float power = (k == 0 ? 1.25 : .62 - n * .13) * (1. - smoothstep(.8 - n * .08, 1., c));
      v += power * tip * (smoothstep(.03, -.05, d) + .45 * exp(-max(d, 0.) * 10.));
    }
    v += .8 * pow(noise(vec2(p.x * 1.1 - t * 6., p.y * 17. + s)), 5.) * smoothstep(.6, -.6, p.x);
    return v + .3 * sparks(p, .8, 1.2);`,

  /* Behind the shield: light that rises */
  support: `
    float r = length(p);
    float v = .5 * exp(-sq(r / .75) * 1.5) + .16 * smoothstep(.95, .7, abs(p.x)) * fbm(vec2(p.x * 7., p.y * 1.2 - t * 1.8));
    float wave = fract(t / 2.2);
    v += .6 * (1. - wave) * exp(-sq((r - .5 - wave * .6) * 15.));
    for (int i = 0; i < 12; i++) {
      float n = float(i) + s, up = fract(t * (.25 + .3 * hash(n)) + hash(n + 5.));
      vec2 q = p - vec2((hash(n + 11.) - .5) * 1.8, mix(-1.1, 1.1, up));
      v += exp(-q.x * q.x * 1700. - q.y * q.y * 150.) * sin(up * 3.14);
    }
    return v;`,

  /* Aura: fire that burns upward around the warrior */
  awoken: `
    float up = p.y + 1.;
    float lick = fbm(vec2(p.x * 2.8 + s, p.y * 1.9 - t * 2.9));
    float fine = fbm(vec2(p.x * 6., p.y * 4. - t * 5.));
    float w = .95 * smoothstep(2.15, .5, up) * smoothstep(-.25, .45, up) + .02;
    float d = abs(p.x) / w + (lick - .45) * 1.5 * smoothstep(0., 1.4, up);
    float v = smoothstep(1.12, .1, d) * (1.05 + .55 * fine) * smoothstep(2.1, 1.3, up + lick * .5);
    v += .3 * exp(-sq(length(p * vec2(1., .8)) / .8));
    for (int i = 0; i < 10; i++) {
      float n = float(i) + s, h = fract(t * (.5 + .4 * hash(n)) + hash(n + 5.));
      vec2 q = p - vec2((hash(n + 11.) - .5) * 1.5 + .06 * sin(h * 9. + n), mix(-.8, 1.1, h));
      v += 1.1 * exp(-q.x * q.x * 1500. - q.y * q.y * 420.) * sin(h * 3.14);
    }
    return v + bolts(p, .35, .95) * .45;`,
};

const energySource = (shape) => `${GLSL_COMMON}
float other = 0.;
float energy(vec2 p) {${GLSL_SHAPES[shape]}
}
vec4 heat(float v, vec3 c, vec3 l, vec3 d) {
  vec3 x = mix(d * .8, c, smoothstep(.12, .5, v));
  x = mix(x, l, smoothstep(.6, 1.15, v));
  x = mix(x, vec3(1), smoothstep(1.05, 1.65, v));
  float alpha = smoothstep(.02, .5, v);
  return vec4(x * alpha, alpha);
}
void main() {
  vec2 p = gl_FragCoord.xy / size * 2. - 1.;
  float v = energy(p);
  vec4 a = heat(v, color, light, deep), b = heat(other, color2, light2, deep2);
  gl_FragColor = other > v ? b + a * (1. - b.a) : a + b * (1. - a.a);
}`;

const toRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

/* energyContext() returns null when the browser has no WebGL. */
let energyGl = null;
let energyPrograms = {};

function energyContext() {
  if (energyGl && !energyGl.isContextLost()) return energyGl;
  energyPrograms = {};
  energyGl = document.createElement('canvas').getContext('webgl', { alpha: true, antialias: false });
  if (!energyGl) return null;
  energyGl.bindBuffer(energyGl.ARRAY_BUFFER, energyGl.createBuffer());
  energyGl.bufferData(energyGl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), energyGl.STATIC_DRAW);
  energyGl.enableVertexAttribArray(0);
  energyGl.vertexAttribPointer(0, 2, energyGl.FLOAT, false, 0, 0);
  return energyGl;
}

/** Starts preparing a shape the first time it is needed. The browser does it in the background. */
function energyProgram(gl, shape) {
  if (energyPrograms[shape]) return energyPrograms[shape];
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, 'attribute vec2 at; void main() { gl_Position = vec4(at, 0, 1); }'],
    [gl.FRAGMENT_SHADER, energySource(shape)],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.bindAttribLocation(program, 0, 'at');
  gl.linkProgram(program);
  return (energyPrograms[shape] = program);
}

/** Has the browser finished preparing it? Asking anything else would freeze the page meanwhile. */
function isEnergyReady(shape) {
  const gl = energyContext();
  const program = energyProgram(gl, shape);
  const parallel = gl.getExtension('KHR_parallel_shader_compile');
  return !parallel || gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR);
}

/** Paints one moment on the shared canvas. */
function paintEnergy({ shape, palette, variant }, pixels, time) {
  const gl = energyContext();
  const program = energyProgram(gl, shape);
  if (gl.canvas.width !== pixels) gl.canvas.width = gl.canvas.height = pixels;
  const at = (name) => gl.getUniformLocation(program, name);
  gl.viewport(0, 0, pixels, pixels);
  gl.useProgram(program);
  gl.uniform2f(at('size'), pixels, pixels);
  gl.uniform1f(at('t'), time);
  gl.uniform1f(at('s'), variant);
  const colors = [...PALETTES[palette], ...SECOND_ENERGY];
  ['color', 'light', 'deep', 'color2', 'light2', 'deep2'].forEach((name, i) => gl.uniform3fv(at(name), toRgb(colors[i])));
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
