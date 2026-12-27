// The night city outside the window. Drawing only: it is told how full each goal is and never touches the data.
// One canvas stays behind the whole app; changing tabs flies the camera to another part of town.

const calm = matchMedia('(prefers-reduced-motion: reduce)');
let allowed = true;
export const setMotion = (on) => { allowed = on; wake(); };
export const moving = () => allowed && !calm.matches;
export const FLOORS = 60;

// ---------- small maths ----------
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
let seed = 11;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

// ---------- the town. Every vertex: position, normal, wall coordinates (along, up), seed, kind ----------
const out = [];
const face = (a, b, c, d, n, uv, s, k) => { for (const [p, t] of [[a, uv[0]], [b, uv[1]], [c, uv[2]], [a, uv[0]], [c, uv[2]], [d, uv[3]]]) out.push(...p, ...n, ...t, s, k); };

// Walls between rings of the same number of corners, from the ground up. `rings` = [y, [[x, z], ...]].
function tower(cx, cz, rings, s, k) {
  for (let r = 0; r < rings.length - 1; r++) {
    const [y0, A] = rings[r], [y1, B] = rings[r + 1];
    let along = 0;
    for (let i = 0; i < A.length; i++) {
      const j = (i + 1) % A.length, a = [cx + A[i][0], y0, cz + A[i][1]], b = [cx + A[j][0], y0, cz + A[j][1]], c = [cx + B[j][0], y1, cz + B[j][1]], d = [cx + B[i][0], y1, cz + B[i][1]];
      const w = Math.hypot(b[0] - a[0], b[2] - a[2]);
      if (y1 - y0 <= 0.02) face(a, b, c, d, [0, 1, 0], [[0, 0], [0, 0], [0, 0], [0, 0]], s, 1); else face(a, b, c, d, unit(cross(sub(d, a), sub(b, a))), [[along, y0], [along + w, y0], [along + w, y1], [along, y1]], s, k);
      along += w + 0.37;
    }
  }
  const [y, R] = rings[rings.length - 1];
  for (let i = 1; i < R.length - 1; i++) { const p = (q) => [cx + q[0], y, cz + q[1]]; face(p(R[0]), p(R[i]), p(R[i + 1]), p(R[i + 1]), [0, 1, 0], [[0, 0], [0, 0], [0, 0], [0, 0]], s, 1); }
}
const box = (w, d) => [[-w, d], [w, d], [w, -d], [-w, -d]];
const cut = (w, d, c) => [[-w + c, d], [w - c, d], [w, d - c], [w, -d + c], [w - c, -d], [-w + c, -d], [-w, -d + c], [-w, d - c]];
const mast = (x, z, y, h) => tower(x, z, [[y, box(0.07, 0.07)], [y + h, box(0.03, 0.03)]], (y + h) / 100, 2);

// Three towers of our own for the goals. Heights are part of the picture; progress is always shown in floors.
export const SITES = [{ x: 0, z: 0, h: 27 }, { x: 7.6, z: -5.4, h: 22 }, { x: -7.4, z: -7.2, h: 18.5 }];
const PITCH = 4.6;
function build() {
  const [a, b, c] = SITES;
  // One: chamfered shaft that draws in twice, with a blade of a crown.
  tower(a.x, a.z, [[0, cut(2.0, 2.0, 0.5)], [15, cut(1.86, 1.86, 0.55)], [15, cut(1.62, 1.62, 0.5)], [22.5, cut(1.5, 1.5, 0.5)], [22.5, cut(1.24, 1.24, 0.4)], [a.h, cut(1.12, 1.12, 0.4)]], 0.31, 10);
  tower(a.x, a.z, [[a.h, cut(0.7, 0.7, 0.2)], [a.h + 1.6, cut(0.5, 0.5, 0.15)]], 0.2, 1); mast(a.x, a.z, a.h + 1.6, 4.2);
  // Two: a slab whose corners turn a little on the way up.
  tower(b.x, b.z, Array.from({ length: 12 }, (_, i) => { const t = i / 11, q = t * 0.62, s = lerp(1.78, 1.3, t); return [b.h * t, cut(s, s, 0.62).map(([x, z]) => [x * Math.cos(q) - z * Math.sin(q), x * Math.sin(q) + z * Math.cos(q)])]; }), 0.63, 11);
  mast(b.x + 0.5, b.z, b.h, 2.2);
  // Three: stacked blocks, each set back from the last.
  tower(c.x, c.z, [[0, box(2.0, 1.7)], [7, box(2.0, 1.7)], [7, box(1.6, 1.4)], [13, box(1.6, 1.4)], [13, box(1.15, 1.05)], [c.h, box(1.15, 1.05)]], 0.82, 12);
  mast(c.x, c.z, c.h, 1.6);

  for (let gx = -15; gx <= 15; gx++) for (let gz = -17; gz <= 7; gz++) {
    const x = (gx + 0.5) * PITCH, z = (gz + 0.5) * PITCH, far = Math.hypot(x, z + 6);
    if (SITES.some((q) => Math.abs(q.x - x) < 3.9 && Math.abs(q.z - z) < 3.9)) continue;
    if (z > 12 && Math.abs(x) < 9) continue; // keep the view from the office open
    if (rnd() < 0.10) continue;
    const core = Math.exp(-((far / 26) ** 2)), h = 1.6 + rnd() * 3.2 + core * (3 + rnd() ** 2 * 11), w = 1.0 + rnd() * 0.72, d = 1.0 + rnd() * 0.72, s = rnd();
    const ox = (1.72 - w) * (rnd() - 0.5), oz = (1.72 - d) * (rnd() - 0.5), k = h > 6 && rnd() < 0.55;
    if (k) { const y = h * (0.55 + rnd() * 0.25), q = 0.62 + rnd() * 0.2; tower(x + ox, z + oz, [[0, box(w, d)], [y, box(w, d)], [y, box(w * q, d * q)], [h, box(w * q, d * q)]], s, 0); } else tower(x + ox, z + oz, [[0, rnd() < 0.3 ? cut(w, d, 0.4) : box(w, d)], [h, rnd() < 0.3 ? box(w, d) : box(w, d)]].map((r, i, l) => (i ? [r[0], l[0][1]] : r)), s, 0);
    if (h > 10) mast(x + ox, z + oz, h, 1 + rnd() * 1.6);
  }
  const g = 120; face([-g, 0, g], [g, 0, g], [g, 0, -g], [-g, 0, -g], [0, 1, 0], [[-g, g], [g, g], [g, -g], [-g, -g]], 0, 3);
  return new Float32Array(out);
}

// ---------- shaders ----------
const HAZE = `
vec3 haze(float up){ vec3 c = mix(vec3(.105,.115,.205), vec3(.012,.024,.062), smoothstep(-.02,.46,up)); return c + vec3(.30,.135,.045)*exp(-max(up,0.)*11.); }
float h1(vec3 p){ p = fract(p*vec3(.1031,.1130,.0973)); p += dot(p,p.yzx+33.33); return fract((p.x+p.y)*p.z); }`;
const VERT = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec2 t; layout(location=3) in vec2 a;
uniform mat4 cam; out vec3 W, N; out vec2 T; flat out vec2 A;
void main(){ W=p; N=n; T=t; A=a; gl_Position=cam*vec4(p,1.); }`;
const FRAG = `#version 300 es
precision highp float;
in vec3 W, N; in vec2 T; flat in vec2 A; out vec4 o;
uniform vec3 eye, goal, tall; uniform float time, focus;
${HAZE}
void main(){
  vec3 V = W-eye; float dist = length(V); V /= dist; vec3 n = normalize(N); float rim = 1.-abs(dot(n,V)); vec3 c;
  int kind = int(A.y+.5);
  if (kind == 3) {                                                   // streets and their traffic
    vec2 g = W.xz/${PITCH.toFixed(1)}, f = abs(fract(g)-.5)*2.; vec2 r = smoothstep(.80,.86,f); float road = max(r.x,r.y);
    c = vec3(.012,.014,.020) + road*vec3(.16,.085,.034);
    for (int i=0;i<2;i++) {
      vec2 q = i==0 ? g : g.yx; float side = fract(q.x)-.5 > 0. ? 1. : -1., lane = smoothstep(.028,.0,abs(abs(fract(q.x+.5)-.5)-.055));
      float s = (fract(q.x+.5) > .5 ? 1. : -1.), along = q.y*5. + s*time*.55 + floor(q.x+.5)*7.3, id = floor(along);
      float car = step(.42, h1(vec3(id, floor(q.x+.5), 3.))) * smoothstep(.5,.0,abs(fract(along)-.5));
      c += lane*car*(s > 0. ? vec3(1.3,1.05,.72) : vec3(1.2,.16,.08))*1.5;
    }
  } else if (kind == 1) { c = vec3(.030,.034,.044)*(1.+n.y); }        // roofs
  else if (kind == 2) { float tip = A.x*100.-T.y; c = vec3(.05,.055,.07) + vec3(2.4,.22,.12)*smoothstep(.42,.12,tip)*(.25+.75*smoothstep(.3,1.,sin(time*1.9+A.x*90.))); } // masts blink
  else {                                                             // walls and windows
    bool mine = kind >= 10; float gi = float(kind-10), H = mine ? (kind==10?tall.x:kind==11?tall.y:tall.z) : 1., done = mine ? (kind==10?goal.x:kind==11?goal.y:goal.z) : 0.;
    vec2 cell = vec2(T.x*(mine?2.6:2.7), mine ? T.y/H*${FLOORS}. : T.y*2.3), id = floor(cell), f = fract(cell), fw = fwidth(cell);
    float blur = smoothstep(.35,1.1,max(fw.x,fw.y));
    vec2 m = smoothstep(vec2(.08,.20)-fw, vec2(.08,.20)+fw, f) * (1.-smoothstep(vec2(.92,.90)-fw, vec2(.92,.90)+fw, f)); float pane = m.x*m.y;
    vec3 k = vec3(id, A.x*97.); float r1 = h1(k), r2 = h1(k+17.), r3 = h1(vec3(id.y,A.x*57.,5.));
    vec3 lamp = mix(vec3(1.,.62,.28), vec3(.70,.84,1.), step(.76,r3));
    float up = reflect(V,n).y; vec3 glass = haze(clamp(up*.6+.12,0.,1.))*(.35+.9*rim*rim) + vec3(.010,.014,.022);
    float on, mean;
    if (mine) {
      float edge = done*${FLOORS}.; on = step(id.y+.5, edge)*(.62+.38*r1); mean = step(id.y+.5, edge)*.66;
      lamp = mix(vec3(1.,.70,.36), vec3(1.,.84,.60), r2); glass = glass*1.5 + vec3(.020,.034,.062)*(1.+1.6*rim);
      glass += vec3(.09,.13,.20)*(1.-m.y)*.62;                       // floor plates, so the unlit part still reads
      float here = smoothstep(1.3,.0,abs(cell.y-edge)); on = max(on, 0.); glass += vec3(1.,.80,.50)*here*(done>0.&&done<1.?1.:0.)*(.75+.25*sin(time*2.2));
      if (abs(focus-gi) > .5 && focus > -.5) { lamp *= .52; glass *= .8; }
    } else { float lit = mix(.42,.86,h1(vec3(A.x*31.,1.,2.))) - .35*step(.84,r3); on = step(lit,r1)*(.35+1.05*r2*r2); mean = (1.-lit)*.66; }
    c = glass + lamp*mix(on*pane, mean*.72, blur)*(mine?1.55:1.15);
    c += lamp*.05*exp(-T.y*.9);                                      // street light on the lowest floors
  }
  float fog = 1.-exp(-pow(dist*.0105,1.7)); c = mix(c, haze(V.y+.05)*1.0, clamp(fog,0.,1.));
  o = vec4(pow(c/(1.+.35*c), vec3(.80)), 1.);
}`;
const SKYV = `#version 300 es
const vec2 q[3]=vec2[3](vec2(-1.,-1.),vec2(3.,-1.),vec2(-1.,3.)); out vec2 P; void main(){ P=q[gl_VertexID]; gl_Position=vec4(P,.99999,1.); }`;
const SKYF = `#version 300 es
precision highp float; in vec2 P; out vec4 o; uniform vec3 fx, fy, fz; uniform float time;
${HAZE}
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(vec3(i,1.)),h1(vec3(i+vec2(1,0),1.)),f.x),mix(h1(vec3(i+vec2(0,1),1.)),h1(vec3(i+vec2(1,1),1.)),f.x),f.y); }
void main(){ vec3 d = normalize(fx*P.x+fy*P.y+fz); vec3 c = haze(d.y+.05);
  if (d.y > .01) { vec2 q = d.xz/(d.y+.16)*1.1 + time*.006; float k = n2(q)*.55+n2(q*2.3)*.3+n2(q*5.1)*.15; c += vec3(.10,.075,.10)*smoothstep(.46,.86,k)*smoothstep(.0,.12,d.y)*exp(-d.y*2.6); }
  c += (h1(vec3(gl_FragCoord.xy,time))-.5)*.006; o = vec4(pow(c/(1.+.35*c), vec3(.80)),1.); }`;

// ---------- renderer ----------
const canvas = document.createElement('canvas');
canvas.className = 'city'; canvas.setAttribute('aria-hidden', 'true');
let gl = null, town, sky, U, count = 0;
function program(v, f) {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
  gl.linkProgram(p); return p;
}
let mesh = null;
function start() {
  gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'low-power' });
  if (!gl) return false;
  town = program(VERT, FRAG); sky = program(SKYV, SKYF);
  U = (p) => (k) => gl.getUniformLocation(p, k);
  mesh ??= build(); count = mesh.length / 10;
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, mesh, gl.STATIC_DRAW);
  [[0, 3, 0], [1, 3, 12], [2, 2, 24], [3, 2, 32]].forEach(([i, n, at]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, at); });
  return true;
}

// ---------- the camera ----------
const VIEWS = {
  lift: { at: [-3, 5, 62], to: [-3, 12, 0] },
  home: { at: [-9, 19, 47], to: [-8.6, 10.6, 0] },
  pay: { at: [-38, 13, 34], to: [-2, 9.6, -6] },
  afford: { at: [34, 26, 30], to: [-1, 8.5, -6] },
};
const cam = { at: [...VIEWS.lift.at], to: [...VIEWS.lift.to], yaw: 0.35, spin: 0, hold: false, tilt: 0 };
const lit = [0, 0, 0];
let want = { view: 'lift', focus: 0, goals: [0, 0, 0] }, frame = 0, last = 0, until = 0, t0 = 0, odd = false, asleep = false;

function aim() {
  if (want.view !== 'goals') return VIEWS[want.view];
  const s = SITES[want.focus] || SITES[0], q = cam.yaw, r = s.h * 1.16 + 13, mid = s.h * 0.40;
  // Look a little left of the tower, so it stands to the right of the words.
  const side = [Math.cos(q), 0, -Math.sin(q)], k = r * 0.115;
  return { at: [s.x + Math.sin(q) * r, mid + 6 + cam.tilt * 9, s.z + Math.cos(q) * r], to: [s.x - side[0] * k, mid + 1.2, s.z - side[2] * k] };
}
function wake(ms = 0) { until = Math.max(until, performance.now() + ms); if (!frame && gl && !document.hidden && !asleep) { last = performance.now(); frame = requestAnimationFrame(tick); } }
document.addEventListener('visibilitychange', () => wake());
function tick(now) {
  frame = 0;
  if (document.hidden || asleep || !canvas.isConnected) return;
  const busy = cam.hold || Math.abs(cam.spin) > 0.02 || now < until;
  odd = !odd;
  if (busy || odd) { paint((now - last) / 1000); last = now; } // traffic alone runs at half speed
  if (busy || (moving() && now < until + 25000)) frame = requestAnimationFrame(tick); // and rests when nobody has touched the app for a while
}
function paint(dt) {
  const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h || !gl) return;
  const dpr = Math.min(1.75, devicePixelRatio || 1), W = Math.round(w * dpr), H = Math.round(h * dpr);
  if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
  dt = Math.min(0.05, dt); const live = moving(), ease = live ? 1 - Math.exp(-2.7 * dt) : 1;
  if (live) t0 += dt;
  if (!cam.hold) { cam.yaw += (cam.spin + (live && want.view === 'goals' ? 0.045 : 0)) * dt; cam.spin *= Math.exp(-2.4 * dt); }
  const goal = aim(), k = cam.hold ? 1 : ease;
  for (let i = 0; i < 3; i++) { cam.at[i] = lerp(cam.at[i], goal.at[i], k); cam.to[i] = lerp(cam.to[i], goal.to[i], k); lit[i] = lerp(lit[i], want.goals[i] || 0, live ? 1 - Math.exp(-1.7 * dt) : 1); }
  const z = unit(sub(cam.at, cam.to)), x = unit(cross([0, 1, 0], z)), y = cross(z, x), e = cam.at, asp = w / h, f = 1 / Math.tan(0.42), near = 1, far = 260;
  const look = new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]);
  const lens = new Float32Array([f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0]);
  gl.viewport(0, 0, W, H); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.useProgram(town); let u = U(town);
  gl.uniformMatrix4fv(u('cam'), false, mul(lens, look)); gl.uniform3fv(u('eye'), e); gl.uniform1f(u('time'), t0); gl.uniform3fv(u('goal'), lit); gl.uniform3fv(u('tall'), SITES.map((s) => s.h)); gl.uniform1f(u('focus'), want.view === 'goals' ? want.focus : -1);
  gl.drawArrays(gl.TRIANGLES, 0, count);
  gl.useProgram(sky); u = U(sky);
  gl.uniform3fv(u('fx'), x.map((v) => (v * asp) / f)); gl.uniform3fv(u('fy'), y.map((v) => v / f)); gl.uniform3fv(u('fz'), z.map((v) => -v)); gl.uniform1f(u('time'), t0);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

// Put the city behind `host` and send the camera to `next.view`.
export function show(host, next) {
  if (!gl) { try { if (!start()) throw 0; } catch (e) { if (e) console.error(e); gl = null; host.classList.add('flat'); return; } }
  if (!canvas.isConnected) host.prepend(canvas);
  if (next.view === 'goals' && want.view !== 'goals') { cam.yaw = 0.35; cam.tilt = 0; cam.spin = 0; }
  want = next; asleep = false; paint(0); wake(3200);
}
// The window can be scrolled out of sight; stop drawing then.
export function hidden(is) { if (is === asleep) return; asleep = is; if (!is) wake(300); }

canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
canvas.addEventListener('webglcontextrestored', () => { if (start()) { paint(0); wake(500); } });

// Turn the tower with a finger. `el` is the clear area over the window.
export function handle(el) {
  if (!el) return;
  let px = 0, py = 0, at = 0;
  el.addEventListener('pointerdown', (e) => { cam.hold = true; cam.spin = 0; px = e.clientX; py = e.clientY; at = e.timeStamp; el.setPointerCapture(e.pointerId); wake(500); });
  el.addEventListener('pointermove', (e) => {
    if (!cam.hold) return;
    const dx = e.clientX - px, dy = e.clientY - py, ms = Math.max(8, e.timeStamp - at); px = e.clientX; py = e.clientY; at = e.timeStamp;
    const turn = -dx * 0.008; cam.yaw += turn; cam.spin = clamp(lerp(cam.spin, (turn / ms) * 1000, 0.4), -4, 4); cam.tilt = clamp(cam.tilt + dy * 0.004, -0.9, 1.4);
  });
  for (const t of ['pointerup', 'pointercancel']) el.addEventListener(t, () => { cam.hold = false; wake(2500); });
}
